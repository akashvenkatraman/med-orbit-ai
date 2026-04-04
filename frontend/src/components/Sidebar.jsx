import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useRole, ROLES } from '../context/RoleContext'
import { useAuth } from '../context/AuthContext'

const NAV_MAP = {
  [ROLES.PATIENT]: [
    { to: '/overview', label: 'Overview', icon: '📊' },
    { to: '/', label: 'Command Hub', icon: '🌌' },
    { to: '/history', label: 'History', icon: '📔' },
    { to: '/profile', label: 'My Profile', icon: '👤' },
  ],
  [ROLES.CLINIC]: [
    { to: '/overview', label: 'Analytics', icon: '📈' },
    { to: '/', label: 'Camp dashboard', icon: '🛰️' },
    { to: '/screening', label: 'Batch / upload', icon: '📤' },
    { to: '/queue', label: 'Patient queue', icon: '👥' },
    { to: '/profile', label: 'Clinic Staff', icon: '👩‍⚕️' },
  ],
  [ROLES.DOCTOR]: [
    { to: '/overview', label: 'Clinical Stats', icon: '📊' },
    { to: '/queue', label: 'Live queue', icon: '👥' },
    { to: '/screening', label: 'Screening', icon: '🧠' },
    { to: '/history', label: 'Timeline', icon: '📔' },
    { to: '/profile', label: 'Dr. Profile', icon: '🩺' },
    { to: '/settings', label: 'Security', icon: '🛡️' },
  ],
}

export default function Sidebar() {
  const { role, logout: clearRole } = useRole()
  const { logout: clearAuth } = useAuth()
  const navItems = NAV_MAP[role] || []

  const exitStation = () => {
    clearAuth()
    clearRole()
    localStorage.removeItem('retina_skip_auth')
  }

  return (
    <div className="fixed inset-y-0 left-0 w-72 z-50 border-r border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-xl shadow-[var(--glass-shadow)] hidden min-[900px]:flex min-[900px]:flex-col">
      <div className="flex flex-col h-full p-8">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4 mb-10"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center text-white text-xl shadow-[0_0_24px_rgba(59,130,246,0.35)]">
            ◉
          </div>
          <div>
            <h1 className="text-lg font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">
              Retina Command
            </h1>
            <p className="text-[9px] text-[var(--color-accent-teal)] uppercase tracking-[0.2em] font-black opacity-90">
              Rural DR triage
            </p>
          </div>
        </motion.div>

        <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--text-secondary)] font-black mb-4 ml-2 opacity-50">
            Flow
          </p>
          {navItems.map((item, i) => (
            <motion.div
              key={item.to}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, type: 'spring', stiffness: 300, damping: 28 }}
            >
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative flex items-center gap-4 px-4 py-3.5 rounded-xl text-[12px] font-semibold transition-colors duration-200 group overflow-hidden ${
                    isActive
                      ? 'text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active"
                        className="absolute inset-0 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] rounded-xl shadow-[0_0_28px_rgba(59,130,246,0.25)]"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10 text-lg group-hover:scale-110 transition-transform">
                      {item.icon}
                    </span>
                    <span className="relative z-10 tracking-wide uppercase font-display text-[11px]">{item.label}</span>
                  </>
                )}
              </NavLink>
            </motion.div>
          ))}
        </nav>

        <div className="pt-6 border-t border-[var(--border)] space-y-4">
          <div className="p-4 rounded-xl border border-[var(--glass-border)] bg-[var(--surface-soft)]/40">
            <p className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-2 opacity-60">
              Uplink
            </p>
            <div className="flex items-center gap-3">
              <motion.div
                className="w-2.5 h-2.5 rounded-full bg-[var(--success)]"
                animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="text-[11px] text-[var(--text-primary)] font-bold uppercase tracking-tight">Ready</span>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={exitStation}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-[11px] font-black text-[var(--danger)] uppercase tracking-[0.15em] border border-red-500/25 hover:bg-red-500/10 transition-colors"
          >
            Sign out
          </motion.button>
        </div>
      </div>
    </div>
  )
}
