import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { NavLink } from 'react-router-dom'
import { useRole, ROLES } from '../context/RoleContext'
import { useResult } from '../context/ResultContext'
import RetinaHero from '../components/RetinaHero'
import { useQueueWebSocket } from '../hooks/useQueueWebSocket'
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { authHeaders, getApiBase } from '../lib/api'
import GlassCard from '../components/ui/GlassCard'
import MedicalModeSwitch from '../components/ui/MedicalModeSwitch'
import GlowBadge from '../components/ui/GlowBadge'

const API = getApiBase()

export default function HubDashboard() {
  const { role, user } = useRole()
  const { mode, setMode } = useResult()
  const { queue, connected } = useQueueWebSocket()

  useEffect(() => {
    fetch(`${API}/mode-switch`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ mode }),
    }).catch(() => {})
  }, [mode])

  const chartData = queue.slice(0, 8).map((q, i) => ({
    name: (q.patient_name || `P${i}`).slice(0, 8),
    risk: Math.round((q.sort_risk ?? q.risk_score ?? 0) * 100) || 0,
    sev: q.sort_severity ?? q.class_idx ?? 0,
  }))

  const orbHue = mode === 'preventative' ? 0.12 : 0.52 + Math.min(0.15, (chartData[0]?.sev || 0) * 0.03)

  return (
    <div className="space-y-10 pb-24 animate-materialize">
      <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 border-b border-[var(--border)] pb-8">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Orbital command · {role}</p>
          <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">
            Welcome, {user?.name || 'Operator'}
          </h1>
          <p className="text-[var(--text-secondary)] mt-2 max-w-2xl text-sm">
            Live triage queue sorted by severity, risk, and confidence. Toggle preventative mode to boost Mild DR recall.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 max-w-xl">
          <div className="flex-1 min-w-[220px]">
            <p className="text-[9px] font-display uppercase tracking-widest text-[var(--text-secondary)] mb-2">
              Triage mode
            </p>
            <MedicalModeSwitch value={mode} onChange={setMode} />
          </div>
          <GlowBadge
            variant={connected ? 'normal' : 'moderate'}
            className="self-center shrink-0 font-mono !normal-case !text-[10px]"
          >
            WS {connected ? 'live' : 'polling'}
          </GlowBadge>
        </div>
      </header>

      <div className="grid xl:grid-cols-12 gap-8 items-start">
        {/* Left analytics */}
        <aside className="xl:col-span-3 space-y-6 order-2 xl:order-1">
          <GlassCard className="p-6" glow>
            <h3 className="text-[10px] font-display font-black uppercase tracking-[0.3em] text-[var(--text-secondary)] mb-4">
              Risk analytics
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.length ? chartData : [{ name: '—', risk: 0 }]}>
                  <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                  <Tooltip />
                  <Bar dataKey="risk" radius={[6, 6, 0, 0]}>
                    {(chartData.length ? chartData : [{ name: '—', risk: 0 }]).map((_, i) => (
                      <Cell key={i} fill={`hsl(${220 - i * 8}, 70%, ${50 + i * 2}%)`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[9px] text-[var(--text-secondary)] mt-3 italic">Mild recall ↑ in preventative mode (analytics comparison).</p>
          </GlassCard>
          <GlassCard className="p-6 space-y-3">
            <h3 className="text-[10px] font-display font-black uppercase tracking-[0.3em]">Quick links</h3>
            {role === ROLES.PATIENT && (
              <NavLink to="/screening" className="block btn-primary text-center text-[10px] py-3">
                Retinal screening
              </NavLink>
            )}
            {(role === ROLES.CLINIC || role === ROLES.DOCTOR) && (
              <NavLink to="/queue" className="block btn-primary text-center text-[10px] py-3">
                Full queue & batch
              </NavLink>
            )}
            <NavLink to="/history" className="block text-center text-[10px] py-2 text-[var(--accent)] font-bold uppercase tracking-widest">
              Timeline history →
            </NavLink>
          </GlassCard>
        </aside>

        {/* Center orb */}
        <section className="xl:col-span-6 order-1 xl:order-2">
          <motion.div layout className="relative">
            <RetinaHero severityHue={orbHue} />
            <GlassCard className="mt-6 p-8 text-center" hover>
              <p className="text-[10px] font-display uppercase tracking-[0.4em] text-[var(--text-secondary)] mb-2">
                Screening Support – Non-Diagnostic
              </p>
              <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                Severity scale 0–4 · Grad-CAM + lesion map on every inference · Alerts fire for Severe / Proliferative.
              </p>
            </GlassCard>
          </motion.div>
        </section>

        {/* Right queue */}
        <aside className="xl:col-span-3 space-y-4 order-3">
          <h3 className="text-[10px] font-display font-black uppercase tracking-[0.3em] text-[var(--accent)] px-1">
            Live queue
          </h3>
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {queue.map((item) => (
                <motion.div
                  key={item.id ?? item.report_id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  whileHover={{ scale: 1.02, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
                  className={`rounded-2xl border p-4 flex justify-between items-center ${
                    item.status === 'critical'
                      ? 'queue-card-critical'
                      : item.status === 'moderate'
                        ? 'queue-card-moderate'
                        : 'queue-card-normal'
                  }`}
                >
                  <div>
                    {(item.report_id || item.id) && (role === ROLES.DOCTOR || role === ROLES.CLINIC) && (
                      <NavLink
                        to={`/patients/${item.report_id ?? item.id}`}
                        className="text-[8px] font-black text-cyan-600 uppercase tracking-widest block mb-1 hover:underline"
                      >
                        Open case →
                      </NavLink>
                    )}
                    <p className="text-[11px] font-display font-bold text-[var(--text-primary)] uppercase tracking-tight">
                      {item.patient_name || 'Unknown'}
                    </p>
                    <p className="text-[9px] text-[var(--text-secondary)] font-mono mt-1">
                      Sev {item.sort_severity ?? item.class_idx ?? '—'} · Risk{' '}
                      {((item.sort_risk ?? item.risk_score ?? 0) * 100).toFixed(0)}%
                    </p>
                  </div>
                  <GlowBadge
                    variant={item.status === 'critical' ? 'critical' : item.status === 'moderate' ? 'moderate' : 'normal'}
                    pulse={item.status === 'critical'}
                  >
                    {item.status || 'pending'}
                  </GlowBadge>
                </motion.div>
              ))}
            </AnimatePresence>
            {!queue.length && (
              <div className="orbital-card border-dashed py-16 text-center text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">
                Queue empty — run a screening
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Bottom timeline strip */}
      <GlassCard className="p-6 border-dashed border-[var(--glass-border)]" hover={false}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[10px] font-display font-black uppercase tracking-[0.25em] text-[var(--text-secondary)]">
            Session timeline
          </p>
          <p className="text-[11px] text-[var(--text-primary)] font-mono">
            {new Date().toLocaleString()} · Mode {mode} · {queue.length} queued
          </p>
        </div>
        <div className="mt-4 h-1.5 rounded-full bg-[var(--surface-soft)] overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-cyan-500 to-violet-500"
            initial={{ width: '12%' }}
            animate={{ width: `${Math.min(100, 12 + queue.length * 7)}%` }}
            transition={{ type: 'spring', stiffness: 120 }}
          />
        </div>
      </GlassCard>
    </div>
  )
}
