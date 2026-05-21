// Multi-Touch Attribution Engine
// Pure JS implementation of all 5 attribution models used in the dashboard.
// Mirrors the FastAPI engine in server/backend/app/services/attribution_engine.py
// so client-side previews match server output.

export const ATTRIBUTION_MODELS = [
  { id: 'first_click',   label: 'First Click',    desc: 'Credit to the first touchpoint in the journey.' },
  { id: 'last_click',    label: 'Last Click',     desc: 'Credit to the last touchpoint before conversion.' },
  { id: 'linear',        label: 'Linear',         desc: 'Equal credit to every touchpoint.' },
  { id: 'time_decay',    label: 'Time Decay',     desc: 'More credit to touchpoints closer to conversion (7-day half-life).' },
  { id: 'position',      label: 'Position-Based', desc: '40% first / 40% last / 20% split across middle touchpoints.' },
]

const TIME_DECAY_HALF_LIFE_DAYS = 7

// touchpoints: [{ id, channel, campaign, ts (Date | ISO), }]
// conversion:  { ts, revenue }
// returns:     [{ touchpoint, weight, attributedRevenue }]
export function attributeJourney(touchpoints, conversion, model = 'linear') {
  if (!touchpoints?.length || !conversion) return []
  const tps = touchpoints
    .map(tp => ({ ...tp, _ts: +new Date(tp.ts) }))
    .sort((a, b) => a._ts - b._ts)
  const convTs = +new Date(conversion.ts)
  const revenue = Number(conversion.revenue) || 0
  const n = tps.length

  let weights
  switch (model) {
    case 'first_click':
      weights = tps.map((_, i) => (i === 0 ? 1 : 0))
      break
    case 'last_click':
      weights = tps.map((_, i) => (i === n - 1 ? 1 : 0))
      break
    case 'linear':
      weights = tps.map(() => 1 / n)
      break
    case 'time_decay': {
      const raw = tps.map(tp => {
        const daysOut = (convTs - tp._ts) / (1000 * 60 * 60 * 24)
        return Math.pow(0.5, daysOut / TIME_DECAY_HALF_LIFE_DAYS)
      })
      const sum = raw.reduce((a, b) => a + b, 0) || 1
      weights = raw.map(r => r / sum)
      break
    }
    case 'position': {
      if (n === 1) { weights = [1] }
      else if (n === 2) { weights = [0.5, 0.5] }
      else {
        const middle = 0.2 / (n - 2)
        weights = tps.map((_, i) => (i === 0 ? 0.4 : i === n - 1 ? 0.4 : middle))
      }
      break
    }
    default: weights = tps.map(() => 1 / n)
  }

  return tps.map((tp, i) => ({
    touchpoint: tp,
    weight: weights[i],
    attributedRevenue: weights[i] * revenue,
  }))
}

// Roll up many journeys to channel-level attributed revenue
export function attributionByChannel(journeys, model = 'linear') {
  const out = {}
  for (const j of journeys) {
    const rows = attributeJourney(j.touchpoints, j.conversion, model)
    for (const r of rows) {
      const ch = r.touchpoint.channel
      if (!out[ch]) out[ch] = { channel: ch, revenue: 0, touches: 0, conversions: 0 }
      out[ch].revenue += r.attributedRevenue
      out[ch].touches += 1
    }
    // mark conversion source channel(s) — credited by attribution weight
    for (const r of rows) {
      if (r.weight > 0) out[r.touchpoint.channel].conversions += r.weight
    }
  }
  return Object.values(out)
    .map(c => ({ ...c, revenue: Math.round(c.revenue), conversions: Math.round(c.conversions * 10) / 10 }))
    .sort((a, b) => b.revenue - a.revenue)
}

// Compare all 5 models side-by-side
export function compareModels(journeys) {
  return ATTRIBUTION_MODELS.map(m => ({
    model: m.id,
    label: m.label,
    channels: attributionByChannel(journeys, m.id),
  }))
}

// ROAS / CAC / LTV / ROI helpers — all primary metrics on the dashboard
export function calcROI({ revenue, spend }) {
  if (!spend) return 0
  return ((revenue - spend) / spend) * 100
}
export function calcROAS({ revenue, spend }) {
  if (!spend) return 0
  return revenue / spend
}
export function calcCAC({ spend, customers }) {
  if (!customers) return 0
  return spend / customers
}
export function calcLTV({ avgOrderValue, ordersPerCustomer, grossMargin = 0.7 }) {
  return avgOrderValue * ordersPerCustomer * grossMargin
}
export function calcConversionRate({ conversions, sessions }) {
  if (!sessions) return 0
  return (conversions / sessions) * 100
}
export function calcCPL({ spend, leads }) {
  if (!leads) return 0
  return spend / leads
}
