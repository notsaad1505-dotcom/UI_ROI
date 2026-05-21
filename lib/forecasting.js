// Lightweight predictive analytics for the dashboard.
// Production: replace with calls to /api/v1/insights/forecast — backend uses
// Prophet / Ridge regression in app/services/forecasting.py.

// Simple linear regression + seasonal lift
export function forecastRevenue(trend, daysAhead = 30) {
  const n = trend.length
  if (!n) return []
  const xs = trend.map((_, i) => i)
  const ys = trend.map(t => t.revenue)
  const meanX = xs.reduce((a, b) => a + b, 0) / n
  const meanY = ys.reduce((a, b) => a + b, 0) / n
  const num = xs.reduce((s, x, i) => s + (x - meanX) * (ys[i] - meanY), 0)
  const den = xs.reduce((s, x) => s + (x - meanX) ** 2, 0) || 1
  const slope = num / den
  const intercept = meanY - slope * meanX

  // Residual std for confidence bands
  const residuals = ys.map((y, i) => y - (slope * xs[i] + intercept))
  const std = Math.sqrt(residuals.reduce((s, r) => s + r * r, 0) / n) || meanY * 0.1

  return Array.from({ length: daysAhead }, (_, i) => {
    const x = n + i
    const pred = slope * x + intercept
    // Weekly seasonality lift
    const seasonal = Math.sin((x % 7) * (Math.PI / 3.5)) * std * 0.4
    const point = Math.max(0, pred + seasonal)
    return {
      day: `F${i + 1}`,
      forecast: Math.round(point),
      low:  Math.round(Math.max(0, point - 1.96 * std)),
      high: Math.round(point + 1.96 * std),
    }
  })
}

// Lead score — simple weighted feature scoring (production uses sklearn pipeline)
export function scoreLead(lead) {
  let score = 0
  if (lead.source === 'LinkedIn')      score += 22
  if (lead.source === 'SEO Organic')   score += 18
  if (lead.source === 'Google Ads')    score += 14
  if (lead.companySize === '50-200')   score += 18
  if (lead.companySize === '200+')     score += 24
  if (lead.role?.toLowerCase().includes('marketing')) score += 12
  if (lead.role?.toLowerCase().includes('founder'))   score += 16
  if (lead.role?.toLowerCase().includes('cmo'))       score += 22
  if (lead.touchpoints >= 4)           score += 10
  if (lead.pagesViewed >= 6)           score += 8
  if (lead.demoRequested)              score += 30
  return Math.min(100, score)
}

// Churn risk — basic recency + engagement signal
export function churnRisk({ daysSinceLastLogin, weeklyActions, monthsSubscribed }) {
  let risk = 0
  if (daysSinceLastLogin > 14) risk += 35
  else if (daysSinceLastLogin > 7) risk += 18
  if (weeklyActions < 3) risk += 24
  if (monthsSubscribed < 2) risk += 16
  if (monthsSubscribed >= 12) risk -= 12
  return Math.max(0, Math.min(100, risk))
}

// Predicted LTV — cohort-based with retention curve
export function predictLTV({ avgOrderValue, ordersPerYear, retentionRate = 0.78, years = 3, grossMargin = 0.7 }) {
  let ltv = 0
  for (let y = 0; y < years; y++) {
    ltv += avgOrderValue * ordersPerYear * Math.pow(retentionRate, y) * grossMargin
  }
  return Math.round(ltv)
}

// Viral probability score — engagement vs follower velocity
export function viralProbability({ firstHourReach, followers, engagementRate, contentType }) {
  const reachRatio = firstHourReach / Math.max(followers, 1)
  const typeBoost = contentType === 'reel' ? 1.5 : contentType === 'video' ? 1.3 : 1.0
  const score = Math.min(1, reachRatio * 8 * engagementRate * typeBoost)
  return Math.round(score * 100) / 100
}
