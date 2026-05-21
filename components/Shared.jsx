import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export const money = (n, full = false) => {
  if (n == null) return '—'
  const sign = n < 0 ? '-' : ''
  const v = Math.abs(n)
  if (full || v < 1000) return `${sign}$${v.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
  if (v < 1_000_000) return `${sign}$${(v / 1000).toFixed(1).replace(/\.0$/, '')}K`
  return `${sign}$${(v / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`
}
export const num = (n) => n == null ? '—' : n.toLocaleString()
export const pct = (n, digits = 1) => n == null ? '—' : `${n > 0 ? '+' : ''}${n.toFixed(digits)}%`

export const deltaPct = (cur, prev) => {
  if (!prev) return 0
  return ((cur - prev) / prev) * 100
}

export function KPI({ label, value, prev, format = 'money', icon: Icon, color = '#6366f1', sub }) {
  let display
  switch (format) {
    case 'money': display = money(value); break
    case 'pct':   display = `${typeof value === 'number' ? value.toFixed(1) : value}%`; break
    case 'num':   display = num(value); break
    case 'ratio': display = `${typeof value === 'number' ? value.toFixed(2) : value}x`; break
    default:      display = value
  }
  const d = prev != null ? deltaPct(value, prev) : null
  // Some metrics: down is good (CAC, spend, cost-per-lead)
  const downIsGood = ['CAC', 'Marketing Spend', 'Cost / Lead'].includes(label)
  const positive = downIsGood ? d < 0 : d > 0
  return (
    <div className="ra-kpi" style={{ '--kpi-color': color }}>
      <div className="ra-kpi-head">
        <span className="ra-kpi-label">{label}</span>
        {Icon ? <span className="ra-kpi-icon"><Icon size={16} /></span> : null}
      </div>
      <div className="ra-kpi-value">{display}</div>
      <div>
        {d != null && (
          <span className={`ra-kpi-delta ${Math.abs(d) < 0.5 ? 'flat' : positive ? 'up' : 'down'}`}>
            {Math.abs(d) < 0.5 ? <Minus size={11} /> : positive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {Math.abs(d).toFixed(1)}%
          </span>
        )}
        {sub && <span className="ra-kpi-sub">{sub}</span>}
      </div>
    </div>
  )
}

export function ChartTooltip({ active, payload, label, formatter, hideLabel }) {
  if (!active || !payload?.length) return null
  return (
    <div className="ra-tooltip">
      {!hideLabel && label && <strong>{label}</strong>}
      {payload.map((p, i) => (
        <div className="ra-tooltip-row" key={i}>
          <span>
            <span className="ra-tooltip-dot" style={{ background: p.color || p.payload?.color || '#6366f1' }} />
            {p.name || p.dataKey}
          </span>
          <strong>{formatter ? formatter(p.value, p.dataKey) : p.value}</strong>
        </div>
      ))}
    </div>
  )
}

export function SectionHead({ title, sub, action }) {
  return (
    <div className="ra-section-head">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {action}
    </div>
  )
}

export function Pill({ children, tone = 'gray', dot }) {
  return <span className={`ra-pill ${tone} ${dot ? 'dot' : ''}`}>{children}</span>
}
