import { motion } from 'framer-motion'

const STYLES = {
  critical: 'bg-red-500/15 text-red-400 border-red-400/50 shadow-[0_0_20px_rgba(239,68,68,0.35)]',
  moderate: 'bg-amber-500/15 text-amber-400 border-amber-400/50 shadow-[0_0_16px_rgba(245,158,11,0.28)]',
  normal: 'bg-emerald-500/15 text-emerald-400 border-emerald-400/45 shadow-[0_0_14px_rgba(16,185,129,0.25)]',
  default: 'bg-[var(--surface-soft)] text-[var(--text-secondary)] border-[var(--border)]',
}

export default function GlowBadge({ variant = 'default', pulse = false, children, className = '' }) {
  const v = STYLES[variant] || STYLES.default
  return (
    <motion.span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${v} ${className}`.trim()}
      animate={pulse && variant === 'critical' ? { opacity: [1, 0.65, 1] } : undefined}
      transition={{ duration: 1.2, repeat: pulse ? Infinity : 0 }}
    >
      {children}
    </motion.span>
  )
}
