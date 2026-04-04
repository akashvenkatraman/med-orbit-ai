import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getApiBase, authHeaders } from '../lib/api'

const API = getApiBase()

export default function NotificationsPage() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [replyId, setReplyId] = useState(null)
  const [replyText, setReplyText] = useState('')

  const fetchAlerts = () => {
    setLoading(true)
    fetch(`${API}/alerts`, { headers: authHeaders() })
      .then(r => r.json())
      .then(data => setAlerts(data.alerts || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchAlerts()
  }, [])

  const handleReply = async (id) => {
    if (!replyText) return
    try {
      await fetch(`${API}/alerts/${id}/reply`, {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ reply: replyText })
      })
      setReplyId(null)
      setReplyText('')
      fetchAlerts()
    } catch (err) {
      console.error("Reply failed:", err)
    }
  }

  const NotificationCard = ({ alert }) => (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`p-8 rounded-[32px] border transition-all space-y-4 group bg-white shadow-xl shadow-indigo-500/5 ${alert.acknowledged ? 'border-[var(--border)] opacity-60 grayscale' : 'border-[var(--color-primary)]/20 shadow-lg'}`}
    >
      <div className="flex justify-between items-start">
        <div className="flex items-start gap-4">
           <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-inner border border-[var(--border)] ${alert.severity === 'critical' ? 'bg-rose-50 text-rose-500' : 'bg-blue-50 text-blue-500'}`}>
              {alert.severity === 'critical' ? '🚨' : '📄'}
           </div>
           <div>
              <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-widest opacity-60">{alert.category || 'Clinical Alert'}</p>
              <h4 className="text-sm font-display font-black text-[var(--text-primary)] mt-1">{alert.title || 'Diagnostic Notification'}</h4>
           </div>
        </div>
        <div className="text-right">
           <p className="text-[9px] font-black text-[var(--text-secondary)] opacity-40 uppercase tracking-tighter italic">{new Date(alert.created_at).toLocaleString()}</p>
           {alert.acknowledged && <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mt-1">✓ Acknowledged</p>}
        </div>
      </div>

      <div className="pl-14 space-y-4">
         <p className="text-xs text-[var(--text-secondary)] leading-relaxed italic">{alert.message}</p>
         
         {alert.reply && (
           <div className="p-4 rounded-2xl bg-[var(--surface-soft)]/20 border border-[var(--border)] relative">
              <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 rounded-full" />
              <p className="text-[9px] font-display font-black text-emerald-600 uppercase tracking-widest mb-1">CLINIC_RESPONSE_RECORDED</p>
              <p className="text-[11px] text-[var(--text-primary)] italic font-medium">{alert.reply}</p>
           </div>
         )}

         {!alert.acknowledged && (
           <div className="space-y-4 pt-2">
              <AnimatePresence>
                {replyId === alert.id ? (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="space-y-2">
                    <textarea 
                      className="input-field min-h-[80px] py-4 text-xs italic"
                      placeholder="Add diagnostic clinician notes/reply..."
                      value={replyText} onChange={e => setReplyText(e.target.value)}
                    />
                    <div className="flex gap-4">
                      <button onClick={() => handleReply(alert.id)} className="btn-primary py-2 px-6 rounded-xl text-[10px] font-display font-black uppercase tracking-widest shadow-md">Confirm Reply</button>
                      <button onClick={() => setReplyId(null)} className="py-2 px-6 rounded-xl border border-[var(--border)] text-[10px] font-display font-black uppercase tracking-widest text-[var(--text-secondary)]">Cancel</button>
                    </div>
                  </motion.div>
                ) : (
                  <button onClick={() => setReplyId(alert.id)} className="text-[10px] font-display font-black text-[var(--color-primary)] hover:underline uppercase tracking-widest flex items-center gap-2">
                    💬 Add Clinical Reply
                  </button>
                )}
              </AnimatePresence>
           </div>
         )}
      </div>
    </motion.div>
  )

  if (loading) return <div className="p-20 text-center font-display uppercase tracking-widest animate-pulse">Synchronizing Clinical Alerts...</div>

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 space-y-10 animate-materialize">
       <header className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-display font-black text-[var(--text-primary)] uppercase tracking-tighter italic">Notifications</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1 opacity-70 italic tracking-wide">Event-based alerts linked to your patients and reports.</p>
          </div>
          <div className="flex gap-4">
             <button onClick={fetchAlerts} className="px-6 py-2.5 rounded-xl border border-[var(--border)] bg-white text-[10px] font-display font-black uppercase tracking-widest hover:border-[var(--color-primary)] transition-all flex items-center gap-2 shadow-sm">
                🔄 REFRESH
             </button>
             <button className="px-6 py-2.5 rounded-xl bg-[var(--surface-soft)] text-[10px] font-display font-black uppercase tracking-widest hover:bg-[var(--color-primary)] hover:text-white transition-all shadow-sm">
                ALL_READ
             </button>
          </div>
       </header>

       <div className="space-y-6">
          <div className="flex justify-between items-center px-4">
             <p className="text-[10px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">{alerts.filter(a=>!a.acknowledged).length} unread • {alerts.length} total</p>
             <button className="text-[10px] font-display font-black text-[var(--color-primary)] opacity-40 hover:opacity-100 uppercase tracking-widest">Notification settings</button>
          </div>
          <div className="space-y-6">
            {alerts.map(a => <NotificationCard key={a.id} alert={a} />)}
            {alerts.length === 0 && (
              <div className="py-32 text-center orbital-card opacity-30 italic text-[11px] font-display font-black uppercase tracking-widest">
                System Log Empty
              </div>
            )}
          </div>
       </div>
    </div>
  )
}
