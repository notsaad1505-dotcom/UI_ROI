// Realistic mock data shaped exactly like the FastAPI responses.
// Replace with `fetch('/api/v1/...')` once the backend is deployed —
// shapes here are the contract.

const CHANNELS = ['Instagram', 'LinkedIn', 'Google Ads', 'SEO Organic', 'Email', 'YouTube', 'Facebook', 'X / Twitter']
const CHANNEL_COLOR = {
  'Instagram': '#E1306C',
  'LinkedIn': '#0A66C2',
  'Google Ads': '#34A853',
  'SEO Organic': '#6366f1',
  'Email': '#f59e0b',
  'YouTube': '#FF0000',
  'Facebook': '#1877F2',
  'X / Twitter': '#1d9bf0',
  'Direct': '#94a3b8',
  'Referral': '#8b5cf6',
  'Influencer': '#ec4899',
  'TikTok': '#22d3ee',
}
export const channelColor = (c) => CHANNEL_COLOR[c] || '#6366f1'

// ── Headline KPIs (Executive Dashboard) ────────────────────────────────────
export const kpiSummary = {
  revenue:         { value: 487320, prev: 412100, label: 'Revenue', currency: 'USD' },
  spend:           { value: 84150,  prev: 91200,  label: 'Marketing Spend' },
  roi:             { value: 478.9,  prev: 351.9,  label: 'ROI %' },
  roas:            { value: 5.79,   prev: 4.52,   label: 'ROAS' },
  cac:             { value: 38.40,  prev: 51.20,  label: 'CAC' },
  ltv:             { value: 412,    prev: 388,    label: 'LTV' },
  conversionRate:  { value: 3.42,   prev: 2.81,   label: 'Conversion %' },
  leads:           { value: 2192,   prev: 1781,   label: 'Leads' },
  costPerLead:     { value: 38.40,  prev: 51.20,  label: 'Cost / Lead' },
  newCustomers:    { value: 1180,   prev: 950,    label: 'New Customers' },
}

// ── Revenue / spend trend over 30 days ─────────────────────────────────────
export const trend30d = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1
  const base = 12000 + Math.sin(i / 3) * 2200 + i * 280
  return {
    day: `D${day}`,
    date: `2026-04-${String(day).padStart(2, '0')}`,
    revenue: Math.round(base + Math.random() * 1800),
    spend: Math.round(2200 + Math.cos(i / 4) * 380 + Math.random() * 220),
    leads: Math.round(48 + Math.sin(i / 2.5) * 12 + Math.random() * 8),
  }
}).map(d => ({
  ...d,
  roi: Math.round(((d.revenue - d.spend) / d.spend) * 100),
}))

// ── Channel breakdown — attributed revenue ─────────────────────────────────
export const channelBreakdown = [
  { channel: 'SEO Organic',  revenue: 142800, spend: 8400,  leads: 612, customers: 318, color: channelColor('SEO Organic') },
  { channel: 'Google Ads',   revenue: 108200, spend: 24600, leads: 521, customers: 281, color: channelColor('Google Ads') },
  { channel: 'Instagram',    revenue:  78400, spend: 14200, leads: 412, customers: 198, color: channelColor('Instagram') },
  { channel: 'LinkedIn',     revenue:  62100, spend: 11800, leads: 248, customers: 142, color: channelColor('LinkedIn') },
  { channel: 'Email',        revenue:  48900, spend:  2200, leads: 198, customers: 121, color: channelColor('Email') },
  { channel: 'YouTube',      revenue:  28400, spend:  9200, leads: 102, customers:  62, color: channelColor('YouTube') },
  { channel: 'Facebook',     revenue:  12100, spend:  7400, leads:  68, customers:  32, color: channelColor('Facebook') },
  { channel: 'X / Twitter',  revenue:   6420, spend:  6350, leads:  31, customers:  26, color: channelColor('X / Twitter') },
].map(c => ({
  ...c,
  roi:  Math.round(((c.revenue - c.spend) / c.spend) * 100),
  roas: Math.round((c.revenue / c.spend) * 100) / 100,
  cac:  Math.round((c.spend / c.customers) * 100) / 100,
  cpl:  Math.round((c.spend / c.leads) * 100) / 100,
}))

