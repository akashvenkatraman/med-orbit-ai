import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getApiBase, authHeaders } from '../lib/api'

const API = getApiBase()

const SEVERITY_COLORS = {
  'No DR': 'text-emerald-600 bg-emerald-50 border-emerald-200',
  'Mild': 'text-blue-600 bg-blue-50 border-blue-200',
  'Moderate': 'text-amber-600 bg-amber-50 border-amber-200',
  'Severe': 'text-rose-600 bg-rose-50 border-rose-200',
  'Proliferative DR': 'text-red-700 bg-red-50 border-red-200'
}

export default function TriagePage() {
  const [buckets, setBuckets] = useState({ critical: [], high_risk: [], moderate: [], stable: [] })
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    fetch(`${API}/triage`, { headers: authHeaders() })
      .then(r => r.json())
      .then(data => {
        setBuckets(data.buckets || { critical: [], high_risk: [], moderate: [], stable: [] })
      })
      .finally(() => setLoading(false))
  }, [])

  const TriageCard = ({ report }) => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-[24px] bg-white border border-[var(--border)] shadow-sm hover:shadow-md transition-all space-y-4 group"
    >
      <div className="flex justify-between items-start">
        <div>
          <h4 className="text-sm font-display font-black text-[var(--text-primary)]">{report.patient_name}</h4>
          <p className="text-[10px] text-[var(--text-secondary)] opacity-50 font-mono">ID: #RET-{report.id.toString().padStart(4, '0')}</p>
        </div>
        <div className={`px-2 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-widest ${SEVERITY_COLORS[report.severity_label]}`}>
          {report.severity_label}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[var(--surface-soft)]/30 border border-[var(--border)] group-hover:border-[var(--color-primary)]/20 transition-colors">
        <p className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-widest mb-1 opacity-50">AI_INSIGHT</p>
        <p className="text-[11px] text-[var(--text-primary)] leading-relaxed italic">
          Detected {report.severity_label} with {Math.round(report.confidence * 100)}% confidence. Triage: {report.triage_decision}.
        </p>
      </div>

      <div className="flex justify-between items-center pt-2 border-t border-dashed border-[var(--border)]">
         <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">! Tier {report.class_idx >= 3 ? 1 : 2}</span>
         <span className="text-[9px] font-medium text-[var(--text-secondary)] italic">{new Date(report.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ago</span>
      </div>
    </motion.div>
  )

  const TriageColumn = ({ title, items, badge, color }) => (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between px-2">
        <span className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.25em] flex items-center gap-2">
           <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
           {title}
        </span>
        <span className="text-[10px] font-display font-black text-[var(--text-secondary)] opacity-40">{items.length.toString().padStart(2, '0')}</span>
      </div>
      <div className="space-y-4">
        {items.map(r => <TriageCard key={r.id} report={r} />)}
        {items.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed border-[var(--border)] rounded-[32px] opacity-20 italic text-[10px]">
            No Subjects in Queue
          </div>
        )}
      </div>
    </div>
  )

  if (loading) return <div className="p-20 text-center font-display uppercase tracking-widest animate-pulse">Syncing Triage Uplink...</div>

  return (
    <div className="p-6 lg:p-10 space-y-10 animate-materialize">
       <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <h1 className="text-4xl font-display font-black text-[var(--text-primary)] uppercase tracking-tighter italic">Triage Queue</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1 opacity-70 italic">Real-time patient prioritization based on AI-detected retinal pathologies.</p>
          </div>
          <div className="flex bg-[var(--surface-soft)] p-1 rounded-2xl border border-[var(--border)]">
             {['1D', '7D', '30D', 'ALL', 'CUSTOM'].map(f => (
               <button 
                 key={f} onClick={() => setFilter(f)}
                 className={`px-4 py-2 rounded-xl text-[9px] font-display font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white text-[var(--color-primary)] shadow-md' : 'text-[var(--text-secondary)] opacity-40 hover:opacity-100'}`}
               >
                 {f}
               </button>
             ))}
          </div>
       </header>

       <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
          <TriageColumn title="Critical" items={buckets.critical} color="#ef4444" />
          <TriageColumn title="High Risk" items={buckets.high_risk} color="#f59e0b" />
          <TriageColumn title="Moderate" items={buckets.moderate} color="#3b82f6" />
          <TriageColumn title="Stable" items={buckets.stable} color="#10b981" />
       </div>
    </div>
  )
}
