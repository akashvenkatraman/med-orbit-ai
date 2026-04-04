import { useState, useEffect, useRef, Suspense, lazy } from 'react'
import { motion } from 'framer-motion'
import { useLocation, useNavigate } from 'react-router-dom'
import { loginRequest, registerRequest } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { ROLES, useRole } from '../context/RoleContext'
import { Skeleton } from '../components/ui/Skeleton'

export default function LoginPage({ onGuest }) {
  const { login } = useAuth()
  const { setRole } = useRole()
  const location = useLocation()
  const navigate = useNavigate()
  const [tab, setTab] = useState(location.state?.tab || 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [regRole, setRegRole] = useState(ROLES.PATIENT)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const data = await loginRequest(email, password)
      if (!data.access_token) throw new Error(data.detail || 'Login failed')
      login(data.access_token, data.user)
      if (data.user?.role) setRole(data.user.role)
    } catch (ex) {
      setErr(ex.message || 'Check terminal status / Back-end offline')
    } finally {
      setBusy(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const data = await registerRequest(email, password, fullName, regRole)
      login(data.access_token, data.user)
      if (data.user?.role) setRole(data.user.role)
    } catch (ex) {
      setErr(ex.message || 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white text-slate-800 selection:bg-indigo-100 font-body">
      
      {/* Left Column: Form Section */}
      <div className="flex flex-col justify-center px-8 lg:px-24 py-12 relative overflow-hidden bg-white/50 backdrop-blur-sm">
        {/* Background Accent */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500" />
        
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-md w-full mx-auto space-y-10"
        >
          {/* Logo & Header */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                <span className="text-xl font-display font-black tracking-tighter">M</span>
              </div>
              <h2 className="text-2xl font-display font-black uppercase tracking-tight text-slate-900 italic">
                Retina<span className="text-indigo-600">Command</span>
              </h2>
            </div>
            
            <div className="space-y-2">
              <p className="text-[10px] font-display font-black text-indigo-500 uppercase tracking-[0.3em] opacity-80">
                Clinical Authentication Station
              </p>
              <h1 className="text-4xl font-display font-black text-slate-900 uppercase italic leading-none">
                {tab === 'login' ? 'Welcome Back' : 'Join Network'}
              </h1>
              <p className="text-sm text-slate-500 font-medium max-w-xs">
                Unlock clinical triage and AI-driven diagnostic insights.
              </p>
            </div>
          </div>

          {/* Form Tabs Switch */}
          <div className="inline-flex p-1 bg-slate-100 rounded-2xl border border-slate-200/60 shadow-sm w-full">
            {['login', 'register'].map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setErr(''); }}
                className={`flex-1 py-3 rounded-xl text-[10px] font-display font-black uppercase tracking-[0.2em] transition-all ${
                  tab === t 
                    ? 'bg-white text-indigo-600 shadow-md ring-1 ring-slate-200' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Core Authentication Form */}
          <form className="space-y-6" onSubmit={tab === 'login' ? handleLogin : handleRegister}>
            {tab === 'register' && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-display font-black text-slate-400 uppercase tracking-widest pl-1">Clinical Identity</label>
                <input 
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-sm text-slate-900"
                  placeholder="Full Name (e.g., Dr. Akash)"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            )}

            {tab === 'register' && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-display font-black text-slate-400 uppercase tracking-widest pl-1">Network Role</label>
                <select 
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-sm text-slate-900 appearance-none"
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value)}
                >
                  <option value={ROLES.DOCTOR}>Ophthalmologist / Doctor</option>
                  <option value={ROLES.CLINIC}>Clinical Intake Staff</option>
                  <option value={ROLES.PATIENT}>Patient Access</option>
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-display font-black text-slate-400 uppercase tracking-widest pl-1">Institutional Email</label>
              <input 
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-sm text-slate-900"
                placeholder="clinical@medical-hub.org"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-display font-black text-slate-400 uppercase tracking-widest pl-1">Access Protocol</label>
              <input 
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-sm text-slate-900"
                placeholder="••••••••••••"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {err && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-center gap-3 text-red-600 font-black text-[10px] font-display uppercase tracking-wider italic">
                <span className="text-lg">⚠️</span> {err}
              </motion.div>
            )}

            <motion.button
              disabled={busy}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              className="w-full py-5 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-500 text-white font-display font-black text-xs uppercase tracking-[0.25em] shadow-xl shadow-indigo-200 hover:shadow-indigo-300 transition-all disabled:opacity-50"
            >
              {busy ? 'Verifying Identity...' : tab === 'login' ? 'Clinical Sign In' : 'Initialize Clinical Account'}
            </motion.button>
          </form>

          {/* Secondary Actions */}
          <div className="pt-6 border-t border-slate-100 flex flex-col gap-4">
             <button 
                type="button" 
                onClick={() => { localStorage.setItem('retina_skip_auth', '1'); onGuest?.(); }}
                className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 font-display font-black text-[10px] uppercase tracking-widest hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50 transition-all"
             >
                Guest Access (Rural Camp Hub)
             </button>
             
             <p className="text-center text-[10px] text-slate-400 font-medium uppercase tracking-[0.15em] leading-relaxed">
                Secure Terminal · AES-256 Protected · Clinical Node Active
             </p>
          </div>
        </motion.div>
      </div>

      {/* Right Column: Visual Section */}
      <div className="hidden lg:flex items-center justify-center p-8 bg-slate-50 relative overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-indigo-50 via-white to-blue-50 opacity-60" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/5 blur-[120px] rounded-full" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-cyan-500/5 blur-[120px] rounded-full" />

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-2xl aspect-[4/5] rounded-[60px] bg-white border border-slate-200 shadow-2xl overflow-hidden group"
        >
          {/* Main Related Image */}
          <img 
            src="/clinical_ai_eye_scan_3d_1775289974321.png" 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s] ease-out" 
            alt="AI Clinical Diagnostics"
          />
          
          {/* Overlay Content */}
          <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/60 via-transparent to-transparent pointer-events-none" />
          
          <div className="absolute bottom-12 left-12 right-12 space-y-3">
             <div className="inline-block px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white font-display font-black text-[9px] uppercase tracking-[0.3em]">
                System Analytics Active
             </div>
             <h3 className="text-3xl font-display font-black text-white uppercase italic leading-none">
                Orbital<br />Triage Station
             </h3>
             <div className="h-0.5 w-12 bg-white/50" />
          </div>

          {/* Floating UI metric */}
          <div className="absolute top-12 right-12 p-6 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-white space-y-1">
             <p className="text-[10px] font-display font-black uppercase opacity-60 tracking-widest text-white/80">Inference Speed</p>
             <p className="text-3xl font-display font-black text-white italic">40ms</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
