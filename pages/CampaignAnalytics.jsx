import { useState } from 'react'
import {
  Megaphone, Play, Pause, MoreHorizontal, ArrowRight, Layers,
  CalendarDays, Plus,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { ChartTooltip, KPI, Pill, money, num } from '../components/Shared'
import { campaigns, channelColor } from '../lib/mockData'

export default function CampaignAnalytics() {
  const [filter, setFilter] = useState('all')
  const filtered = campaigns.filter(c => filter === 'all' || c.status === filter)

  const totalSpend = campaigns.reduce((s, c) => s + c.spend, 0)
  const totalRev = campaigns.reduce((s, c) => s + c.revenue, 0)
  const totalLeads = campaigns.reduce((s, c) => s + c.leads, 0)

  return (
    <>
      <div className="ra-kpi-grid">
        <KPI label="Total Spend"  value={totalSpend} icon={Megaphone} color="#f59e0b" />
        <KPI label="Total Revenue" value={totalRev}  icon={Layers}    color="#10b981" />
        <KPI label="Avg ROI"      value={Math.round(((totalRev - totalSpend) / totalSpend) * 100)} format="pct" color="#6366f1" />
        <KPI label="Total Leads"  value={totalLeads} format="num"     color="#22d3ee" />
      </div>

      {/* ── Campaign filter + chart ─────────────────────────────── */}
      <div className="ra-card" style={{ marginBottom: 18 }}>
        <div className="ra-flex-row between" style={{ marginBottom: 14 }}>
          <div>
            <h3>Campaign ROI · ranked</h3>
            <p className="ra-card-sub">Higher is better. Click a bar to drill down.</p>
          </div>
          <div className="ra-model-tabs">
            {['all', 'active', 'paused'].map(f => (
              <button key={f} className={`ra-model-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="ra-recharts-wrap">
          <ResponsiveContainer>
            <BarChart data={[...filtered].sort((a,b)=>b.roi-a.roi)} layout="vertical" margin={{ left: 130 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} width={140} />
              <Tooltip content={<ChartTooltip formatter={(v) => `${v}%`} />} />
              <Bar dataKey="roi" radius={[0, 6, 6, 0]}>
                {filtered.map((c, i) => (
                  <Cell key={i} fill={c.roi >= 500 ? '#10b981' : c.roi >= 100 ? '#6366f1' : c.roi >= 0 ? '#f59e0b' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Campaign table ──────────────────────────────────────── */}
      <div className="ra-card">
        <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
          <div>
            <h3>All campaigns</h3>
            <p className="ra-card-sub">Pull-down to add new, pause, or duplicate</p>
          </div>
          <button className="ra-btn"><Plus size={14} /> New campaign</button>
        </div>
        <table className="ra-table">
          <thead>
            <tr>
              <th>Campaign</th>
              <th>Channels</th>
              <th>Status</th>
              <th>Started</th>
              <th className="num">Spend</th>
              <th className="num">Leads</th>
              <th className="num">Conv.</th>
              <th className="num">Revenue</th>
              <th className="num">ROI</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr className="hover-row" key={c.id}>
                <td>
                  <strong style={{ fontSize: 13 }}>{c.name}</strong>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{c.id}</div>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {c.channels.map(ch => (
                      <span key={ch} style={{
                        fontSize: 11, fontWeight: 600, padding: '3px 8px',
                        borderRadius: 99, color: channelColor(ch),
                        background: `${channelColor(ch)}1f`,
                      }}>{ch}</span>
                    ))}
                  </div>
                </td>
                <td>
                  {c.status === 'active'
                    ? <Pill tone="green" dot>Active</Pill>
                    : <Pill tone="amber" dot>Paused</Pill>}
                </td>
                <td style={{ color: 'var(--text-3)', fontSize: 11.5 }}><CalendarDays size={11} style={{ verticalAlign: -1, marginRight: 4 }} />{c.startDate}</td>
                <td className="num">{money(c.spend)}</td>
                <td className="num">{num(c.leads)}</td>
                <td className="num">{num(c.conversions)}</td>
                <td className="num pos">{money(c.revenue)}</td>
                <td className={`num ${c.roi >= 100 ? 'pos' : c.roi >= 0 ? '' : 'neg'}`}>{c.roi}%</td>
                <td>
                  <div className="ra-flex-row" style={{ gap: 4 }}>
                    <button className="ra-btn ghost" style={{ padding: '5px 8px' }}>
                      {c.status === 'active' ? <Pause size={12} /> : <Play size={12} />}
                    </button>
                    <button className="ra-btn ghost" style={{ padding: '5px 8px' }}>
                      <MoreHorizontal size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