// ── Top performing content ─────────────────────────────────────────────────
export const topContent = [
  { id: 1, title: 'Q2 Buyer\'s Guide PDF',    channel: 'SEO Organic', type: 'Long-form',  revenue: 42100, spend:  800, conversions: 184, viral: 0.18 },
  { id: 2, title: '"From 0 to $1M" carousel', channel: 'LinkedIn',    type: 'Carousel',   revenue: 28900, spend: 1200, conversions: 102, viral: 0.71 },
  { id: 3, title: 'Founder reel — Day in life', channel: 'Instagram', type: 'Reel',       revenue: 22400, spend:  900, conversions:  84, viral: 0.83 },
  { id: 4, title: '"Best CRM 2026" comparison', channel: 'SEO Organic', type: 'Listicle', revenue: 19800, spend:  400, conversions:  78, viral: 0.12 },
  { id: 5, title: '14-day welcome email seq.', channel: 'Email',     type: 'Email',      revenue: 16200, spend:  120, conversions:  72, viral: 0.04 },
  { id: 6, title: 'Tutorial: Setup in 5 min', channel: 'YouTube',    type: 'Video',      revenue: 11400, spend: 1800, conversions:  41, viral: 0.32 },
]

// ── Multi-touch attribution journeys ───────────────────────────────────────
// Each journey: touchpoints across days → final conversion
const baseDate = new Date('2026-05-15T10:00:00Z')
const days = (n) => new Date(baseDate.getTime() - n * 86400000)
export const journeys = [
  {
    id: 'J-2041', customer: 'Acme Robotics', revenue: 4200,
    touchpoints: [
      { id: 1, channel: 'SEO Organic', campaign: '"AI marketing" rank #3', ts: days(18), source: 'google.com' },
      { id: 2, channel: 'Email',       campaign: 'Welcome seq Day 3',     ts: days(15), source: 'newsletter' },
      { id: 3, channel: 'Google Ads',  campaign: 'Retargeting — visitors',ts: days(11), source: 'gads' },
      { id: 4, channel: 'LinkedIn',    campaign: 'Founder post — May',    ts: days(4),  source: 'linkedin.com' },
      { id: 5, channel: 'Direct',      campaign: 'Direct return',         ts: days(0),  source: 'direct' },
    ],
    conversion: { ts: days(0), revenue: 4200 },
  },
  {
    id: 'J-2042', customer: 'Nova Studios', revenue: 980,
    touchpoints: [
      { id: 1, channel: 'Instagram',   campaign: 'Reel — May 2',          ts: days(9), source: 'instagram.com' },
      { id: 2, channel: 'SEO Organic', campaign: '"social scheduler"',    ts: days(5), source: 'google.com' },
      { id: 3, channel: 'Email',       campaign: 'Cart abandon',          ts: days(1), source: 'newsletter' },
    ],
    conversion: { ts: days(0), revenue: 980 },
  },
  {
    id: 'J-2043', customer: 'Bright Apparel', revenue: 320,
    touchpoints: [
      { id: 1, channel: 'Google Ads',  campaign: 'Brand search',          ts: days(2), source: 'gads' },
      { id: 2, channel: 'Direct',      campaign: 'Direct',                ts: days(0), source: 'direct' },
    ],
    conversion: { ts: days(0), revenue: 320 },
  },
  {
    id: 'J-2044', customer: 'Pixel Labs', revenue: 8800,
    touchpoints: [
      { id: 1, channel: 'YouTube',     campaign: 'Tutorial ep.3',         ts: days(22), source: 'youtube.com' },
      { id: 2, channel: 'SEO Organic', campaign: 'Comparison article',    ts: days(14), source: 'google.com' },
      { id: 3, channel: 'LinkedIn',    campaign: 'Comparison repost',     ts: days(8),  source: 'linkedin.com' },
      { id: 4, channel: 'Email',       campaign: 'Pricing nudge',         ts: days(3),  source: 'newsletter' },
      { id: 5, channel: 'Google Ads',  campaign: 'Pricing intent',        ts: days(0),  source: 'gads' },
    ],
    conversion: { ts: days(0), revenue: 8800 },
  },
]

