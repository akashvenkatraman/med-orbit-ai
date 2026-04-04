import React, { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { authHeaders, getApiBase } from '../lib/api'
import GlassCard from '../components/ui/GlassCard'
import GlowBadge from '../components/ui/GlowBadge'

const API = getApiBase()

export default function PatientQueue() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [hovered, setHovered] = useState(null)

  useEffect(() => {
    let cancel = false
    const fetchQueue = async () => {
      try {
        const res = await fetch(`${API}/queue`, { headers: authHeaders() })
        const data = await res.json()
        const q = data.queue || []
        if (!cancel) {
          setRows(q)
          setLoading(false)
        }
      } catch (err) {
        console.error('Fetch queue failed:', err)
        if (!cancel) setLoading(false)
      }
    }
    fetchQueue()
    const t = setInterval(fetchQueue, 8000)
    return () => {
      cancel = true
      clearInterval(t)
    }
  }, [])

  const handleDismiss = async (qid) => {
    if (!window.confirm('Mark this screening as complete? It will be archived from the active station queue.')) return
    try {
      const res = await fetch(`${API}/queue/${qid}`, {
        method: 'DELETE',
        headers: authHeaders()
      })
      if (res.ok) {
        setRows(prev => prev.filter(r => r.id !== qid))
      }
    } catch (err) {
      console.error('Dismiss failed:', err)
    }
  }

  if (loading) {
    return (
      <div className="text-center p-20 animate-pulse text-[var(--color-primary)] font-display tracking-widest uppercase">
        Syncing queue…
      </div>
    )
  }

  return (
    <div className="space-y-10 pb-20">
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-[var(--glass-border)] pb-8 flex flex-wrap justify-between gap-4"
      >
        <div>
          <p className="text-[10px] font-display font-black text-[var(--color-primary)] uppercase tracking-[0.4em] mb-2">
            Camp operations
          </p>
          <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">
            Patient queue
          </h1>
          <p className="text-[var(--text-secondary)] mt-1 text-sm max-w-xl">
            Sorted by severity, risk, and confidence. Hover a card for quick actions.
          </p>
        </div>
        <NavLink to="/screening" className="btn-primary self-end text-[10px] py-3 px-6">
          Batch upload
        </NavLink>
      </motion.header>

      <div className="space-y-3">
        {rows.map((row, i) => {
          const reportId = row.report_id
          const status = row.status || 'normal'
          const rowKey = row.id ?? reportId ?? i
          const isHov = hovered === rowKey
          return (
            <motion.div
              key={rowKey}
              layout
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04, type: 'spring', stiffness: 280, damping: 28 }}
              onHoverStart={() => setHovered(rowKey)}
              onHoverEnd={() => setHovered(null)}
              whileHover={{ scale: 1.008, y: -3 }}
            >
              <GlassCard
                className={`p-6 flex flex-wrap items-center justify-between gap-4 ${
                  status === 'critical'
                    ? 'queue-card-critical'
                    : status === 'moderate'
                      ? 'queue-card-moderate'
                      : ''
                }`}
                hover
              >
                <div className="flex items-center gap-4">
                  <motion.div
                    className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[var(--color-primary)]/30 to-[var(--color-secondary)]/30 border border-[var(--glass-border)] flex items-center justify-center text-xl"
                    animate={{ rotate: isHov ? [0, -6, 6, 0] : 0 }}
                    transition={{ duration: 0.45 }}
                  >
                    👤
                  </motion.div>
                  <div>
                    <h4 className="font-display font-bold text-[var(--text-primary)] uppercase tracking-tight">
                      {row.patient_name || 'Unknown'}
                    </h4>
                    <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">
                      Sev {row.sort_severity ?? row.class_idx ?? '—'} · Risk{' '}
                      {((row.sort_risk ?? row.risk_score ?? 0) * 100).toFixed(0)}% ·{' '}
                      {row.severity_label || row.triage_decision || ''}
                    </p>
                    <motion.div
                      initial={false}
                      animate={{ height: isHov ? 'auto' : 0, opacity: isHov ? 1 : 0 }}
                      className="overflow-hidden"
                    >
                      <p className="text-[9px] text-[var(--text-secondary)] pt-2 font-mono">
                        Report #{reportId ?? '—'} · priority {row.priority_score?.toFixed?.(1) ?? '—'}
                      </p>
                    </motion.div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <GlowBadge
                    variant={status === 'critical' ? 'critical' : status === 'moderate' ? 'moderate' : 'normal'}
                    pulse={status === 'critical'}
                  >
                    {status}
                  </GlowBadge>
                  <div className="flex gap-2">
                    {reportId != null && (
                      <NavLink
                        to={`/patients/${reportId}`}
                        className="btn-secondary text-[10px] py-2 px-4 whitespace-nowrap"
                      >
                        Case detail
                      </NavLink>
                    )}
                    <button 
                      onClick={() => handleDismiss(row.id)}
                      className="btn-secondary text-[10px] py-2 px-4 whitespace-nowrap text-emerald-600 border-emerald-600/30 hover:bg-emerald-50"
                    >
                      ✓ COMPLETE
                    </button>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )
        })}

        {rows.length === 0 && (
          <GlassCard className="py-24 text-center opacity-70 border-dashed" hover={false}>
            <p className="text-[12px] uppercase tracking-widest font-black text-[var(--text-secondary)]">
              Queue is empty — run screening or batch upload.
            </p>
          </GlassCard>
        )}
      </div>
    </div>
  )
}
