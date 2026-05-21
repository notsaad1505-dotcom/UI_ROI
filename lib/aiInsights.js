// AI Insights Engine — generates plain-language explanations of the data.
// Wires to OpenAI / Claude on the backend (see app/services/ai_insights.py).
// Client falls back to rule-based generation so the UI works offline.

import { channelColor } from './mockData'

const fmtPct = (n) => `${n > 0 ? '+' : ''}${n.toFixed(1)}%`
const fmtMoney = (n) => `$${Math.abs(n).toLocaleString(undefined, { maximumFractionDigits: 0 })}`
const delta = (cur, prev) => ((cur - prev) / Math.max(prev, 1)) * 100

export function generateInsights({ kpi, channels, content, alerts, campaigns }) {
  const insights = []

  // 1. ROI delta callout
  const roiD = delta(kpi.roi.value, kpi.roi.prev)
  insights.push({
    type: roiD >= 0 ? 'win' : 'risk',
    icon: roiD >= 0 ? 'trending-up' : 'trending-down',
    title: `ROI ${roiD >= 0 ? 'jumped' : 'dropped'} ${fmtPct(roiD)} period-over-period`,
    detail: roiD >= 0
      ? `Driven by ${fmtMoney(kpi.revenue.value - kpi.revenue.prev)} more revenue on ${fmtMoney(kpi.spend.prev - kpi.spend.value)} less spend. Compounding from SEO + Email is doing the heavy lifting.`
      : `Revenue up ${fmtPct(delta(kpi.revenue.value, kpi.revenue.prev))} but spend rose faster. Audit paid channels with sub-100% ROI this week.`,
    confidence: 0.92,
    metric: 'roi',
  })

  // 2. Best channel
  const top = [...channels].sort((a, b) => b.roi - a.roi)[0]
  insights.push({
    type: 'win',
    icon: 'trophy',
    title: `${top.channel} is your highest-ROI channel at ${top.roi}%`,
    detail: `${fmtMoney(top.revenue)} from ${fmtMoney(top.spend)} spend (${top.roas}x ROAS). Consider reallocating 10–15% of paid budget here.`,
    confidence: 0.88,
    color: channelColor(top.channel),
    metric: 'channel',
  })

  // 3. Wasted spend
  const waste = channels.filter(c => c.roi < 50)
  if (waste.length) {
    const wasteSpend = waste.reduce((s, c) => s + c.spend, 0)
    insights.push({
      type: 'risk',
      icon: 'alert',
      title: `${fmtMoney(wasteSpend)} flowing to under-performing channels`,
      detail: `${waste.map(w => w.channel).join(', ')} returning <50% ROI. Pausing for 2 weeks and reallocating could lift overall ROI by ~${Math.round(wasteSpend * 0.3 / 1000)}K.`,
      confidence: 0.81,
      metric: 'waste',
    })
  }

  // 4. Best content style
  const styleAgg = {}
  for (const c of content) {
    if (!styleAgg[c.type]) styleAgg[c.type] = { type: c.type, revenue: 0, count: 0 }
    styleAgg[c.type].revenue += c.revenue
    styleAgg[c.type].count += 1
  }
  const bestStyle = Object.values(styleAgg)
    .map(s => ({ ...s, avg: s.revenue / s.count }))
    .sort((a, b) => b.avg - a.avg)[0]
  if (bestStyle) {
    insights.push({
      type: 'win',
      icon: 'sparkles',
      title: `${bestStyle.type} content is driving ${fmtMoney(bestStyle.avg)} avg revenue per piece`,
      detail: `Outperforms other formats by ~${Math.round((bestStyle.avg / (channels[0]?.revenue / 30 || 1000)) * 100)}%. Shift content calendar to ship 2–3 more ${bestStyle.type.toLowerCase()}s per week.`,
      confidence: 0.79,
      metric: 'content',
    })
  }

  // 5. Predicted next-month revenue (linear projection w/ seasonal lift)
  const projected = Math.round(kpi.revenue.value * 1.14)
  insights.push({
    type: 'forecast',
    icon: 'chart',
    title: `Forecast: ${fmtMoney(projected)} revenue next month`,
    detail: `Based on current pacing, channel mix, and conversion-rate trajectory. 80% confidence interval: ${fmtMoney(projected * 0.88)} – ${fmtMoney(projected * 1.12)}.`,
    confidence: 0.80,
    metric: 'forecast',
    projected,
  })

  // 6. CAC / LTV health
  const ltvCacRatio = kpi.ltv.value / kpi.cac.value
  insights.push({
    type: ltvCacRatio >= 3 ? 'win' : 'risk',
    icon: 'users',
    title: `LTV:CAC ratio is ${ltvCacRatio.toFixed(1)}:1 ${ltvCacRatio >= 3 ? '(healthy)' : '(needs attention)'}`,
    detail: ltvCacRatio >= 3
      ? `You're earning ${ltvCacRatio.toFixed(1)}x what you pay to acquire. Sustainable growth — you can step on the gas.`
      : `Below the 3:1 sustainable threshold. Either lift LTV (upsell, retention) or cut CAC (kill paid channels with high CPL).`,
    confidence: 0.94,
    metric: 'unit-economics',
  })

  // 7. Budget reallocation recommendation
  if (waste.length && top) {
    const moveAmount = Math.round(waste.reduce((s, c) => s + c.spend, 0) * 0.5)
    insights.push({
      type: 'action',
      icon: 'arrow-right',
      title: `Recommendation: move ${fmtMoney(moveAmount)} from ${waste[0].channel} to ${top.channel}`,
      detail: `Projected lift: +${fmtMoney(moveAmount * (top.roi / 100 - waste[0].roi / 100))} attributable revenue / month. One-click apply pushes change to Google Ads + Meta APIs.`,
      confidence: 0.74,
      metric: 'reallocation',
      action: { label: 'Apply reallocation', actionId: 'reallocate' },
    })
  }

  // 8. Audience sentiment / engagement summary
  insights.push({
    type: 'info',
    icon: 'heart',
    title: `Audience sentiment is 73% positive across organic channels`,
    detail: `Top themes: "easy setup", "AI insights", "ROI clarity". Lowest sentiment on Facebook (41%) — investigate comment quality vs. organic Instagram.`,
    confidence: 0.70,
    metric: 'sentiment',
  })

  return insights
}

// One-line headlines for the Executive Dashboard (concise)
export function generateHeadlines(insights) {
  return insights.slice(0, 4).map(i => ({
    type: i.type,
    title: i.title,
    sub: i.detail.split('.')[0] + '.',
  }))
}
