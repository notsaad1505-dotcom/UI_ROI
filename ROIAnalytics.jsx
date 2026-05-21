import { useState } from 'react'
import {
  LayoutDashboard, GitBranch, Megaphone, Search, Users, Sparkles, Eye,
  FileBarChart2, Bell, Calendar, Moon, Sun, ArrowLeft, ChevronDown, ChevronRight,
  Activity,
} from 'lucide-react'
import ExecutiveDashboard from './pages/ExecutiveDashboard'
import AttributionEngine  from './pages/AttributionEngine'
import RevenueAttribution from './pages/RevenueAttribution'
import SocialAnalytics    from './pages/SocialAnalytics'
import SEOAnalytics       from './pages/SEOAnalytics'
import AIInsights         from './pages/AIInsights'
import CampaignAnalytics  from './pages/CampaignAnalytics'
import CompetitorIntel    from './pages/CompetitorIntel'
import ReportsCenter      from './pages/ReportsCenter'
import { alerts } from './lib/mockData'
import './roi-analytics.css'

const NAV = [
  { section: 'Overview', items: [
    { id: 'executive', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'insights',  label: 'AI Insights',         icon: Sparkles },
    { id: 'campaigns', label: 'Campaigns',           icon: Megaphone },
  ]},
  { section: 'Attribution', items: [
    { id: 'attribution', label: 'Attribution Engine', icon: GitBranch },
    { id: 'revenue',     label: 'Revenue Attribution', icon: Activity },
  ]},
  { section: 'Channels', items: [
    { id: 'social', label: 'Social Analytics', icon: Users },
    { id: 'seo',    label: 'SEO Analytics',    icon: Search },
    { id: 'comp',   label: 'Competitor Intel', icon: Eye },
  ]},
  { section: 'Reporting', items: [
    { id: 'reports', label: 'Reports Center', icon: FileBarChart2 },
  ]},
]

const PAGE_META = {
  executive:   { title: 'Executive Dashboard',  sub: 'Revenue, ROI, and the only numbers your team has to defend.' },
  insights:    { title: 'AI Insights',          sub: 'Auto-generated explanations and the next best action.' },
  campaigns:   { title: 'Campaign Analytics',   sub: 'Per-campaign ROI, status, and pacing.' },
  attribution: { title: 'Attribution Engine',   sub: 'Compare 5 attribution models on the same revenue.' },
  revenue:     { title: 'Revenue Attribution',  sub: 'Full funnel from ad to purchase.' },
  social:      { title: 'Social Analytics',     sub: 'ROI per platform, AI content scoring, sentiment.' },
  seo:         { title: 'SEO Analytics',        sub: 'Keyword value, AI visibility, LLM citations.' },
  comp:        { title: 'Competitor Intel',     sub: 'Where competitors are winning and the gaps to fill.' },
  reports:     { title: 'Reports Center',       sub: 'PDF, CSV, white-label, scheduled.' },
}

export default function ROIAnalytics({ onHome }) {
  const [page, setPage] = useState('executive')
  const [theme, setTheme] = useState('dark')
  const [range, setRange] = useState('30d')
  const meta = PAGE_META[page]
  const newAlerts = alerts.filter(a => a.severity === 'high').length

  const Page = (() => {
    switch (page) {
      case 'executive':   return <ExecutiveDashboard range={range} setPage={setPage} />
      case 'insights':    return <AIInsights />
      case 'campaigns':   return <CampaignAnalytics />
      case 'attribution': return <AttributionEngine />
      case 'revenue':     return <RevenueAttribution />
      case 'social':      return <SocialAnalytics />
      case 'seo':         return <SEOAnalytics />
      case 'comp':        return <CompetitorIntel />
      case 'reports':     return <ReportsCenter />
      default: return null
    }
  })()

  return (
    <div className="ra-app" data-theme={theme}>
      <aside className="ra-sidebar">
        <div className="ra-brand">
          <span className="ra-brand-mark">M</span>
          <div className="ra-brand-text">
            <strong>MarketNow</strong>
            <span>ROI Analytics</span>
          </div>
        </div>

        <nav className="ra-nav">
          {NAV.map(group => (
            <div key={group.section}>
              <div className="ra-nav-section">{group.section}</div>
              {group.items.map(item => {
                const Icon = item.icon
                const active = page === item.id
                return (
                  <button
                    key={item.id}
                    className={`ra-nav-item ${active ? 'active' : ''}`}
                    onClick={() => setPage(item.id)}
                  >
                    <Icon size={16} />
                    {item.label}
                    {item.id === 'insights' && newAlerts > 0 && (
                      <span className="ra-nav-badge">{newAlerts}</span>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="ra-side-footer">
          <button
            className="ra-theme-toggle"
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            {theme === 'dark' ? 'Light' : 'Dark'} mode
          </button>
          {onHome && (
            <button className="ra-side-back" onClick={onHome}>
              <ArrowLeft size={14} /> Back to MarketNow
            </button>
          )}
        </div>
      </aside>

      <main className="ra-main">
        <header className="ra-topbar">
          <div>
            <h1>{meta.title}<small>{meta.sub}</small></h1>
          </div>
          <div className="ra-topbar-actions">
            <div className="ra-search">
              <Search size={14} />
              <input placeholder="Search campaigns, keywords, content…" />
            </div>
            {['7d', '30d', '90d', 'QTD'].map(r => (
              <button
                key={r}
                className={`ra-date-pill ${range === r ? 'active' : ''}`}
                onClick={() => setRange(r)}
              >
                <Calendar size={12} /> {r}
              </button>
            ))}
            <button className="ra-btn">
              <Bell size={14} />
              {newAlerts > 0 ? `${newAlerts} alerts` : 'Alerts'}
            </button>
          </div>
        </header>

        <div className="ra-page">{Page}</div>
      </main>
    </div>
  )
}
