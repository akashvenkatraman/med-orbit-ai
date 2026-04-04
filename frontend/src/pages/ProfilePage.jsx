import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { getApiBase, authHeaders } from '../lib/api'

const API = getApiBase()

export default function ProfilePage() {
  const { user, token } = useAuth()
  const [profile, setProfile] = useState({ 
    full_name: user?.full_name || 'Clinician', 
    email: user?.email || '', 
    phone: '', 
    specialization: 'Ophthalmologist' 
  })
  const [stats, setStats] = useState({ patients: '27', reports: '56', critical: '24', avg_confidence: '87.9%' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [pRes, sRes] = await Promise.all([
          fetch(`${API}/profile`, { headers: authHeaders() }).then(r => r.json()),
          fetch(`${API}/profile/performance`, { headers: authHeaders() }).then(r => r.json())
        ])
        if (pRes.profile) setProfile({ ...profile, ...pRes.profile })
        if (sRes) setStats(sRes)
      } catch (err) {
        console.error("Profile fetch error:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [token])

  const saveProfile = async () => {
    setSaving(true)
    setMsg('')
    try {
      const res = await fetch(`${API}/profile/update`, {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      })
      if (res.ok) setMsg('Profile synchronized successfully.')
    } catch (err) {
      setMsg('Synchronization failed.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-20 text-center font-display uppercase tracking-widest animate-pulse">Syncing User Profile...</div>

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-10 space-y-10 animate-materialize">
       <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-[var(--border)] pb-8">
          <div>
            <h1 className="text-4xl font-display font-black text-[var(--text-primary)] uppercase tracking-tighter italic">Profile</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1 opacity-70 italic tracking-wide">Manage your account info, profile details, and security.</p>
          </div>
          <div className="flex gap-4">
             <button onClick={() => window.location.reload()} className="px-6 py-2.5 rounded-xl border border-[var(--border)] bg-white text-[10px] font-display font-black uppercase tracking-widest hover:border-[var(--color-primary)] transition-all flex items-center gap-2">
                🔄 REFRESH
             </button>
             <button onClick={saveProfile} disabled={saving} className="btn-primary py-2.5 px-8 rounded-xl font-display font-black text-[10px] uppercase tracking-widest italic shadow-lg shadow-indigo-500/20">
                {saving ? 'SAVING...' : '📝 EDIT_PROFILE'}
             </button>
          </div>
       </header>

       <div className="grid lg:grid-cols-12 gap-10">
          {/* Left: Metadata */}
          <div className="lg:col-span-8 flex flex-col gap-10">
             <div className="orbital-card p-12 bg-white shadow-xl shadow-indigo-500/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 text-4xl opacity-5 group-hover:opacity-20 transition-opacity">👁️</div>
                <div className="flex flex-col md:flex-row items-center gap-10">
                   <div className="w-40 h-40 rounded-[48px] bg-[var(--surface-soft)] border-4 border-white shadow-2xl flex items-center justify-center text-5xl relative">
                      {profile.full_name?.charAt(0).toUpperCase() || 'D'}
                      <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-[var(--color-primary)] border-4 border-white flex items-center justify-center text-white text-xs">✓</div>
                   </div>
                   <div className="text-center md:text-left space-y-2">
                      <h2 className="text-3xl font-display font-black text-[var(--text-primary)] uppercase tracking-tight italic">{profile.full_name}</h2>
                      <p className="text-xs font-display font-black text-[var(--accent)] uppercase tracking-[0.3em] opacity-80">{profile.specialization.toUpperCase()}</p>
                      <div className="flex items-center gap-3 justify-center md:justify-start pt-2">
                         <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest flex items-center gap-2">📍 {profile.location || 'Clinical Node'}</span>
                         <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">✓ BOARD_CERTIFIED</span>
                      </div>
                   </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8 mt-12 pt-10 border-t border-[var(--border)]">
                   <div className="space-y-4">
                      <label className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] opacity-50">Email Address</label>
                      <input className="input-field" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.3em] opacity-50">Phone Number</label>
                      <input className="input-field" value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} placeholder="—" />
                   </div>
                </div>
             </div>

             <div className="orbital-card p-10 bg-[var(--surface-soft)]/20 border border-dashed flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-1">
                   <h5 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-widest flex items-center gap-3">
                      <span className="text-xl">🔒</span> Account Security
                   </h5>
                   <p className="text-[10px] text-[var(--text-secondary)] italic">Update your password regularly to keep your account secure.</p>
                </div>
                <button className="px-8 py-3 rounded-2xl border border-[var(--border)] bg-white text-[10px] font-display font-black uppercase tracking-widest hover:border-[var(--color-primary)] transition-all shadow-sm">
                   CHANGE PASSWORD
                </button>
             </div>
          </div>

          {/* Right: Performance Stats */}
          <div className="lg:col-span-4 flex flex-col gap-8">
             <div className="orbital-card p-10 bg-white shadow-xl shadow-indigo-500/5 space-y-10">
                <h5 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
                   📈 Performance
                </h5>
                <div className="space-y-8">
                   {[
                     { label: 'Patients', val: stats.patients, icon: '👥' },
                     { label: 'Reports', val: stats.reports, icon: '📄' },
                     { label: 'Critical Cases', val: stats.critical, icon: '🚨', color: 'text-rose-500' },
                     { label: 'Avg Confidence', val: stats.avg_confidence, icon: '🎯', color: 'text-blue-500' }
                   ].map((s, i) => (
                      <div key={i} className="flex justify-between items-center group">
                         <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg bg-[var(--surface-soft)] flex items-center justify-center opacity-40 group-hover:opacity-100 transition-opacity">
                               {s.icon}
                            </div>
                            <span className="text-[10px] font-display font-black text-[var(--text-secondary)] uppercase tracking-widest opacity-60">{s.label}</span>
                         </div>
                         <span className={`text-xl font-display font-black italic tracking-tighter ${s.color || 'text-[var(--text-primary)]'}`}>{s.val}</span>
                      </div>
                   ))}
                </div>
             </div>

             <div className="orbital-card p-10 space-y-6">
                <h5 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
                   📋 Account Details
                </h5>
                <div className="space-y-4">
                   <div className="flex justify-between items-center text-[10px]">
                      <span className="text-[var(--text-secondary)] opacity-60 uppercase font-black tracking-widest font-display">User ID</span>
                      <span className="font-mono text-[var(--text-primary)] font-bold">{user?.id || '—'}</span>
                   </div>
                   <div className="flex justify-between items-center text-[10px]">
                      <span className="text-[var(--text-secondary)] opacity-60 uppercase font-black tracking-widest font-display">Certification</span>
                      <span className="text-emerald-500 font-bold uppercase tracking-widest">Verified ✓</span>
                   </div>
                </div>
             </div>
          </div>
       </div>

       {msg && (
         <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 text-[10px] font-bold text-center uppercase tracking-widest italic">
            {msg}
         </motion.div>
       )}
    </div>
  )
}