// ── Funnel ─────────────────────────────────────────────────────────────────
export const funnel = [
  { stage: 'Sessions',    count: 482100, pct: 100.0, dropoff: 0     },
  { stage: 'Engaged',     count: 184320, pct: 38.2,  dropoff: 61.8  },
  { stage: 'Leads',       count: 21920,  pct: 4.55,  dropoff: 88.1  },
  { stage: 'MQL',         count: 9840,   pct: 2.04,  dropoff: 55.1  },
  { stage: 'Trial',       count: 4120,   pct: 0.85,  dropoff: 58.1  },
  { stage: 'Customers',   count: 1180,   pct: 0.24,  dropoff: 71.4  },
]

// ── SEO data (DataForSEO style) ────────────────────────────────────────────
export const seoKeywords = [
  { kw: 'ai marketing platform', vol: 18100, pos: 3,  prev: 8,  cpc: 4.20, traffic: 2280, value: 9576, intent: 'commercial' },
  { kw: 'social media roi tool', vol:  9900, pos: 2,  prev: 5,  cpc: 3.10, traffic: 2080, value: 6448, intent: 'commercial' },
  { kw: 'geo seo software',      vol:  5400, pos: 1,  prev: 4,  cpc: 5.80, traffic: 1450, value: 8410, intent: 'commercial' },
  { kw: 'best seo for startups', vol:  8100, pos: 6,  prev: 12, cpc: 2.40, traffic:  820, value: 1968, intent: 'commercial' },
  { kw: 'marketing roi calculator',vol:14800, pos: 4, prev: 4,  cpc: 1.90, traffic: 1560, value: 2964, intent: 'informational' },
  { kw: 'content roi metrics',   vol:  3600, pos: 2,  prev: 9,  cpc: 1.50, traffic:  780, value: 1170, intent: 'informational' },
  { kw: 'attribution dashboard', vol:  2900, pos: 7,  prev: 18, cpc: 3.80, traffic:  290, value: 1102, intent: 'commercial' },
  { kw: 'llm citation tracking', vol:  1200, pos: 1,  prev: null, cpc: 2.10, traffic: 410, value:  861, intent: 'commercial' },
]

export const seoSummary = {
  organicTraffic:   { value: 18420, prev: 11200 },
  trafficValue:     { value: 84210, prev: 51200 },
  rankingKeywords:  { value: 1842,  prev: 1290 },
  backlinks:        { value: 4180,  prev: 3920 },
  domainRating:     { value: 58,    prev: 54 },
  aiVisibility:     { value: 72,    prev: 41 },
  llmCitations:     { value: 184,   prev: 92 },
}

export const competitors = [
  { name: 'Postiz',    traffic: 42100, kws: 5210, dr: 64, aiViz: 51, gap: 122 },
  { name: 'Ocoya',     traffic: 38200, kws: 4820, dr: 61, aiViz: 38, gap: 198 },
  { name: 'SocialBee', traffic: 88400, kws: 9120, dr: 71, aiViz: 22, gap: 410 },
  { name: 'Buffer',    traffic:284100, kws:22400, dr: 84, aiViz: 58, gap: 920 },
  { name: 'MarketNow', traffic: 18420, kws: 1842, dr: 58, aiViz: 72, gap: 0,  isYou: true },
]

