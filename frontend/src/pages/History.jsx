import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useRole } from '../context/RoleContext'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function History() {
  const { role, user } = useRole()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`${API}/patients`)
      .then(r => r.json())
      .then(d => {
        // Simple filtering for prototype demo
        const filtered = role === 'Patient' 
          ? (d.patients || []).filter(p => p.patient_name === user.name)
          : (d.patients || []);
        setPatients(filtered)
      })
      .catch(() => setError('Failed to load clinical records. Is the station uplink active?'))
      .finally(() => setLoading(false))
  }, [role, user.name])

  const chartData = [...patients]
    .slice(0, 10)
    .reverse()
    .map((p, i) => ({
      name: p.patient_name?.slice(0, 8) || `P${i + 1}`,
      probability: Math.round(p.probability * 100),
      severity: p.severity,
    }))

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 font-body">
      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-[var(--glass-border)] pb-8"
      >
        <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Data Archives</p>
        <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">Medical Journal</h1>
        <p className="text-[var(--text-secondary)] mt-1 opacity-80 italic font-body">Historical diagnostic telemetry and risk vector trends.</p>
      </motion.header>

      {/* Trend Analytics */}
      {chartData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="orbital-card p-10 bg-[var(--surface-base)] shadow-lg"
        >
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] tracking-[0.3em] uppercase flex items-center gap-3">
              <span className="text-xl">📊</span> Risk Vector Analysis
            </h3>
            <span className="text-[9px] text-[var(--accent)] font-display font-black tracking-widest uppercase opacity-80">Temporal Synchronization Enabled</span>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(0,0,0,0.3)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} stroke="rgba(0,0,0,0.3)" fontSize={10} tickLine={false} axisLine={false} unit="%" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid var(--border)', borderRadius: '16px', fontSize: '10px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  itemStyle={{ color: 'var(--accent)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '20px', color: 'rgba(0,0,0,0.4)' }} />
                <Line
                  type="monotone"
                  dataKey="probability"
                   stroke="var(--accent)"
                   strokeWidth={4}
                   dot={{ r: 5, fill: 'var(--accent)', strokeWidth: 2, stroke: '#fff' }}
                   activeDot={{ r: 7, stroke: 'var(--accent)', strokeWidth: 4, fill: '#fff' }}
                   name="ANOMALY MAGNITUDE"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* Entry Feed */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="orbital-card p-0 overflow-hidden shadow-lg"
      >
        <div className="p-8 border-b border-[var(--border)]">
          <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] tracking-[0.3em] uppercase">Detailed Telemetry Log</h3>
        </div>
        
        {loading ? (
          <div className="py-40 text-center animate-pulse">
            <p className="text-[11px] font-display font-black text-[var(--accent)] tracking-[0.4em] uppercase">Syncing Archives...</p>
          </div>
        ) : error ? (
          <div className="p-10 text-center text-[var(--danger)] font-black text-[10px] uppercase tracking-widest">{error}</div>
        ) : patients.length === 0 ? (
          <div className="py-40 text-center opacity-40 italic">No historical data identified in current sector.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px] text-left">
              <thead>
                <tr className="text-[var(--text-secondary)] border-b border-[var(--border)] bg-[var(--surface-soft)] font-display text-[10px] font-black uppercase tracking-widest opacity-60">
                  <th className="p-6">ID</th>
                  <th className="p-6">Subject</th>
                  <th className="p-6">Severity</th>
                  <th className="p-6">Probability</th>
                  <th className="p-6">Status</th>
                  <th className="p-6 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {patients.map((p, i) => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ delay: i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="hover:bg-[var(--surface-soft)] transition-colors group relative"
                  >
                    <td className="p-6 text-[10px] font-black group-hover:text-[var(--accent)] transition-colors opacity-60">#{p.id?.toString().slice(-4).toUpperCase()}</td>
                    <td className="p-6 font-bold text-[var(--text-primary)]">{p.patient_name || 'Anonymous'}</td>
                    <td className="p-6">
                      <span className="px-3 py-1 rounded-full border border-[var(--border)] text-[9px] font-black uppercase tracking-tighter text-[var(--text-secondary)]">
                        {p.severity || 'No DR'}
                      </span>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-1 bg-[var(--surface-soft)] rounded-full overflow-hidden">
                          <div className="h-full bg-[var(--accent)]" style={{ width: `${p.probability * 100}%` }} />
                        </div>
                        <span className="text-[10px] font-bold">{Math.round(p.probability * 100)}%</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${p.triage === 'Refer to Specialist' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                        {p.triage === 'Refer to Specialist' ? 'Refer' : 'Stable'}
                      </span>
                    </td>
                    <td className="p-6 text-right text-[var(--text-secondary)] italic text-[11px] opacity-60">{new Date(p.created_at).toLocaleDateString()}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  )
}
