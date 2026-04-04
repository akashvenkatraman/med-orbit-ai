import { useState } from 'react'
import { useRole, ROLE_CONFIGS } from '../context/RoleContext'
import { motion } from 'framer-motion'
import ThemeToggle from './ui/ThemeToggle'

export default function Navbar() {
  const { role, user } = useRole()
  const config = ROLE_CONFIGS[role]
  const [bellRing, setBellRing] = useState(false)

  return (
    <nav className="fixed top-0 right-0 left-0 min-[900px]:left-72 z-40 px-4 sm:px-6">
      <motion.div
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mt-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-xl shadow-[var(--glass-shadow)] px-4 sm:px-8 py-4 flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex flex-col min-w-0">
            <p className="text-[10px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] opacity-70 truncate">
              Station protocol
            </p>
            <div className="flex items-center gap-2 min-w-0">
              <motion.span
                className="text-xl shrink-0"
                animate={{ rotate: [0, -6, 6, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 4 }}
              >
                {config?.icon}
              </motion.span>
              <p className="text-sm font-display font-bold text-[var(--text-primary)] uppercase tracking-wider truncate">
                {config?.tagline}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <ThemeToggle />

          <motion.button
            type="button"
            aria-label="Notifications"
            className="relative p-2.5 rounded-xl border border-[var(--glass-border)] bg-[var(--surface-soft)]/50 text-[var(--text-primary)] hover:border-[var(--color-primary)]/40 transition-colors"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setBellRing(true)}
            onAnimationComplete={() => setBellRing(false)}
          >
            <motion.span
              animate={bellRing ? { rotate: [0, -15, 15, -10, 10, 0] } : {}}
              transition={{ duration: 0.5 }}
              className="text-lg block"
            >
              🔔
            </motion.span>
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--color-accent-teal)] shadow-[0_0_8px_var(--color-accent-teal)]" />
          </motion.button>

          <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-[var(--border)]">
            <div className="text-right min-w-0">
              <p className="text-[9px] font-display font-black text-[var(--accent)] uppercase tracking-widest truncate">
                {config?.name} access
              </p>
              <p className="text-[12px] font-bold text-[var(--text-primary)] tracking-tight truncate max-w-[140px]">
                {user?.name}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-secondary)] flex items-center justify-center border border-[var(--glass-border)] text-lg shadow-lg shrink-0">
              👨‍⚕️
            </div>
          </div>
        </div>
      </motion.div>
    </nav>
  )
}
