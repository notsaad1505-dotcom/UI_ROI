import {
  Search, Globe2, Link as LinkIcon, TrendingUp, TrendingDown, Bot,
  ArrowUp, ArrowDown, Minus, Sparkles, MessageCircleQuestion,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts'
import { ChartTooltip, KPI, Pill, money, num } from '../components/Shared'
import { seoKeywords, seoSummary, competitors } from '../lib/mockData'

// Mock 90-day organic traffic & traffic value
const trafficTrend = Array.from({ length: 90 }, (_, i) => ({
  day: i + 1,
  traffic: Math.round(10000 + Math.sin(i / 8) * 1800 + i * 92 + Math.random() * 400),
  value:   Math.round(40000 + Math.sin(i / 8) * 8000 + i * 360 + Math.random() * 1500),
}))

// AI visibility — model-by-model
const aiVisibility = [
  { model: 'ChatGPT',      visibility: 78, citations: 64, prev: 41 },
  { model: 'Claude',       visibility: 81, citations: 52, prev: 38 },
  { model: 'Gemini',       visibility: 64, citations: 38, prev: 28 },
  { model: 'Perplexity',   visibility: 88, citations: 24, prev: 12 },
  { model: 'Google AI Mode', visibility: 52, citations: 18, prev: 6 },
]

const aiQueries = [
  { q: 'best AI marketing platform 2026',        rank: 2,  citations: 6, models: ['ChatGPT', 'Claude'] },
  { q: 'social media ROI tracking software',     rank: 1,  citations: 8, models: ['Perplexity', 'Claude'] },
  { q: 'GEO vs SEO difference',                  rank: 3,  citations: 4, models: ['ChatGPT', 'Gemini'] },
  { q: 'how to track LLM citations',             rank: 1,  citations: 11,models: ['Claude', 'Perplexity'] },
  { q: 'AI search visibility tools comparison',  rank: 4,  citations: 3, models: ['ChatGPT'] },
]

const RankDelta = ({ pos, prev }) => {
  if (prev == null) return <Pill tone="green">NEW</Pill>
  const d = prev - pos
  if (d > 0) return <span style={{ color: 'var(--green)', fontSize: 11.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 2 }}><ArrowUp size={12} />{d}</span>
  if (d < 0) return <span style={{ color: 'var(--red)', fontSize: 11.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 2 }}><ArrowDown size={12} />{Math.abs(d)}</span>
  return <span style={{ color: 'var(--text-3)' }}><Minus size={12} /></span>
}

export default function SEOAnalytics() {
  const totalValue = seoKeywords.reduce((s, k) => s + k.value, 0)
  const totalTraffic = seoKeywords.reduce((s, k) => s + k.traffic, 0)
  const top3 = seoKeywords.filter(k => k.pos <= 3).length

  return (
    <>
      <div className="ra-kpi-grid">
        <KPI label="Organic Traffic"   value={seoSummary.organicTraffic.value} prev={seoSummary.organicTraffic.prev} format="num" icon={TrendingUp} color="#10b981" />
        <KPI label="Traffic Value"     value={seoSummary.trafficValue.value}   prev={seoSummary.trafficValue.prev}   icon={Globe2} color="#6366f1" />
        <KPI label="Ranking Keywords"  value={seoSummary.rankingKeywords.value} prev={seoSummary.rankingKeywords.prev} format="num" icon={Search} color="#22d3ee" />
        <KPI label="Domain Rating"     value={seoSummary.domainRating.value}  prev={seoSummary.domainRating.prev}    format="num" icon={LinkIcon} color="#f59e0b" />
      </div>

      <div className="ra-kpi-grid">
        <KPI label="AI Visibility"   value={seoSummary.aiVisibility.value} prev={seoSummary.aiVisibility.prev} format="pct" icon={Bot} color="#a78bfa" />
        <KPI label="LLM Citations"   value={seoSummary.llmCitations.value} prev={seoSummary.llmCitations.prev} format="num" icon={MessageCircleQuestion} color="#ec4899" />
        <KPI label="Backlinks"       value={seoSummary.backlinks.value}    prev={seoSummary.backlinks.prev}    format="num" icon={LinkIcon} color="#06b6d4" />
        <KPI label="Top-3 Rankings"  value={top3} format="num" icon={TrendingUp} color="#10b981" sub="of tracked keywords" />
      </div>

      {/* ── Organic traffic & value trend ───────────────────────── */}
      <div className="ra-chart-row">
        <div className="ra-card">
          <h3>Organic traffic & value · 90 days</h3>
          <p className="ra-card-sub">DataForSEO + GSC blended. Value = traffic × avg CPC.</p>
          <div className="ra-recharts-wrap">
            <ResponsiveContainer>
              <AreaChart data={trafficTrend}>
                <defs>
                  <linearGradient id="grTraffic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="grValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `D${v}`} />
                <YAxis yAxisId="left"  stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<ChartTooltip />} />
                <Area yAxisId="left"  type="monotone" dataKey="traffic" stroke="#6366f1" fill="url(#grTraffic)" strokeWidth={2} name="Sessions" />
                <Area yAxisId="right" type="monotone" dataKey="value"   stroke="#10b981" fill="url(#grValue)"   strokeWidth={2} name="Traffic value ($)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ra-card">
          <h3><Bot size={15} color="#a78bfa" /> AI search visibility</h3>
          <p className="ra-card-sub">How often you're cited across LLM answer engines</p>
          <div className="ra-recharts-wrap">
            <ResponsiveContainer>
              <RadarChart data={aiVisibility} outerRadius={88}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="model" stroke="#94a3b8" fontSize={11} />
                <PolarRadiusAxis stroke="#64748b" fontSize={9} angle={90} domain={[0, 100]} />
                <Radar name="Now"  dataKey="visibility" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.32} />
                <Radar name="Last quarter" dataKey="prev" stroke="#64748b" fill="#64748b" fillOpacity={0.12} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Keyword table ───────────────────────────────────────── */}
      <div className="ra-card">
        <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
          <div>
            <h3>Top revenue-driving keywords</h3>
            <p className="ra-card-sub">Tracked via DataForSEO. Sorted by traffic value.</p>
          </div>
          <Pill tone="blue" dot>{totalTraffic.toLocaleString()} sessions · {money(totalValue)} value/mo</Pill>
        </div>
        <table className="ra-table">
          <thead>
            <tr>
              <th>Keyword</th>
              <th className="num">Volume</th>
              <th className="num">Position</th>
              <th className="num">Δ</th>
              <th className="num">CPC</th>
              <th className="num">Traffic</th>
              <th className="num">Value / mo</th>
              <th>Intent</th>
            </tr>
          </thead>
          <tbody>
            {seoKeywords.map(k => (
              <tr className="hover-row" key={k.kw}>
                <td><strong style={{ fontSize: 12.5 }}>{k.kw}</strong></td>
                <td className="num">{num(k.vol)}</td>
                <td className="num">
                  <Pill tone={k.pos <= 3 ? 'green' : k.pos <= 10 ? 'amber' : 'gray'}>#{k.pos}</Pill>
                </td>
                <td className="num"><RankDelta pos={k.pos} prev={k.prev} /></td>
                <td className="num">${k.cpc.toFixed(2)}</td>
                <td className="num">{num(k.traffic)}</td>
                <td className="num pos">{money(k.value)}</td>
                <td><Pill tone={k.intent === 'commercial' ? 'blue' : 'gray'}>{k.intent}</Pill></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── AI / LLM queries ────────────────────────────────────── */}
      <div className="ra-card">
        <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
          <div>
            <h3><Sparkles size={16} color="#a78bfa" /> AI / GEO queries you're winning</h3>
            <p className="ra-card-sub">Where your brand is cited inside LLM answers</p>
          </div>
        </div>
        <table className="ra-table">
          <thead>
            <tr>
              <th>Query</th>
              <th className="num">Mention rank</th>
              <th className="num">Citations (30d)</th>
              <th>Models</th>
            </tr>
          </thead>
          <tbody>
            {aiQueries.map((q, i) => (
              <tr className="hover-row" key={i}>
                <td><MessageCircleQuestion size={13} color="#a78bfa" style={{ marginRight: 8, verticalAlign: -2 }} /><strong style={{ fontSize: 12.5 }}>{q.q}</strong></td>
                <td className="num"><Pill tone={q.rank <= 2 ? 'green' : 'amber'}>#{q.rank}</Pill></td>
                <td className="num">{q.citations}</td>
                <td>
                  {q.models.map(m => <Pill tone="blue" key={m}>{m}</Pill>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
