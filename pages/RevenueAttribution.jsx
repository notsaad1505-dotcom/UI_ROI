import { useMemo } from 'react'
import {
  Activity, Workflow, Filter, Coins, Globe, MousePointerClick,
  ShoppingCart, CheckCircle2,
} from 'lucide-react'
import {
  Sankey, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Cell, AreaChart, Area, LineChart, Line, Legend,
} from 'recharts'
import { ChartTooltip, Pill, money, num, pct } from '../components/Shared'
import { funnel, channelBreakdown, journeys, channelColor, trend30d } from '../lib/mockData'

const FUNNEL_ICONS = [Globe, Activity, Filter, CheckCircle2, ShoppingCart, Coins]

export default function RevenueAttribution() {
  // Funnel — full bar + dropoff
  const funnelChart = funnel.map((f, i) => ({
    ...f,
    color: ['#6366f1','#8b5cf6','#22d3ee','#10b981','#f59e0b','#ec4899'][i],
    cumDropoff: 100 - f.pct,
  }))

  // Cohort revenue contribution by week
  const cohortData = Array.from({ length: 8 }, (_, i) => {
    const week = `W${i + 1}`
    return {
      week,
      'SEO Organic': Math.round(2400 + Math.random() * 1800),
      'Google Ads':  Math.round(1800 + Math.random() * 1200),
      'Instagram':   Math.round(1200 + Math.random() * 900),
      'Email':       Math.round( 800 + Math.random() * 600),
      'LinkedIn':    Math.round(1100 + Math.random() * 700),
    }
  })

  // Conversion path lengths
  const pathLengths = journeys.reduce((acc, j) => {
    const len = j.touchpoints.length
    acc[len] = (acc[len] || 0) + 1
    return acc
  }, {})
  const pathLengthData = Object.entries(pathLengths).map(([len, count]) => ({
    touchpoints: `${len} touch${len === '1' ? '' : 'es'}`,
    count,
  }))

  // Time to conversion
  const timeToConv = journeys.map(j => {
    const start = +new Date(j.touchpoints[0].ts)
    const end = +new Date(j.conversion.ts)
    return Math.round((end - start) / 86400000)
  })
  const avgTime = Math.round(timeToConv.reduce((a, b) => a + b, 0) / timeToConv.length)

  // Total funnel economics
  const totalRev = channelBreakdown.reduce((s, c) => s + c.revenue, 0)
  const totalSpend = channelBreakdown.reduce((s, c) => s + c.spend, 0)
  const totalLeads = channelBreakdown.reduce((s, c) => s + c.leads, 0)

  return (
    <>
      {/* ── Top-line ──────────────────────────────────────────── */}
      <div className="ra-kpi-grid">
        <div className="ra-kpi" style={{ '--kpi-color': '#10b981' }}>
          <div className="ra-kpi-head">
            <span className="ra-kpi-label">Attributed Revenue</span>
            <span className="ra-kpi-icon"><Coins size={16} /></span>
          </div>
          <div className="ra-kpi-value">{money(totalRev)}</div>
          <span className="ra-kpi-delta up">100% tracked</span>
        </div>
        <div className="ra-kpi" style={{ '--kpi-color': '#6366f1' }}>
          <div className="ra-kpi-head">
            <span className="ra-kpi-label">Avg Path Length</span>
            <span className="ra-kpi-icon"><Workflow size={16} /></span>
          </div>
          <div className="ra-kpi-value">{(journeys.reduce((s,j)=>s+j.touchpoints.length,0)/journeys.length).toFixed(1)}</div>
          <span className="ra-kpi-delta flat">touchpoints / conversion</span>
        </div>
        <div className="ra-kpi" style={{ '--kpi-color': '#22d3ee' }}>
          <div className="ra-kpi-head">
            <span className="ra-kpi-label">Time to Conversion</span>
            <span className="ra-kpi-icon"><Activity size={16} /></span>
          </div>
          <div className="ra-kpi-value">{avgTime} days</div>
          <span className="ra-kpi-delta flat">First touch → purchase</span>
        </div>
        <div className="ra-kpi" style={{ '--kpi-color': '#f59e0b' }}>
          <div className="ra-kpi-head">
            <span className="ra-kpi-label">Lead → Customer</span>
            <span className="ra-kpi-icon"><CheckCircle2 size={16} /></span>
          </div>
          <div className="ra-kpi-value">{(funnel[5].count / funnel[2].count * 100).toFixed(1)}%</div>
          <span className="ra-kpi-delta up">Industry benchmark: 2.4%</span>
        </div>
      </div>

      {/* ── Funnel visual ─────────────────────────────────────── */}
      <div className="ra-card" style={{ marginBottom: 18 }}>
        <div className="ra-flex-row between" style={{ marginBottom: 14 }}>
          <div>
            <h3>Conversion funnel — full journey</h3>
            <p className="ra-card-sub">Sessions to revenue. Hover any stage for dropoff reasons.</p>
          </div>
          <Pill tone="blue" dot>Real-time</Pill>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, padding: '14px 0 10px', height: 260 }}>
          {funnelChart.map((f, i) => {
            const Icon = FUNNEL_ICONS[i]
            const heightPct = (Math.log10(f.count + 1) / Math.log10(funnelChart[0].count + 1)) * 100
            return (
              <div key={f.stage} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 6 }}>
                  {i > 0 && <span style={{ color: 'var(--red)' }}>−{f.dropoff.toFixed(0)}%</span>}
                </div>
                <div style={{
                  width: '100%', minWidth: 0,
                  height: `${heightPct}%`,
                  background: `linear-gradient(180deg, ${f.color}, ${f.color}66)`,
                  borderRadius: 10, position: 'relative',
                  display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
                  boxShadow: `0 8px 24px -8px ${f.color}88`,
                  paddingBottom: 14,
                }}>
                  <div style={{
                    position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
                    width: 32, height: 32, borderRadius: 99, background: 'rgba(0,0,0,0.18)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                  }}>
                    <Icon size={14} />
                  </div>
                  <div style={{ color: '#fff', fontWeight: 700, fontSize: 16, textShadow: '0 2px 6px rgba(0,0,0,0.35)' }}>
                    {num(f.count)}
                  </div>
                </div>
                <div style={{ marginTop: 10, textAlign: 'center' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{f.stage}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{f.pct.toFixed(2)}%</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Channel contribution + path length ────────────────── */}
      <div className="ra-2col">
        <div className="ra-card">
          <h3>Weekly attributed revenue by channel</h3>
          <p className="ra-card-sub">Stacked. Hover to see channel split.</p>
          <div className="ra-recharts-wrap">
            <ResponsiveContainer>
              <AreaChart data={cohortData}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="week" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false}
                       tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<ChartTooltip formatter={(v) => money(v)} />} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                {['SEO Organic', 'Google Ads', 'Instagram', 'LinkedIn', 'Email'].map(ch => (
                  <Area key={ch} type="monotone" dataKey={ch} stackId="1"
                        stroke={channelColor(ch)} fill={channelColor(ch)} fillOpacity={0.7} />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ra-card">
          <h3>Path length distribution</h3>
          <p className="ra-card-sub">Most conversions happen at 3-5 touchpoints.</p>
          <div className="ra-recharts-wrap">
            <ResponsiveContainer>
              <BarChart data={pathLengthData}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="touchpoints" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ marginTop: 12, padding: 12, background: 'var(--surface-2)', borderRadius: 10, fontSize: 12, color: 'var(--text-2)' }}>
            <strong style={{ color: 'var(--text)' }}>Insight:</strong> Single-touch attribution under-counts your top-of-funnel channels by ~38%.
          </div>
        </div>
      </div>

      {/* ── Channel ROI table ─────────────────────────────────── */}
      <div className="ra-card">
        <h3>Full channel economics</h3>
        <p className="ra-card-sub">Revenue / Spend / CAC / ROAS, every channel.</p>
        <table className="ra-table">
          <thead>
            <tr>
              <th>Channel</th>
              <th className="num">Spend</th>
              <th className="num">Leads</th>
              <th className="num">Customers</th>
              <th className="num">Revenue</th>
              <th className="num">CAC</th>
              <th className="num">CPL</th>
              <th className="num">ROAS</th>
              <th className="num">ROI</th>
            </tr>
          </thead>
          <tbody>
            {channelBreakdown.map(c => (
              <tr className="hover-row" key={c.channel}>
                <td>
                  <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 99, background: c.color, marginRight: 8, verticalAlign: 2 }} />
                  <strong style={{ fontSize: 12.5 }}>{c.channel}</strong>
                </td>
                <td className="num">{money(c.spend)}</td>
                <td className="num">{num(c.leads)}</td>
                <td className="num">{num(c.customers)}</td>
                <td className="num pos">{money(c.revenue)}</td>
                <td className="num">${c.cac.toFixed(2)}</td>
                <td className="num">${c.cpl.toFixed(2)}</td>
                <td className="num">{c.roas.toFixed(2)}x</td>
                <td className={`num ${c.roi >= 100 ? 'pos' : 'neg'}`}>{c.roi}%</td>
              </tr>
            ))}
            <tr style={{ borderTop: '2px solid var(--border-2)' }}>
              <td><strong>Total</strong></td>
              <td className="num"><strong>{money(totalSpend)}</strong></td>
              <td className="num"><strong>{num(totalLeads)}</strong></td>
              <td className="num"><strong>{num(channelBreakdown.reduce((s,c)=>s+c.customers,0))}</strong></td>
              <td className="num pos"><strong>{money(totalRev)}</strong></td>
              <td className="num"><strong>${(totalSpend / channelBreakdown.reduce((s,c)=>s+c.customers,0)).toFixed(2)}</strong></td>
              <td className="num"><strong>${(totalSpend / totalLeads).toFixed(2)}</strong></td>
              <td className="num"><strong>{(totalRev / totalSpend).toFixed(2)}x</strong></td>
              <td className="num pos"><strong>{Math.round(((totalRev - totalSpend) / totalSpend) * 100)}%</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  )
}
