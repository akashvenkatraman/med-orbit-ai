import { useEffect, useState, Suspense, lazy } from 'react'
import { motion } from 'framer-motion'
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import { getApiBase, authHeaders } from '../lib/api'
import { Skeleton } from '../components/ui/Skeleton'

const RetinaHero = lazy(() => import('../components/RetinaHero'))
const API = getApiBase()

const SEVERITY_COLORS = {
  'No DR': '#10b981',
  'Mild': '#3b82f6',
  'Moderate': '#f59e0b',
  'Severe': '#ef4444',
  'Proliferative DR': '#b91c1c'
}

export default function OverviewPage() {
  const { user, token } = useAuth()
  const [stats, setStats] = useState({ doctors: 0, patients: 0, reports: 0, critical: 0, today: 0, avg_confidence: 0 })
  const [history, setHistory] = useState([])
  const [distribution, setDistribution] = useState([])
  const [confidenceBins, setConfidenceBins] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const headers = authHeaders()
        const [sRes, hRes, dRes, cRes, lRes] = await Promise.all([
          fetch(`${API}/dashboard/stats`, { headers }).then(r => r.json()),
          fetch(`${API}/dashboard/analytics/history`, { headers }).then(r => r.json()),
          fetch(`${API}/dashboard/analytics/severity`, { headers }).then(r => r.json()),
          fetch(`${API}/dashboard/analytics/confidence`, { headers }).then(r => r.json()),
          fetch(`${API}/dashboard/logs?limit=8`, { headers }).then(r => r.json())
        ])

        setStats(sRes)
        setHistory(hRes.history || [])
        setDistribution(dRes.distribution || [])
        setConfidenceBins(cRes.distribution || [])
        setLogs(lRes.logs || [])
      } catch (err) {
        console.error("Dashboard fetch error:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [token])

  const StatPanel = ({ label, value, icon, color = "var(--color-primary)" }) => (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-5 rounded-2xl bg-[var(--surface-soft)]/40 border border-[var(--border)] flex items-center gap-5 group hover:bg-[var(--surface-soft)] transition-all"
    >
      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-inner border border-[var(--glass-border)]" style={{ backgroundColor: `${color}15`, color: color }}>
        {icon}
      </div>
      <div>
        <p className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">{label}</p>
        <h4 className="text-2xl font-display font-black text-[var(--text-primary)]">{value}</h4>
      </div>
    </motion.div>
  )

  if (loading) return <div className="p-12 text-center font-display uppercase tracking-widest animate-pulse">Initializing Retina Command Node...</div>

  return (
    <div className="p-6 lg:p-10 space-y-10 animate-materialize">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-[var(--border)] pb-8">
        <div>
           <h1 className="text-4xl font-display font-black text-[var(--text-primary)] uppercase tracking-tight italic">
             [USER_ID: {user?.full_name?.toUpperCase() || 'DOCTOR'}]
           </h1>
           <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.3em] mt-1 opacity-70">
             // SYSTEM STATUS: NORMAL_OPERATION // {new Date().toLocaleDateString()}
           </p>
        </div>
        <button className="px-5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] text-[10px] font-display font-black uppercase tracking-widest hover:border-[var(--color-primary)] transition-all flex items-center gap-2">
          🔄 SYNC_DATA
        </button>
      </header>

      {/* Retina Max - 3 Column Layout */}
      <div className="grid lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Column: Stats */}
        <div className="lg:col-span-3 space-y-4">
          <StatPanel label="Patients" value={stats.patients} icon="👥" />
          <StatPanel label="Total Reports" value={stats.reports} icon="📄" />
          <StatPanel label="Reports Today" value={stats.today} icon="📅" />
          <StatPanel label="High Priority" value={stats.critical} icon="🚨" color="#ef4444" />
          <StatPanel label="Avg Confidence" value={`${stats.avg_confidence}%`} icon="🎯" color="#0ea5e9" />
        </div>

        {/* Center Column: 3D Visualization */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center relative orbital-card overflow-hidden py-12 bg-gradient-to-b from-transparent to-[var(--surface-soft)]/20">
           <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(circle,var(--color-primary)_1px,transparent_1px)] bg-[size:24px_24px]" />
           <div className="w-full h-[400px] max-w-md">
             <Suspense fallback={<Skeleton className="w-full h-full rounded-full" />}>
               <RetinaHero severityHue={0.65} scale={1.2} />
             </Suspense>
           </div>
           <div className="mt-8 text-center space-y-1">
             <p className="text-[11px] font-display font-black text-[var(--color-primary)] uppercase tracking-[0.4em] animate-pulse">Diagnostic Scanning Active</p>
             <p className="text-[9px] text-[var(--text-secondary)] italic opacity-60">Real-time ocular flux monitoring enabled</p>
           </div>
        </div>

        {/* Right Column: Key Charts */}
        <div className="lg:col-span-3 flex flex-col gap-8">
           <div className="flex-1 orbital-card p-6 flex flex-col">
              <h5 className="text-[10px] font-display font-black text-[var(--text-primary)] uppercase tracking-widest mb-4 flex justify-between">
                SEVERITY_DISTRIBUTION <span className="text-[var(--text-secondary)] opacity-40">{stats.reports} REPORTS</span>
              </h5>
              <div className="flex-1">
                 <ResponsiveContainer width="100%" height={160}>
                   <BarChart data={distribution}>
                     <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                     <XAxis dataKey="severity_label" hide />
                     <YAxis hide />
                     <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--surface-base)', borderRadius: '12px', border: '1px solid var(--border)', fontSize: '10px' }}
                        cursor={{ fill: 'var(--surface-soft)' }}
                     />
                     <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                       {distribution.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[entry.severity_label] || 'var(--color-primary)'} />
                       ))}
                     </Bar>
                   </BarChart>
                 </ResponsiveContainer>
              </div>
           </div>

           <div className="flex-1 orbital-card p-6 flex flex-col">
              <h5 className="text-[10px] font-display font-black text-[var(--text-primary)] uppercase tracking-widest mb-4">
                CONFIDENCE_BINS (%)
              </h5>
              <div className="flex-1">
                 <ResponsiveContainer width="100%" height={160}>
                   <BarChart data={confidenceBins}>
                     <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                     <XAxis dataKey="bin" hide />
                     <YAxis hide />
                     <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--surface-base)', borderRadius: '12px', border: '1px solid var(--border)', fontSize: '10px' }}
                     />
                     <Bar dataKey="count" fill="var(--color-secondary)" radius={[4, 4, 0, 0]} />
                   </BarChart>
                 </ResponsiveContainer>
              </div>
           </div>
        </div>
      </div>

      {/* Bottom Area: Report Trend & System Logs */}
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 orbital-card p-8 space-y-6">
           <h5 className="text-[10px] font-display font-black text-[var(--text-primary)] uppercase tracking-widest flex justify-between items-center">
             REPORTS_TREND [14_DAYS]
             <span className="text-[var(--text-secondary)] opacity-40 tracking-normal">Y: COUNT</span>
           </h5>
           <div className="h-[200px]">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={history}>
                 <defs>
                   <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.2}/>
                     <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <XAxis dataKey="date" hide />
                 <YAxis hide />
                 <Tooltip contentStyle={{ backgroundColor: 'var(--surface-base)', borderRadius: '12px', border: '1px solid var(--border)', fontSize: '10px' }} />
                 <Area type="monotone" dataKey="count" stroke="var(--color-primary)" strokeWidth={3} fill="url(#trendGradient)" />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        <div className="lg:col-span-8 orbital-card p-0 overflow-hidden">
           <div className="px-8 py-6 border-b border-[var(--border)] bg-[var(--surface-soft)]/20 flex justify-between items-center">
             <h5 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.25em]">
               SYSTEM_LOGS // RECENT_REPORTS
             </h5>
             <span className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-widest opacity-50">Latest</span>
           </div>
           <div className="overflow-x-auto">
             <table className="w-full text-left">
               <thead>
                 <tr className="bg-[var(--surface-soft)]/10 text-[9px] uppercase tracking-widest font-black text-[var(--text-secondary)]">
                   <th className="px-8 py-4">Subject_ID</th>
                   <th className="px-4 py-4">Prediction_State</th>
                   <th className="px-4 py-4">Confidence</th>
                   <th className="px-4 py-4">Priority</th>
                   <th className="px-8 py-4 text-right">Timestamp</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-[var(--border)]">
                 {logs.map((log) => (
                   <tr key={log.id} className="hover:bg-[var(--surface-soft)]/30 transition-colors">
                     <td className="px-8 py-4 font-bold text-xs text-[var(--text-primary)]">{log.patient_name}</td>
                     <td className="px-4 py-4 text-xs font-medium text-[var(--text-secondary)]">{log.severity_label}</td>
                     <td className="px-4 py-4">
                       <span className="text-xs font-mono font-bold text-[var(--text-primary)]">{Math.round(log.confidence * 100)}%</span>
                     </td>
                     <td className="px-4 py-4">
                       <span className={`px-2 py-0.5 rounded border text-[8px] font-black uppercase ${
                         log.severity_label.includes('Severe') ? 'border-red-500/40 text-red-600 bg-red-50' : 
                         log.severity_label.includes('Mod') ? 'border-amber-500/40 text-amber-600 bg-amber-50' : 
                         'border-[var(--border)] text-[var(--text-secondary)]'
                       }`}>
                         LVL_{log.severity_label === 'Proliferative DR' ? 5 : log.severity_label === 'Severe' ? 4 : log.severity_label === 'Moderate' ? 2 : 1}
                       </span>
                     </td>
                     <td className="px-8 py-4 text-right text-[10px] font-medium text-[var(--text-secondary)] italic">
                       {new Date(log.created_at).toLocaleString()}
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>
      </div>
    </div>
  )
}
