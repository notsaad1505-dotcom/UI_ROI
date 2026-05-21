import { Eye, Plus, Search, Trophy, TrendingUp, AlertTriangle, Bot } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend,
} from 'recharts'
import { ChartTooltip, KPI, Pill, money, num } from '../components/Shared'
import { competitors } from '../lib/mockData'

// Gap keywords — they rank, you don't
const gapKeywords = [
  { kw: 'best content scheduler 2026',  vol: 4400,  yourPos: null, theirPos: 3, opp: 'SocialBee', diff: 22 },
  { kw: 'instagram analytics tool',     vol: 12100, yourPos: null, theirPos: 5, opp: 'Buffer',    diff: 38 },
  { kw: 'linkedin post automation',     vol: 2900,  yourPos: 18,   theirPos: 2, opp: 'Postiz',    diff: 19 },
  { kw: 'social media calendar',        vol: 18100, yourPos: null, theirPos: 4, opp: 'Buffer',    diff: 52 },
  { kw: 'ai marketing automation',      vol: 8100,  yourPos: 22,   theirPos: 6, opp: 'Ocoya',     diff: 14 },
]

export default function CompetitorIntel() {
  const you = competitors.find(c => c.isYou)
  const radarData = ['traffic', 'kws', 'dr', 'aiViz'].map(metric => {
    const row = { metric: ({ traffic: 'Traffic', kws: 'Keywords', dr: 'Authority', aiViz: 'AI Visibility' })[metric] }
    competitors.forEach(c => {
      const max = Math.max(...competitors.map(cc => cc[metric]))
      row[c.name] = Math.round((c[metric] / max) * 100)
    })
    return row
  })

  return (
    <>
      <div className="ra-kpi-grid">
        <KPI label="Your Traffic"    value={you.traffic} format="num" icon={TrendingUp} color="#10b981" />
        <KPI label="Your Keywords"   value={you.kws}     format="num" icon={Search}     color="#6366f1" />
        <KPI label="AI Visibility"   value={you.aiViz}   format="pct" icon={Bot}        color="#a78bfa" />
        <KPI label="Domain Rating"   value={you.dr}      format="num" icon={Trophy}     color="#f59e0b" />
      </div>

      {/* ── Competitor table ────────────────────────────────────── */}
      <div className="ra-card" style={{ marginBottom: 18 }}>
        <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
          <div>
            <h3>Competitor landscape</h3>
            <p className="ra-card-sub">Tracked daily via DataForSEO. You're winning AI visibility.</p>
          </div>
          <button className="ra-btn"><Plus size={14} /> Track competitor</button>
        </div>
        <table className="ra-table">
          <thead>
            <tr>
              <th>Competitor</th>
              <th className="num">Traffic / mo</th>
              <th className="num">Keywords</th>
              <th className="num">DR</th>
              <th className="num">AI Visibility</th>
              <th className="num">Gap keywords</th>
            </tr>
          </thead>
          <tbody>
            {competitors.sort((a, b) => b.traffic - a.traffic).map(c => (
              <tr className={`hover-row ${c.isYou ? '' : ''}`} key={c.name} style={c.isYou ? { background: 'var(--surface-2)' } : undefined}>
                <td>
                  <strong style={{ fontSize: 13 }}>{c.name}</strong>
                  {c.isYou && <Pill tone="blue" dot>You</Pill>}
                </td>
                <td className="num">{num(c.traffic)}</td>
                <td className="num">{num(c.kws)}</td>
                <td className="num">
                  <Pill tone={c.dr >= 70 ? 'green' : c.dr >= 50 ? 'blue' : 'gray'}>{c.dr}</Pill>
                </td>
                <td className="num">
                  <Pill tone={c.aiViz >= 60 ? 'green' : c.aiViz >= 40 ? 'amber' : 'red'}>{c.aiViz}%</Pill>
                </td>
                <td className="num">{c.isYou ? '—' : num(c.gap)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Radar comparison ────────────────────────────────────── */}
      <div className="ra-2col">
        <div className="ra-card">
          <h3>Side-by-side capability</h3>
          <p className="ra-card-sub">Normalized to leader = 100</p>
          <div className="ra-recharts-wrap tall">
            <ResponsiveContainer>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="metric" stroke="#94a3b8" fontSize={11} />
                <PolarRadiusAxis stroke="#64748b" fontSize={10} angle={90} domain={[0, 100]} />
                {competitors.slice(0, 4).map((c, i) => (
                  <Radar key={c.name} name={c.name} dataKey={c.name}
                         stroke={c.isYou ? '#6366f1' : ['#ef4444', '#f59e0b', '#22d3ee', '#94a3b8'][i % 4]}
                         fill={c.isYou ? '#6366f1' : ['#ef4444', '#f59e0b', '#22d3ee', '#94a3b8'][i % 4]}
                         fillOpacity={c.isYou ? 0.35 : 0.10} />
                ))}
                <Radar name="MarketNow" dataKey="MarketNow" stroke="#6366f1" fill="#6366f1" fillOpacity={0.35} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ra-card">
          <h3>Keyword gap opportunities</h3>
          <p className="ra-card-sub">They rank, you don't. Sorted by traffic potential.</p>
          <table className="ra-table">
            <thead>
              <tr>
                <th>Keyword</th>
                <th className="num">Volume</th>
                <th className="num">Their pos</th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody>
              {gapKeywords.map(g => (
                <tr className="hover-row" key={g.kw}>
                  <td><strong style={{ fontSize: 12.5 }}>{g.kw}</strong></td>
                  <td className="num">{num(g.vol)}</td>
                  <td className="num"><Pill tone="amber">#{g.theirPos}</Pill></td>
                  <td><Pill tone="gray">{g.opp}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Alert card ──────────────────────────────────────────── */}
      <div className="ra-card" style={{
        background: 'linear-gradient(135deg, rgba(239,68,68,0.10), rgba(245,158,11,0.04))',
        border: '1px solid rgba(239,68,68,0.18)',
      }}>
        <div className="ra-flex-row" style={{ gap: 14 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--red)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <AlertTriangle size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: 14, color: 'var(--text)' }}>SocialBee gained 4 spots on "ai content scheduler" this week.</strong>
            <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--text-2)' }}>
              Their refresh added 1,200 words + 8 internal links. Recommendation: refresh your competing piece by Fri.
            </p>
          </div>
          <button className="ra-btn">Draft refresh</button>
        </div>
      </div>
    </>
  )
}
