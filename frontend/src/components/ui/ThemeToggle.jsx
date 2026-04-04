import { motion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`relative h-10 w-[4.5rem] rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-md p-1 ${className}`.trim()}
    >
      <motion.div
        className="absolute top-1 h-8 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] shadow-[0_0_14px_rgba(59,130,246,0.45)] z-0"
        style={{ width: 'calc(50% - 4px)' }}
        animate={{ left: dark ? 4 : 'calc(50% + 2px)' }}
        initial={false}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      />
      <span className="relative z-10 flex h-8 items-center justify-between px-2.5 text-[11px] font-bold pointer-events-none">
        <span className={dark ? 'text-white drop-shadow-sm' : 'text-[var(--text-secondary)]'}>◐</span>
        <span className={!dark ? 'text-white drop-shadow-sm' : 'text-[var(--text-secondary)]'}>☀</span>
      </span>
    </button>
  )
}
