import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getApiBase, authHeaders } from '../lib/api'

const API = getApiBase()

export default function AssistantPage() {
  const [patients, setPatients] = useState([])
  const [selectedPatient, setSelectedPatient] = useState('')
  const [task, setTask] = useState('referral')
  const [query, setQuery] = useState('')
  const [resp, setResp] = useState('')
  const [busy, setBusy] = useState(false)
  const [timeframe, setTimeframe] = useState('TODAY')

  useEffect(() => {
    fetch(`${API}/patients`, { headers: authHeaders() })
      .then(r => r.json())
      .then(data => setPatients(data.patients || []))
  }, [])

  const runTask = async () => {
    if (!selectedPatient) return
    setBusy(true)
    setResp('')
    try {
      const res = await fetch(`${API}/assistant/task`, {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ task, patient: selectedPatient, query })
      })
      const data = await res.json()
      setResp(data.response)
    } catch (err) {
      setResp("Error: Could not reach the clinical assistant core.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 space-y-10 animate-materialize">
       <header>
          <h1 className="text-4xl font-display font-black text-[var(--text-primary)] uppercase tracking-tighter italic">Doctor Assistant</h1>
          <p className="text-[var(--text-secondary)] text-sm mt-1 opacity-70 italic tracking-wide">Ask patient-specific questions, summarize today's reports, or get general DR guidance.</p>
       </header>

       <div className="orbital-card p-10 space-y-10 bg-white shadow-xl shadow-indigo-500/5">
          <div className="flex flex-wrap gap-4 pt-2">
             {['Triage Queue (7d)', 'Draft Referral Letter', 'Draft Follow-up Plan', 'Clear'].map(t => (
               <button 
                 key={t} onClick={() => { if(t==='Clear') {setResp(''); setQuery('');} else setTask(t.toLowerCase()); }}
                 className="px-5 py-2.5 rounded-xl border border-[var(--border)] bg-white text-[10px] font-display font-black uppercase tracking-widest hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-all shadow-sm"
               >
                 {t}
               </button>
             ))}
          </div>

          <div className="grid md:grid-cols-2 gap-8">
             <div className="space-y-2">
                <label className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] opacity-60">Context</label>
                <select className="input-field" value={task} onChange={e => setTask(e.target.value)}>
                   <option value="referral">Patient Referral</option>
                   <option value="followup">Follow-up Plan</option>
                   <option value="summary">Report Summary</option>
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] opacity-60">Task</label>
                <select className="input-field">
                   <option>Answer Query</option>
                   <option>Generate Doc</option>
                   <option>Identify Trends</option>
                </select>
             </div>
          </div>

          <div className="space-y-2">
             <label className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] opacity-60">Patient Subject</label>
             <select className="input-field" value={selectedPatient} onChange={e => setSelectedPatient(e.target.value)}>
                <option value="">Select subject</option>
                {patients.map(p => <option key={p.id} value={p.display_name}>{p.display_name} (#RET-{p.id})</option>)}
             </select>
          </div>

          <div className="space-y-4">
             <div className="flex justify-between items-center px-1">
                <label className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] opacity-60">Analysis Timeframe</label>
                <div className="flex gap-4">
                   {['TODAY', '7D', '30D', 'ALL'].map(tf => (
                      <button key={tf} onClick={() => setTimeframe(tf)} className={`text-[9px] font-black tracking-widest ${timeframe === tf ? 'text-[var(--color-primary)]' : 'text-[var(--text-secondary)] opacity-40'}`}>{tf}</button>
                   ))}
                </div>
             </div>
             <div className="relative group">
                <textarea 
                  className="input-field min-h-[160px] py-6 resize-none"
                  placeholder="Explain current stage and risk; is the patient worsening compared to last visit?"
                  value={query} onChange={e => setQuery(e.target.value)}
                />
                <div className="absolute top-4 right-6 opacity-20 group-focus-within:opacity-100 transition-opacity">
                   <span className="text-[10px] font-black text-[var(--color-primary)] uppercase tracking-widest">PROMPT_ENGINE_LOADED</span>
                </div>
             </div>
          </div>

          <div className="pt-4 flex items-center gap-6">
             <button 
               onClick={runTask} disabled={busy || !selectedPatient}
               className="btn-primary flex-1 py-4 px-10 rounded-2xl font-display font-black text-[11px] uppercase tracking-[0.3em] italic shadow-xl shadow-indigo-500/20 disabled:grayscale"
             >
               {busy ? 'SYNTHESIZING_RESPONSE...' : 'ASK_CLINICAL_ASSISTANT 🚀'}
             </button>
             <button className="p-4 rounded-2xl border border-[var(--border)] bg-white hover:border-[var(--color-primary)] transition-all">
                🎙️
             </button>
          </div>

          <AnimatePresence>
             {resp && (
               <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-10 p-8 rounded-[32px] bg-[var(--surface-soft)]/20 border border-[var(--border)] relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-[var(--color-primary)]" />
                  <p className="text-[9px] font-display font-black text-[var(--color-primary)] uppercase tracking-widest mb-4">AI_RESPONSE_SYNTHESIS</p>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed italic pr-10">{resp}</p>
                  <button className="absolute top-8 right-8 text-[11px] opacity-20 hover:opacity-100 transition-opacity">📋</button>
               </motion.div>
             )}
          </AnimatePresence>
       </div>
    </div>
  )
}