// ── Per-platform social ROI ────────────────────────────────────────────────
export const socialPlatforms = [
  { platform: 'Instagram', followers: 48200, reach: 412800, impressions: 1820400, engagement: 5.8, clicks: 8420, leads: 412, revenue: 78400, spend: 14200, sentiment: 0.72 },
  { platform: 'LinkedIn',  followers: 12400, reach: 188400, impressions:  720100, engagement: 7.2, clicks: 6120, leads: 248, revenue: 62100, spend: 11800, sentiment: 0.81 },
  { platform: 'YouTube',   followers: 38200, reach:  98400, impressions:  410200, engagement: 8.4, clicks: 3210, leads: 102, revenue: 28400, spend:  9200, sentiment: 0.78 },
  { platform: 'Facebook',  followers: 18900, reach: 121800, impressions:  482100, engagement: 2.4, clicks: 1820, leads:  68, revenue: 12100, spend:  7400, sentiment: 0.41 },
  { platform: 'X / Twitter', followers: 9200, reach:  82400, impressions: 320100, engagement: 1.8, clicks: 980,  leads:  31, revenue:  6420, spend:  6350, sentiment: 0.38 },
].map(p => ({
  ...p,
  cac: Math.round((p.spend / Math.max(p.leads, 1)) * 100) / 100,
  roi: Math.round(((p.revenue - p.spend) / p.spend) * 100),
  ctr: Math.round((p.clicks / p.impressions) * 10000) / 100,
}))

// ── Campaigns ──────────────────────────────────────────────────────────────
export const campaigns = [
  { id: 'C-201', name: 'Q2 Launch — Multi-channel', status: 'active',  startDate: '2026-04-01', spend: 28400, revenue: 142800, leads: 612, conversions: 318, channels: ['Google Ads','Instagram','Email'], roi: 403 },
  { id: 'C-202', name: 'SEO Refresh — Buyer Guide',  status: 'active',  startDate: '2026-03-15', spend:  2200, revenue:  68900, leads: 412, conversions: 198, channels: ['SEO Organic','Email'], roi: 3032 },
  { id: 'C-203', name: 'LinkedIn Founder Series',    status: 'active',  startDate: '2026-04-10', spend:  4800, revenue:  42100, leads: 184, conversions:  92, channels: ['LinkedIn'], roi: 777 },
  { id: 'C-204', name: 'Spring Sale — Paid',         status: 'paused',  startDate: '2026-03-01', spend: 18200, revenue:  21400, leads: 218, conversions: 102, channels: ['Google Ads','Facebook'], roi: 17 },
  { id: 'C-205', name: 'Influencer Drop — May',      status: 'active',  startDate: '2026-05-01', spend:  9800, revenue:  18200, leads: 142, conversions:  62, channels: ['Instagram','Influencer'], roi: 86 },
  { id: 'C-206', name: 'YouTube Tutorial Series',    status: 'active',  startDate: '2026-02-15', spend:  6400, revenue:  28400, leads: 102, conversions:  41, channels: ['YouTube','SEO Organic'], roi: 344 },
]

// ── Alerts ─────────────────────────────────────────────────────────────────
export const alerts = [
  { id: 1, severity: 'high',   type: 'roi_drop',     title: 'Facebook ROI dropped 28%',  detail: 'CPM up, conversion flat. Pause "Spring Sale — FB" or shift budget.', ts: '2 hours ago' },
  { id: 2, severity: 'info',   type: 'viral',        title: 'Founder Reel going viral',  detail: '11,200 reach in 2h vs 1,800 avg. Boost to 5K USD?',                  ts: '6 hours ago' },
  { id: 3, severity: 'medium', type: 'kw_opp',       title: '"GEO tools" — opportunity', detail: 'You moved 18→7. KD 22. Worth 410/mo.',                               ts: 'today' },
  { id: 4, severity: 'high',   type: 'competitor',   title: 'SocialBee outranking you',  detail: 'Lost 4 spots on "ai content scheduler". Action: refresh on-page.',   ts: 'yesterday' },
  { id: 5, severity: 'medium', type: 'budget',       title: 'Google Ads pacing 118%',    detail: 'On track to overspend monthly cap by 4,400 USD. Cap day budget?',    ts: 'yesterday' },
]
