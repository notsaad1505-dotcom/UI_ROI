import { useState } from 'react'
import {
  FileText, Download, Mail, Calendar, Users, Briefcase, Building2,
  FileSpreadsheet, Image as ImageIcon, FileBarChart2, Globe, Bot,
  Send, Plus, Clock, CheckCircle2,
} from 'lucide-react'
import { Pill } from '../components/Shared'

const TEMPLATES = [
  {
    id: 'exec',  title: 'Executive Summary',  desc: 'Headline KPIs + AI commentary, 2 pages. For founders & leadership.',
    icon: Briefcase, color: '#6366f1', formats: ['PDF', 'PPT'],
  },
  {
    id: 'client', title: 'Client Report — White-label', desc: 'Branded with the client logo. Multi-channel ROI breakdown.',
    icon: Building2, color: '#10b981', formats: ['PDF', 'Email'],
  },
  {
    id: 'channel', title: 'Channel Deep-Dive', desc: 'Per-channel performance with charts and commentary.',
    icon: Globe, color: '#22d3ee', formats: ['PDF', 'CSV'],
  },
  {
    id: 'attribution', title: 'Attribution Report', desc: 'Multi-touch attribution across all 5 models.',
    icon: FileBarChart2, color: '#f59e0b', formats: ['PDF', 'CSV'],
  },
  {
    id: 'social', title: 'Social Performance', desc: 'All platforms + top content + sentiment analysis.',
    icon: Users, color: '#ec4899', formats: ['PDF'],
  },
  {
    id: 'seo', title: 'SEO Snapshot', desc: 'Rankings, traffic value, AI visibility, competitor gaps.',
    icon: FileText, color: '#a78bfa', formats: ['PDF', 'CSV'],
  },
]

const SCHEDULED = [
  { id: 1, name: 'Weekly Exec Report',     template: 'Executive Summary', cadence: 'Mondays 9am',  next: 'In 2 days', recipients: ['saad@marketnow.biz'] },
  { id: 2, name: 'Client — Acme Robotics', template: 'Client Report',     cadence: '1st of month', next: 'In 11 days', recipients: ['cmo@acmerobotics.com'] },
  { id: 3, name: 'Daily Attribution',      template: 'Attribution Report', cadence: 'Daily 8am',   next: 'Tomorrow', recipients: ['marketing@marketnow.biz'] },
]

const RECENT = [
  { id: 'R-2401', name: 'April Executive Summary', generated: '2026-05-01 09:00', size: '2.4 MB', status: 'sent' },
  { id: 'R-2402', name: 'Acme Robotics — April',   generated: '2026-05-01 09:02', size: '4.1 MB', status: 'sent' },
  { id: 'R-2403', name: 'SEO — Q2 mid-point',      generated: '2026-04-28 14:30', size: '3.2 MB', status: 'downloaded' },
  { id: 'R-2404', name: 'Social — Week 17',        generated: '2026-04-27 09:00', size: '1.8 MB', status: 'sent' },
]

export default function ReportsCenter() {
  const [selected, setSelected] = useState(null)

  return (
    <>
      {/* ── Generate panel ──────────────────────────────────────── */}
      <div className="ra-card" style={{ marginBottom: 18 }}>
        <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
          <div>
            <h3>Generate a new report</h3>
            <p className="ra-card-sub">Pick a template. AI fills in the narrative.</p>
          </div>
          <button className="ra-btn"><Plus size={14} /> Custom template</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
          {TEMPLATES.map(t => {
            const Icon = t.icon
            return (
              <div key={t.id} className="ra-report-card" onClick={() => setSelected(t.id)}
                   style={selected === t.id ? { borderColor: t.color, boxShadow: `0 0 0 1px ${t.color}` } : undefined}>
                <div className="ra-flex-row" style={{ gap: 12 }}>
                  <div className="ra-report-icon" style={{ background: t.color }}>
                    <Icon size={18} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h4>{t.title}</h4>
                    <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                      {t.formats.map(f => <Pill tone="gray" key={f}>{f}</Pill>)}
                    </div>
                  </div>
                </div>
                <p>{t.desc}</p>
                <div className="ra-report-actions">
                  <button className="ra-btn" style={{ flex: 1 }}><Download size={13} /> Generate</button>
                  <button className="ra-btn ghost" title="Email"><Mail size={13} /></button>
                  <button className="ra-btn ghost" title="Schedule"><Calendar size={13} /></button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Scheduled + Recent ──────────────────────────────────── */}
      <div className="ra-2col">
        <div className="ra-card">
          <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
            <div>
              <h3><Clock size={15} color="var(--accent)" /> Scheduled reports</h3>
              <p className="ra-card-sub">Auto-generated and sent on cadence</p>
            </div>
            <button className="ra-btn ghost"><Plus size={13} /> Schedule</button>
          </div>
          {SCHEDULED.map(s => (
            <div key={s.id} style={{
              display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start',
              padding: '12px 0', borderBottom: '1px solid var(--border)',
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="ra-flex-row" style={{ gap: 8, marginBottom: 4 }}>
                  <strong style={{ fontSize: 13 }}>{s.name}</strong>
                  <Pill tone="green" dot>Active</Pill>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-3)' }}>
                  {s.template} · {s.cadence} · to {s.recipients.join(', ')}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Next</div>
                <div style={{ fontSize: 12.5, color: 'var(--text)', fontWeight: 600 }}>{s.next}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="ra-card">
          <div className="ra-flex-row between" style={{ marginBottom: 12 }}>
            <div>
              <h3><CheckCircle2 size={15} color="var(--green)" /> Recent reports</h3>
              <p className="ra-card-sub">Last 30 days</p>
            </div>
            <button className="ra-btn ghost"><FileSpreadsheet size={13} /> Export all</button>
          </div>
          <table className="ra-table">
            <thead>
              <tr>
                <th>Report</th>
                <th>Generated</th>
                <th>Size</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {RECENT.map(r => (
                <tr className="hover-row" key={r.id}>
                  <td>
                    <div className="ra-flex-row" style={{ gap: 8 }}>
                      <FileText size={14} color="var(--accent)" />
                      <strong style={{ fontSize: 12.5 }}>{r.name}</strong>
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-3)', marginTop: 2 }}>{r.id}</div>
                  </td>
                  <td style={{ fontSize: 11.5, color: 'var(--text-3)' }}>{r.generated}</td>
                  <td style={{ fontSize: 11.5, color: 'var(--text-3)' }}>{r.size}</td>
                  <td>
                    <div className="ra-flex-row" style={{ gap: 4 }}>
                      <button className="ra-btn ghost" style={{ padding: '5px 8px' }} title="Download"><Download size={12} /></button>
                      <button className="ra-btn ghost" style={{ padding: '5px 8px' }} title="Re-send"><Send size={12} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── White-label banner ──────────────────────────────────── */}
      <div className="ra-card" style={{
        marginTop: 18,
        background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.04))',
      }}>
        <div className="ra-flex-row between">
          <div className="ra-flex-row" style={{ gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--accent-grad)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              <ImageIcon size={20} />
            </div>
            <div>
              <strong style={{ fontSize: 14, color: 'var(--text)' }}>White-label your client reports</strong>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--text-2)' }}>
                Upload logo + brand colors. Reports ship looking like your agency built them from scratch.
              </p>
            </div>
          </div>
          <button className="ra-btn"><Bot size={14} /> Configure branding</button>
        </div>
      </div>
    </>
  )
}
