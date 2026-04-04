import { motion } from 'framer-motion'

/**
 * Triaging preset (standard / preventative) — UI only; parent owns state.
 */
export default function MedicalModeSwitch({ value, onChange, className = '' }) {
  return (
    <div
      className={`relative grid grid-cols-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-md p-1 ${className}`.trim()}
      role="group"
      aria-label="Triage mode"
    >
      <motion.div
        layout
        className="pointer-events-none absolute top-1 bottom-1 rounded-full z-0"
        style={{ width: 'calc(50% - 4px)' }}
        initial={false}
        animate={{
          left: value === 'standard' ? 4 : 'calc(50% + 2px)',
          background:
            value === 'standard'
              ? 'linear-gradient(135deg, rgba(16,185,129,0.95), rgba(6,182,212,0.85))'
              : 'linear-gradient(135deg, rgba(245,158,11,0.95), rgba(239,68,68,0.75))',
          boxShadow:
            value === 'standard'
              ? '0 0 24px rgba(16,185,129,0.35)'
              : '0 0 26px rgba(245,158,11,0.35)',
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      />
      {[
        { id: 'standard', label: 'Standard' },
        { id: 'preventative', label: 'Preventative' },
      ].map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`relative z-10 rounded-full py-2.5 text-[10px] font-display font-black uppercase tracking-widest transition-colors ${
            value === opt.id ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
