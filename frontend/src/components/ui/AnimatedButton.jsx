import { motion } from 'framer-motion'

const tap = { scale: 0.98 }
const hover = { y: -2, transition: { type: 'spring', stiffness: 400, damping: 25 } }

export default function AnimatedButton({
  children,
  className = '',
  variant = 'primary',
  disabled,
  type = 'button',
  ...rest
}) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'rounded-xl px-6 py-2.5 font-bold text-[var(--text-primary)] border border-[var(--border)] bg-[var(--glass-bg)] backdrop-blur-md hover:border-[var(--color-primary)]/50',
  }
  const cls = variants[variant] || variants.primary

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={disabled ? undefined : hover}
      whileTap={disabled ? undefined : tap}
      className={`relative overflow-hidden ${cls} ${className}`.trim()}
      {...rest}
    >
      <motion.span
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/0 via-white/25 to-white/0 opacity-0"
        initial={{ x: '-100%', opacity: 0 }}
        whileHover={{ x: '100%', opacity: 0.35 }}
        transition={{ duration: 0.6 }}
      />
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </motion.button>
  )
}
