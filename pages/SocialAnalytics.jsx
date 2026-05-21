import {
  Instagram, Linkedin, Youtube, Facebook, Twitter, Eye, Heart,
  MousePointerClick, Users, Sparkles, TrendingUp,
} from 'lucide-react'
import {
  BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend,
  LineChart, Line,
} from 'recharts'
import { ChartTooltip, KPI, Pill, money, num } from '../components/Shared'
import { socialPlatforms, topContent, channelColor } from '../lib/mockData'
import { viralProbability } from '../lib/forecasting'

const ICONS = {
  Instagram, LinkedIn: Linkedin, YouTube: Youtube, Facebook, 'X / Twitter': Twitter,
}

// Best posting time matrix — heatmap
const HOURS = [6, 9, 12, 15, 18, 21]
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const heatmap = DAYS.flatMap(day => HOURS.map(h => ({
  day, hour: h, score: Math.round(20 + Math.sin(h / 4) * 30 + Math.random() * 35),
})))

export default function SocialAnalytics() {
  const totalRevenue   = socialPlatforms.reduce((s, p) => s + p.revenue, 0)
  const totalSpend     = socialPlatforms.reduce((s, p) => s + p.spend, 0)
  const totalLeads     = socialPlatforms.reduce((s, p) => s + p.leads, 0)
  const totalReach     = socialPlatforms.reduce((s, p) => s + p.reach, 0)
  const avgEngagement  = (socialPlatforms.reduce((s, p) => s + p.engagement, 0) / socialPlatforms.length)
  const avgSentiment   = (socialPlatforms.reduce((s, p) => s + p.sentiment, 0) / socialPlatforms.length)

  // Radar: engagement profile
  const radarData = socialPlatforms.map(p => ({
    platform: p.platform,
    Reach: Math.round((p.reach / totalReach) * 100),
    CTR: p.ctr,
    Engagement: p.engagement,
    Sentiment: p.sentiment * 100,
    ROI: Math.min(100, p.roi / 5),
  }))

  return (
    <>
      <div className="ra-kpi-grid">
        <KPI label="Social Revenue" value={totalRevenue} prev={totalRevenue * 0.83} icon={TrendingUp} color="#10b981" />
        <KPI label="Total Reach"    value={totalReach}   format="num" icon={Eye} color="#22d3ee" />
        <KPI label="Avg Engagement" value={avgEngagement} format="pct" icon={Heart} color="#ec4899" />
        <KPI label="Leads (Social)" value={totalLeads}   format="num" icon={Users} color="#6366f1" />
      </div>

      {/* ── Per-platform cards ──────────────────────────────────── */}
      <div className="ra-section-head">
        <div><h2>Per-platform ROI</h2><p>Real numbers, plain language. Hover for context.</p></div>
      </div>
      <div className="ra-3col" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
        {socialPlatforms.map(p => {
          const Icon = ICONS[p.platform] || Users
          const color = channelColor(p.platform)
          return (
            <div className="ra-card hover" key={p.platform}>
              <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
                <div className="ra-flex-row" style={{ gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, color: '#fff',
                    background: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <strong style={{ fontSize: 14 }}>{p.platform}</strong>
                    <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{num(p.followers)} followers</div>
                  </div>
                </div>
                <Pill tone={p.roi >= 100 ? 'green' : p.roi >= 0 ? 'amber' : 'red'} dot>
                  {p.roi >= 0 ? '+' : ''}{p.roi}% ROI
                </Pill>
              </div>

              <div className="ra-bignum">
                <strong>{money(p.revenue)}</strong>
                <small>vs {money(p.spend)} spend</small>
              </div>

              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginTop: 14,
                paddingTop: 14, borderTop: '1px solid var(--border)',
              }}>
                <Metric label="Reach"       value={num(p.reach)} />
                <Metric label="Engagement"  value={`${p.engagement.toFixed(1)}%`} />
                <Metric label="Clicks"      value={num(p.clicks)} />
                <Metric label="CTR"         value={`${p.ctr.toFixed(2)}%`} />
                <Metric label="Leads"       value={num(p.leads)} />
                <Metric label="CAC"         value={`$${p.cac.toFixed(2)}`} />
              </div>

              <div style={{ marginTop: 14 }}>
                <div className="ra-flex-row between" style={{ marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: 'var(--text-3)' }}>Audience sentiment</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: p.sentiment > 0.7 ? 'var(--green)' : p.sentiment > 0.5 ? 'var(--amber)' : 'var(--red)' }}>
                    {(p.sentiment * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="ra-sent">
                  <span className="pos" style={{ width: `${p.sentiment * 100}%` }} />
                  <span className="neu" style={{ width: `${(1 - p.sentiment) * 60}%` }} />
                  <span className="neg" style={{ width: `${(1 - p.sentiment) * 40}%` }} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Engagement radar + best posting time ────────────────── */}
      <div className="ra-2col">
        <div className="ra-card">
          <h3>Platform performance profile</h3>
          <p className="ra-card-sub">Normalized engagement profile (0–100)</p>
          <div className="ra-recharts-wrap tall">
            <ResponsiveContainer>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="platform" stroke="#94a3b8" fontSize={11} />
                <PolarRadiusAxis stroke="#64748b" fontSize={10} angle={90} />
                <Radar name="Engagement" dataKey="Engagement" stroke="#ec4899" fill="#ec4899" fillOpacity={0.18} />
                <Radar name="CTR"        dataKey="CTR"        stroke="#6366f1" fill="#6366f1" fillOpacity={0.18} />
                <Radar name="Sentiment"  dataKey="Sentiment"  stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.18} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ra-card">
          <h3>Best posting time</h3>
          <p className="ra-card-sub">Engagement heatmap · darker = better</p>
          <div style={{ display: 'grid', gridTemplateColumns: '40px repeat(6, 1fr)', gap: 4, marginTop: 14 }}>
            <div></div>
            {HOURS.map(h => (
              <div key={h} style={{ fontSize: 10, color: 'var(--text-3)', textAlign: 'center' }}>{h}:00</div>
            ))}
            {DAYS.map(d => (
              <>
                <div key={d} style={{ fontSize: 11, color: 'var(--text-2)', alignSelf: 'center' }}>{d}</div>
                {HOURS.map(h => {
                  const cell = heatmap.find(c => c.day === d && c.hour === h)
                  const intensity = cell.score / 100
                  return (
                    <div key={`${d}-${h}`} style={{
                      aspectRatio: '1 / 1',
                      borderRadius: 6,
                      background: `rgba(99, 102, 241, ${intensity})`,
                      border: '1px solid var(--border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 10, color: intensity > 0.5 ? '#fff' : 'var(--text-2)',
                      fontWeight: 600,
                    }}>
                      {cell.score}
                    </div>
                  )
                })}
              </>
            ))}
          </div>
          <div style={{ marginTop: 14, padding: 12, background: 'var(--surface-2)', borderRadius: 10, fontSize: 12, color: 'var(--text-2)' }}>
            <Sparkles size={12} color="var(--accent)" style={{ verticalAlign: -2, marginRight: 6 }} />
            <strong style={{ color: 'var(--text)' }}>AI recommendation:</strong> Tue 9-12am has the highest engagement window. Push Reels Wed 6pm.
          </div>
        </div>
      </div>

      {/* ── AI content scoring ──────────────────────────────────── */}
      <div className="ra-card">
        <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
          <div>
            <h3><Sparkles size={16} color="var(--accent)" /> AI content scoring</h3>
            <p className="ra-card-sub">Viral probability and predicted revenue, per post.</p>
          </div>
        </div>
        <table className="ra-table">
          <thead>
            <tr>
              <th>Content</th>
              <th>Channel</th>
              <th>Type</th>
              <th className="num">Viral score</th>
              <th className="num">Conversions</th>
              <th className="num">Revenue</th>
              <th className="num">ROI</th>
            </tr>
          </thead>
          <tbody>
            {topContent.map(c => (
              <tr className="hover-row" key={c.id}>
                <td><strong style={{ fontSize: 12.5 }}>{c.title}</strong></td>
                <td>
                  <span style={{ color: channelColor(c.channel), fontSize: 12, fontWeight: 600 }}>
                    {c.channel}
                  </span>
                </td>
                <td><Pill tone="gray">{c.type}</Pill></td>
                <td className="num">
                  <div className="ra-progress" style={{ width: 100, marginLeft: 'auto' }}>
                    <div className="ra-progress-bar" style={{
                      width: `${c.viral * 100}%`,
                      background: c.viral > 0.7 ? 'var(--pink)' : c.viral > 0.4 ? 'var(--amber)' : 'var(--accent)',
                    }} />
                  </div>
                  <div style={{ fontSize: 11, marginTop: 3, color: 'var(--text-2)' }}>{(c.viral * 100).toFixed(0)}%</div>
                </td>
                <td className="num">{c.conversions}</td>
                <td className="num pos">{money(c.revenue)}</td>
                <td className="num pos">{Math.round(((c.revenue - c.spend) / c.spend) * 100)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function Metric({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 10.5, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 13.5, color: 'var(--text)', fontWeight: 600, marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
    </div>
  )
}
