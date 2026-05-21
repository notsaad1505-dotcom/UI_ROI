import {
  DollarSign, TrendingUp, Target, Users, Activity, Zap, MousePointerClick,
  Wallet, ArrowRight, AlertTriangle, Trophy, Sparkles, BarChart3, Bell,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { KPI, ChartTooltip, SectionHead, Pill, money, num, pct } from '../components/Shared'
import { kpiSummary, trend30d, channelBreakdown, topContent, funnel, alerts, channelColor } from '../lib/mockData'
import { generateInsights, generateHeadlines } from '../lib/aiInsights'
import { forecastRevenue } from '../lib/forecasting'

export default function ExecutiveDashboard({ setPage }) {
  const insights = generateInsights({
    kpi: kpiSummary, channels: channelBreakdown, content: topContent, alerts, campaigns: [],
  })
  const headlines = generateHeadlines(insights)
  const forecast = forecastRevenue(trend30d, 14)

  // Build composite series: actual + forecast bands
  const seriesActual = trend30d.map(d => ({ x: d.day, revenue: d.revenue, spend: d.spend, type: 'actual' }))
  const seriesForecast = forecast.map(d => ({ x: d.day, forecast: d.forecast, low: d.low, high: d.high, type: 'forecast' }))
  const series = [...seriesActual, ...seriesForecast]
  const topChannel = [...channelBreakdown].sort((a, b) => b.roi - a.roi)[0]

  return (
    <>
      {/* ── AI headline strip ────────────────────────────────────── */}
      <div className="ra-card hover" style={{ marginBottom: 16, background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.04))' }}>
        <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
          <div className="ra-flex-row" style={{ gap: 8 }}>
            <Sparkles size={16} color="#a78bfa" />
            <strong style={{ fontSize: 13, color: 'var(--text)' }}>AI Briefing — what changed this period</strong>
          </div>
          <button className="ra-btn ghost" onClick={() => setPage?.('insights')}>
            See all insights <ArrowRight size={13} />
          </button>
        </div>
        <div className="ra-3col" style={{ marginBottom: 0 }}>
          {headlines.slice(0, 3).map((h, i) => (
            <div key={i} style={{ display: 'flex', gap: 10 }}>
              <div style={{
                width: 4, borderRadius: 99,
                background: h.type === 'win' ? 'var(--green)' : h.type === 'risk' ? 'var(--red)' : 'var(--accent)',
              }} />
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text)', marginBottom: 3, lineHeight: 1.35 }}>{h.title}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-2)', lineHeight: 1.5 }}>{h.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── KPIs row 1 ───────────────────────────────────────────── */}
      <div className="ra-kpi-grid">
        <KPI label="Revenue"        value={kpiSummary.revenue.value}  prev={kpiSummary.revenue.prev}  icon={DollarSign}       color="#10b981" />
        <KPI label="Marketing Spend" value={kpiSummary.spend.value}    prev={kpiSummary.spend.prev}    icon={Wallet}           color="#f59e0b" />
        <KPI label="ROI %"          value={kpiSummary.roi.value}      prev={kpiSummary.roi.prev}      format="pct" icon={TrendingUp} color="#6366f1" />
        <KPI label="ROAS"           value={kpiSummary.roas.value}     prev={kpiSummary.roas.prev}     format="ratio" icon={Target}    color="#22d3ee" />
      </div>

      {/* ── KPIs row 2 ───────────────────────────────────────────── */}
      <div className="ra-kpi-grid">
        <KPI label="CAC"             value={kpiSummary.cac.value}            prev={kpiSummary.cac.prev}            icon={Users}              color="#ec4899" />
        <KPI label="LTV"             value={kpiSummary.ltv.value}            prev={kpiSummary.ltv.prev}            icon={Activity}           color="#8b5cf6" />
        <KPI label="Conversion %"    value={kpiSummary.conversionRate.value} prev={kpiSummary.conversionRate.prev} format="pct" icon={MousePointerClick} color="#06b6d4" />
        <KPI label="Cost / Lead"     value={kpiSummary.costPerLead.value}    prev={kpiSummary.costPerLead.prev}    icon={Zap}                color="#f97316" />
      </div>

      {/* ── Revenue trend + Forecast ─────────────────────────────── */}
      <div className="ra-chart-row">
        <div className="ra-card">
          <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
            <div>
              <h3>Revenue vs Spend</h3>
              <p className="ra-card-sub">30 days actual + 14 day AI forecast</p>
            </div>
            <div className="ra-flex-row" style={{ gap: 12, fontSize: 11.5, color: 'var(--text-2)' }}>
              <span><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 99, background: '#10b981', marginRight: 5 }} />Revenue</span>
              <span><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 99, background: '#f59e0b', marginRight: 5 }} />Spend</span>
              <span><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 99, background: '#22d3ee', marginRight: 5 }} />Forecast</span>
            </div>
          </div>
          <div className="ra-recharts-wrap">
            <ResponsiveContainer>
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="grRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="grSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="grFc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="x" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false}
                       tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<ChartTooltip formatter={(v) => money(v)} />} />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="url(#grRev)" strokeWidth={2} name="Revenue" />
                <Area type="monotone" dataKey="spend"   stroke="#f59e0b" fill="url(#grSpend)" strokeWidth={2} name="Spend" />
                <Area type="monotone" dataKey="forecast" stroke="#22d3ee" fill="url(#grFc)" strokeDasharray="4 4" strokeWidth={2} name="Forecast" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Channel mix donut */}
        <div className="ra-card">
          <h3>Revenue by channel</h3>
          <p className="ra-card-sub">Attributed (linear model)</p>
          <div className="ra-recharts-wrap short">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={channelBreakdown} dataKey="revenue" nameKey="channel"
                     innerRadius={55} outerRadius={88} paddingAngle={2} strokeWidth={0}>
                  {channelBreakdown.map((c, i) => <Cell key={i} fill={c.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip formatter={(v) => money(v)} hideLabel />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="ra-channel-list" style={{ marginTop: 8 }}>
            {channelBreakdown.slice(0, 4).map(c => (
              <div className="ra-channel-item" key={c.channel}>
                <span className="ra-channel-dot" style={{ background: c.color }} />
                <div className="ra-channel-info">
                  <strong>{c.channel}</strong>
                  <span>{money(c.spend)} spend</span>
                </div>
                <div className="ra-channel-val">
                  <strong>{money(c.revenue)}</strong>
                  <span>{pct(c.roi, 0)} ROI</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── ROI by channel + Funnel ──────────────────────────────── */}
      <div className="ra-chart-row">
        <div className="ra-card">
          <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
            <div>
              <h3>ROI by channel</h3>
              <p className="ra-card-sub">Higher is better. Click a bar to drill down.</p>
            </div>
            <button className="ra-btn ghost" onClick={() => setPage?.('attribution')}>
              View attribution <ArrowRight size={13} />
            </button>
          </div>
          <div className="ra-recharts-wrap">
            <ResponsiveContainer>
              <BarChart data={channelBreakdown} layout="vertical" margin={{ left: 80 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false}
                       tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="channel" stroke="#94a3b8" fontSize={11.5}
                       tickLine={false} axisLine={false} width={90} />
                <Tooltip content={<ChartTooltip formatter={(v) => `${v}%`} hideLabel />} />
                <Bar dataKey="roi" radius={[0, 6, 6, 0]}>
                  {channelBreakdown.map((c, i) => <Cell key={i} fill={c.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ra-card">
          <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
            <div>
              <h3>Conversion funnel</h3>
              <p className="ra-card-sub">Sessions → customers</p>
            </div>
            <button className="ra-btn ghost" onClick={() => setPage?.('revenue')}>
              Open <ArrowRight size={13} />
            </button>
          </div>
          <div className="ra-funnel">
            {funnel.map((f, i) => {
              const widthPct = (f.count / funnel[0].count) * 100
              return (
                <div className="ra-funnel-row" key={f.stage}>
                  <span className="ra-funnel-row-stage">{f.stage}</span>
                  <div className="ra-funnel-bar-wrap">
                    <div className="ra-funnel-bar" style={{ width: `${widthPct}%`, opacity: 1 - i * 0.12 }} />
                  </div>
                  <span className="ra-funnel-row-count">{num(f.count)}</span>
                  <span className="ra-funnel-row-pct">{f.pct.toFixed(1)}%</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Top content + Alerts ─────────────────────────────────── */}
      <div className="ra-chart-row">
        <div className="ra-card">
          <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
            <div>
              <h3>Top-performing content</h3>
              <p className="ra-card-sub">By attributed revenue</p>
            </div>
            <Pill tone="blue" dot>Live ranking</Pill>
          </div>
          <table className="ra-table">
            <thead>
              <tr>
                <th>Content</th>
                <th>Channel</th>
                <th>Type</th>
                <th className="num">Revenue</th>
                <th className="num">Spend</th>
                <th className="num">ROI</th>
              </tr>
            </thead>
            <tbody>
              {topContent.map(c => (
                <tr className="hover-row" key={c.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{c.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>
                      {c.conversions} conv · viral {(c.viral * 100).toFixed(0)}%
                    </div>
                  </td>
                  <td>
                    <span style={{
                      fontSize: 11.5, fontWeight: 600,
                      color: channelColor(c.channel),
                    }}>{c.channel}</span>
                  </td>
                  <td><Pill tone="gray">{c.type}</Pill></td>
                  <td className="num pos">{money(c.revenue)}</td>
                  <td className="num">{money(c.spend)}</td>
                  <td className="num pos">{Math.round(((c.revenue - c.spend) / c.spend) * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ra-card">
          <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
            <div>
              <h3>Live alerts</h3>
              <p className="ra-card-sub">Smart triggers across spend, content, SEO</p>
            </div>
            <Pill tone="red" dot>{alerts.filter(a => a.severity === 'high').length} high</Pill>
          </div>
          {alerts.map(a => {
            const Icon = a.severity === 'high' ? AlertTriangle : a.severity === 'medium' ? Bell : Sparkles
            return (
              <div className={`ra-alert ${a.severity === 'high' ? 'high' : a.severity === 'medium' ? 'medium' : 'info'}`} key={a.id}>
                <div className="ra-alert-icon"><Icon size={14} /></div>
                <div className="ra-alert-body">
                  <div className="ra-alert-title">{a.title}</div>
                  <div className="ra-alert-detail">{a.detail}</div>
                  <span className="ra-alert-ts">{a.ts}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Reports CTA ──────────────────────────────────────────── */}
      <SectionHead
        title="Need a stakeholder report?"
        sub="Build a branded PDF with the numbers above in 10 seconds."
        action={<button className="ra-btn" onClick={() => setPage?.('reports')}>
          Open Reports Center <ArrowRight size={14} />
        </button>}
      />
    </>
  )
}
