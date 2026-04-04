import { useState, useEffect, useRef, Suspense, lazy } from 'react'
import { motion } from 'framer-motion'
import FloatingParticles from '../components/FloatingParticles'
import { loginRequest, registerRequest } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../context/RoleContext'
import ThemeToggle from '../components/ui/ThemeToggle'
import MedicalModeSwitch from '../components/ui/MedicalModeSwitch'
import { Skeleton } from '../components/ui/Skeleton'

const RetinaHero = lazy(() => import('../components/RetinaHero'))

export default function LoginPage({ onGuest }) {
  const { login } = useAuth()
  const [tab, setTab] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState(ROLES.PATIENT)
  const [mode, setMode] = useState('standard')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const welcomeRef = useRef(null)

  useEffect(() => {
    localStorage.setItem('triage_mode_pref', mode)
  }, [mode])

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return
    const u = new SpeechSynthesisUtterance(
      'Welcome to Retina screening station. Select your role and sign in, or continue as guest for rural camp mode.'
    )
    u.lang = 'en-IN'
    u.rate = 0.92
    const id = setTimeout(() => {
      try {
        window.speechSynthesis.speak(u)
      } catch {
        /* ignore */
      }
    }, 600)
    return () => {
      clearTimeout(id)
      window.speechSynthesis.cancel()
    }
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const data = await loginRequest(email, password)
      if (!data.access_token) throw new Error(data.detail || 'Login failed')
      login(data.access_token, data.user)
    } catch (ex) {
      setErr(ex.message || 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const data = await registerRequest(email, password, fullName, role)
      login(data.access_token, data.user)
    } catch (ex) {
      setErr(ex.message || 'Register failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col lg:flex-row overflow-hidden">
      <FloatingParticles />
      <div className="absolute top-4 right-4 z-30 flex items-center gap-3">
        <motion.div
          className="flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3 py-2 backdrop-blur-md"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="relative flex h-8 w-8 items-center justify-center">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--color-primary)] opacity-25 animate-ping" />
            <span className="text-sm" aria-hidden>
              🎙️
            </span>
          </span>
          <span className="text-[9px] font-display font-black uppercase tracking-widest text-[var(--text-secondary)] hidden sm:inline">
            Voice brief
          </span>
        </motion.div>
        <ThemeToggle />
      </div>

      <div className="relative z-10 lg:w-3/5 p-6 lg:p-12 flex flex-col justify-center">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6"
        >
          <p className="text-[10px] font-display font-black text-[var(--color-primary)] uppercase tracking-[0.45em] mb-3">
            First-line DR triage · India rural deployment
          </p>
          <h1 className="text-4xl lg:text-5xl font-display font-black text-[var(--text-primary)] uppercase italic tracking-tight">
            Retina<span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent-teal)]">Command</span>
          </h1>
          <p className="mt-3 text-[var(--text-secondary)] max-w-xl text-sm leading-relaxed">
            AI-assisted queue filtering with Grad-CAM explainability.{' '}
            <span className="font-semibold text-[var(--color-accent-teal)]">Screening Support – Non-Diagnostic.</span>
          </p>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.45 }}
          className="max-w-2xl"
        >
          <Suspense
            fallback={<Skeleton className="h-[min(52vh,420px)] w-full rounded-3xl" />}
          >
            <RetinaHero severityHue={mode === 'preventative' ? 0.08 : 0.52} />
          </Suspense>
        </motion.div>

        <div className="mt-8 max-w-md">
          <p className="text-[9px] font-display uppercase tracking-widest text-[var(--text-secondary)] mb-3">
            Triage preset
          </p>
          <MedicalModeSwitch value={mode} onChange={setMode} />
        </div>
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center p-6 lg:p-10 border-t lg:border-t-0 lg:border-l border-[var(--glass-border)]">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15, duration: 0.45 }}
          className="w-full max-w-md rounded-3xl border border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-xl shadow-[var(--glass-shadow-hover)] p-8 space-y-8"
        >
          <div className="flex rounded-2xl border border-[var(--glass-border)] p-1 bg-[var(--surface-soft)]/50">
            {['login', 'register'].map((t) => (
              <motion.button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                whileTap={{ scale: 0.98 }}
                className={`flex-1 py-3 rounded-xl text-[10px] font-display font-black uppercase tracking-[0.2em] transition-all ${
                  tab === t
                    ? 'bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] text-white shadow-lg'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {t}
              </motion.button>
            ))}
          </div>

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="text-[9px] font-display uppercase tracking-widest text-[var(--text-secondary)]">
                  Email
                </label>
                <input
                  className="input-field mt-1"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-[9px] font-display uppercase tracking-widest text-[var(--text-secondary)]">
                  Password
                </label>
                <input
                  className="input-field mt-1"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {err && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-xs">
                  {err}
                </motion.p>
              )}
              <motion.button
                type="submit"
                disabled={busy}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full justify-center disabled:opacity-50"
              >
                {busy ? 'Signing in…' : 'Authenticate JWT'}
              </motion.button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-5">
              <div>
                <label className="text-[9px] font-display uppercase tracking-widest text-[var(--text-secondary)]">
                  Full name
                </label>
                <input
                  className="input-field mt-1"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-[9px] font-display uppercase tracking-widest text-[var(--text-secondary)]">
                  Role
                </label>
                <select className="input-field mt-1" value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value={ROLES.PATIENT}>Patient</option>
                  <option value={ROLES.CLINIC}>Clinic</option>
                  <option value={ROLES.DOCTOR}>Doctor</option>
                </select>
              </div>
              <div>
                <label className="text-[9px] font-display uppercase tracking-widest text-[var(--text-secondary)]">
                  Email
                </label>
                <input
                  className="input-field mt-1"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-[9px] font-display uppercase tracking-widest text-[var(--text-secondary)]">
                  Password
                </label>
                <input
                  className="input-field mt-1"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {err && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-xs">
                  {err}
                </motion.p>
              )}
              <motion.button
                type="submit"
                disabled={busy}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full justify-center disabled:opacity-50"
              >
                {busy ? 'Creating…' : 'Register & obtain JWT'}
              </motion.button>
            </form>
          )}

          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => {
              localStorage.setItem('retina_skip_auth', '1')
              localStorage.setItem('triage_mode_pref', mode)
              onGuest?.()
            }}
            className="w-full py-4 rounded-2xl border border-dashed border-[var(--glass-border)] text-[10px] font-display font-black uppercase tracking-[0.25em] text-[var(--text-secondary)] hover:border-[var(--color-primary)]/50 hover:text-[var(--color-primary)] transition-colors bg-[var(--surface-soft)]/30"
          >
            Guest eye-camp access (offline-safe cache)
          </motion.button>

          <p
            ref={welcomeRef}
            className="text-[9px] text-center text-[var(--text-secondary)] opacity-60 leading-relaxed"
          >
            JWT stored in localStorage · Use HTTPS in production · fetch API only (no Axios)
          </p>
        </motion.div>
      </div>
    </div>
  )
}
