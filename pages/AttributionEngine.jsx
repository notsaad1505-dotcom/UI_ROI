import { useState, useMemo } from 'react'
import {
  GitBranch, ArrowRight, Info, Layers, Clock, Target as TargetIcon,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend,
} from 'recharts'
import { ChartTooltip, Pill, money, num } from '../components/Shared'
import { journeys, channelColor } from '../lib/mockData'
import { ATTRIBUTION_MODELS, attributeJourney, attributionByChannel, compareModels } from '../lib/attribution'

export default function AttributionEngine() {
  const [model, setModel] = useState('linear')
  const [selectedJourney, setSelectedJourney] = useState(journeys[0])

  const byChannel = useMemo(() => attributionByChannel(journeys, model), [model])
  const journeyAttr = useMemo(() => attributeJourney(selectedJourney.touchpoints, selectedJourney.conversion, model), [selectedJourney, model])
  const allModels = useMemo(() => compareModels(journeys), [])

  // Build comparison data — rows = channel, cols = model
  const allChannels = Array.from(new Set(allModels.flatMap(m => m.channels.map(c => c.channel))))
  const radarData = allChannels.map(ch => {
    const row = { channel: ch }
    for (const m of allModels) {
      const found = m.channels.find(c => c.channel === ch)
      row[m.label] = found ? found.revenue : 0
    }
    return row
  })
  const comparisonBars = allChannels.map(ch => {
    const row = { channel: ch }
    for (const m of allModels) {
      const found = m.channels.find(c => c.channel === ch)
      row[m.label] = found ? Math.round(found.revenue) : 0
    }
    return row
  })

  const totalRev = byChannel.reduce((s, c) => s + c.revenue, 0)
  const activeModelMeta = ATTRIBUTION_MODELS.find(m => m.id === model)

  return (
    <>
      {/* ── Header explainer ────────────────────────────────────── */}
      <div className="ra-card hover" style={{ marginBottom: 18 }}>
        <div className="ra-flex-row between" style={{ marginBottom: 14 }}>
          <div className="ra-flex-row" style={{ gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--accent-grad)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              <GitBranch size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0 }}>Multi-touch attribution</h3>
              <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-3)' }}>
                Same revenue, different stories. Pick a model to see who really earned the credit.
              </p>
            </div>
          </div>
          <div className="ra-model-tabs">
            {ATTRIBUTION_MODELS.map(m => (
              <button
                key={m.id}
                className={`ra-model-tab ${model === m.id ? 'active' : ''}`}
                onClick={() => setModel(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{
          padding: '12px 14px', background: 'var(--surface-2)', borderRadius: 10,
          fontSize: 12.5, color: 'var(--text-2)', display: 'flex', gap: 10, alignItems: 'center',
        }}>
          <Info size={14} color="var(--accent)" /> <strong style={{ color: 'var(--text)' }}>{activeModelMeta.label}:</strong> {activeModelMeta.desc}
        </div>
      </div>

      {/* ── Attribution by channel (current model) ──────────────── */}
      <div className="ra-2col">
        <div className="ra-card">
          <h3>Attributed revenue by channel</h3>
          <p className="ra-card-sub">Model: <strong>{activeModelMeta.label}</strong> · Total: {money(totalRev)}</p>
          <div className="ra-recharts-wrap">
            <ResponsiveContainer>
              <BarChart data={byChannel} layout="vertical" margin={{ left: 80 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false}
                       tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="channel" stroke="#94a3b8" fontSize={11.5}
                       tickLine={false} axisLine={false} width={90} />
                <Tooltip content={<ChartTooltip formatter={(v) => money(v)} hideLabel />} />
                <Bar dataKey="revenue" radius={[0, 6, 6, 0]}>
                  {byChannel.map((c, i) => <Cell key={i} fill={channelColor(c.channel)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ra-card">
          <h3>Channel breakdown</h3>
          <p className="ra-card-sub">Touches & weighted conversions</p>
          <table className="ra-table">
            <thead>
              <tr><th>Channel</th><th className="num">Touches</th><th className="num">Conversions</th><th className="num">Revenue</th></tr>
            </thead>
            <tbody>
              {byChannel.map(c => (
                <tr className="hover-row" key={c.channel}>
                  <td>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 99, background: channelColor(c.channel), marginRight: 8, verticalAlign: 2 }} />
                    <strong style={{ fontSize: 12.5 }}>{c.channel}</strong>
                  </td>
                  <td className="num">{c.touches}</td>
                  <td className="num">{c.conversions}</td>
                  <td className="num pos">{money(c.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Side-by-side model comparison ───────────────────────── */}
      <div className="ra-card" style={{ marginBottom: 18 }}>
        <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
          <div>
            <h3><Layers size={16} color="#8b5cf6" /> All 5 models side-by-side</h3>
            <p className="ra-card-sub">Same conversions. The model you pick decides where credit lands.</p>
          </div>
        </div>
        <div className="ra-recharts-wrap tall">
          <ResponsiveContainer>
            <BarChart data={comparisonBars}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="channel" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false}
                     tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<ChartTooltip formatter={(v) => money(v)} />} />
              <Legend wrapperStyle={{ fontSize: 11.5, color: '#94a3b8', paddingTop: 8 }} />
              {ATTRIBUTION_MODELS.map((m, i) => {
                const colors = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b', '#ec4899']
                return <Bar key={m.id} dataKey={m.label} fill={colors[i]} radius={[4, 4, 0, 0]} />
              })}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Single-journey detail ───────────────────────────────── */}
      <div className="ra-card">
        <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
          <div>
            <h3><Clock size={16} color="#22d3ee" /> Customer journey explorer</h3>
            <p className="ra-card-sub">Pick a journey to see how the current model splits the revenue.</p>
          </div>
          <div className="ra-model-tabs">
            {journeys.map(j => (
              <button
                key={j.id}
                className={`ra-model-tab ${selectedJourney.id === j.id ? 'active' : ''}`}
                onClick={() => setSelectedJourney(j)}
              >
                {j.customer}
              </button>
            ))}
          </div>
        </div>

        <div className="ra-journey">
          <div className="ra-journey-head">
            <div>
              <strong>{selectedJourney.customer}</strong>
              <span style={{ marginLeft: 10 }}>{selectedJourney.touchpoints.length} touchpoints over {Math.round((+new Date(selectedJourney.conversion.ts) - +new Date(selectedJourney.touchpoints[0].ts)) / 86400000)} days</span>
            </div>
            <div className="ra-journey-rev">+{money(selectedJourney.revenue)}</div>
          </div>
          <div className="ra-journey-track" style={{ gridTemplateColumns: `repeat(${journeyAttr.length}, 1fr)` }}>
            {journeyAttr.map((row, i) => (
              <div className="ra-tp" key={i} style={{ '--tp-color': channelColor(row.touchpoint.channel) }}>
                <span className="ra-tp-dot" />
                <span className="ra-tp-channel">{row.touchpoint.channel}</span>
                <span className="ra-tp-campaign">{row.touchpoint.campaign}</span>
                <span className="ra-tp-weight">{(row.weight * 100).toFixed(0)}%</span>
                <span style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 2 }}>
                  {money(row.attributedRevenue)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <table className="ra-table" style={{ marginTop: 14 }}>
          <thead>
            <tr><th>#</th><th>Channel</th><th>Campaign</th><th>Date</th><th className="num">Weight</th><th className="num">Attributed</th></tr>
          </thead>
          <tbody>
            {journeyAttr.map((row, i) => (
              <tr className="hover-row" key={i}>
                <td style={{ color: 'var(--text-3)' }}>{i + 1}</td>
                <td>
                  <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 99, background: channelColor(row.touchpoint.channel), marginRight: 8, verticalAlign: 2 }} />
                  <strong style={{ fontSize: 12.5 }}>{row.touchpoint.channel}</strong>
                </td>
                <td style={{ color: 'var(--text-2)' }}>{row.touchpoint.campaign}</td>
                <td style={{ color: 'var(--text-3)', fontSize: 11.5 }}>
                  {new Date(row.touchpoint.ts).toLocaleDateString()}
                </td>
                <td className="num">
                  <div className="ra-progress" style={{ width: 80, marginLeft: 'auto' }}>
                    <div className="ra-progress-bar" style={{ width: `${row.weight * 100}%`, background: channelColor(row.touchpoint.channel) }} />
                  </div>
                  <div style={{ fontSize: 11, marginTop: 3 }}>{(row.weight * 100).toFixed(0)}%</div>
                </td>
                <td className="num pos">{money(row.attributedRevenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
