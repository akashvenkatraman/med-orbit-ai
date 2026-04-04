import { forwardRef } from 'react'
import { motion } from 'framer-motion'

/**
 * Glassmorphism surface — presentation only; children preserved.
 */
const GlassCard = forwardRef(function GlassCard(
  { children, className = '', hover = true, glow = false, as: Component = motion.div, ...props },
  ref
) {
  const base =
    'rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-[var(--glass-blur)] shadow-[var(--glass-shadow)] transition-[box-shadow,transform,border-color] duration-300'
  const hoverCls = hover
    ? 'hover:-translate-y-0.5 hover:shadow-[var(--glass-shadow-hover)] hover:border-[var(--glass-border-hover)]'
    : ''
  const glowCls = glow ? 'ring-1 ring-[var(--color-primary)]/20' : ''

  return (
    <Component
      ref={ref}
      className={`${base} ${hoverCls} ${glowCls} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  )
})

export default GlassCard
