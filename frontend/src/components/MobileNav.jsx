import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useRole, ROLES } from '../context/RoleContext'

const NAV_MAP = {
  [ROLES.PATIENT]: [
    { to: '/', label: 'Hub', icon: '🌌' },
    { to: '/screening', label: 'Screen', icon: '👁️' },
    { to: '/appointments', label: 'Book', icon: '📅' },
    { to: '/history', label: 'Log', icon: '📔' },
  ],
  [ROLES.CLINIC]: [
    { to: '/', label: 'Hub', icon: '🛰️' },
    { to: '/screening', label: 'Batch', icon: '📤' },
    { to: '/queue', label: 'Queue', icon: '👥' },
    { to: '/history', label: 'Log', icon: '📔' },
  ],
  [ROLES.DOCTOR]: [
    { to: '/', label: 'Hub', icon: '📋' },
    { to: '/queue', label: 'Queue', icon: '👥' },
    { to: '/screening', label: 'Screen', icon: '🧠' },
    { to: '/history', label: 'Log', icon: '📔' },
  ],
}

export default function MobileNav() {
  const { role } = useRole()
  const items = NAV_MAP[role] || []

  return (
    <nav className="min-[900px]:hidden fixed bottom-0 inset-x-0 z-50 border-t border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-xl px-2 py-2 safe-area-pb">
      <div className="flex justify-around items-center max-w-lg mx-auto">
        {items.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-tight ${
                isActive ? 'text-[var(--color-primary)]' : 'text-[var(--text-secondary)]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <motion.span
                  className="text-lg"
                  animate={{ scale: isActive ? 1.15 : 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  {icon}
                </motion.span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
