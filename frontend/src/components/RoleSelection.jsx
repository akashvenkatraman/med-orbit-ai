import { useRole, ROLE_CONFIGS } from '../context/RoleContext'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import FloatingParticles from './FloatingParticles'
import ThemeToggle from './ui/ThemeToggle'

function TiltRoleCard({ roleKey, config, index, onSelect }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 260, damping: 24 })
  const springY = useSpring(y, { stiffness: 260, damping: 24 })
  const rotateX = useTransform(springY, [-40, 40], [7, -7])
  const rotateY = useTransform(springX, [-40, 40], [-7, 7])

  const handleMouse = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - rect.left - rect.width / 2
    const py = e.clientY - rect.top - rect.height / 2
    x.set(px * 0.15)
    y.set(py * 0.15)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.12, type: 'spring', stiffness: 200, damping: 26 }}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onMouseMove={handleMouse}
      onMouseLeave={() => {
        x.set(0)
        y.set(0)
      }}
      className="group relative cursor-pointer"
      onClick={() => onSelect(roleKey)}
    >
      <motion.div
        className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${config.accent}22, transparent 70%)`,
          boxShadow: `0 0 60px ${config.accent}22`,
        }}
      />
      <motion.div
        whileHover={{ y: -6, scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        className="relative h-full flex flex-col items-center text-center p-10 space-y-6 rounded-3xl border border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-xl shadow-[var(--glass-shadow)] group-hover:border-[var(--glass-border-hover)] group-hover:shadow-[var(--glass-shadow-hover)]"
        style={{ '--accent': config.accent }}
      >
        <motion.div
          className="text-6xl mb-2"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3 + index * 0.3, repeat: Infinity, ease: 'easeInOut' }}
        >
          {config.icon}
        </motion.div>
        <div>
          <h3 className="text-2xl font-display font-bold text-[var(--text-primary)] uppercase tracking-tight">
            {config.name}
          </h3>
          <p className="text-[10px] text-[var(--text-secondary)] font-body uppercase tracking-[0.2em] mt-2 group-hover:text-[var(--color-primary)] transition-colors">
            {config.tagline}
          </p>
        </div>
        <div className="w-full pt-4 border-t border-[var(--border)]">
          <motion.button
            type="button"
            className="btn-primary w-full text-xs uppercase tracking-[0.2em]"
            style={{ background: `linear-gradient(135deg, ${config.accent}, ${config.accent}cc)` }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
          >
            Initialize session
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function RoleSelection() {
  const { setRole } = useRole()

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <FloatingParticles />
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="relative z-10 max-w-6xl w-full space-y-12 py-12">
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-5xl sm:text-6xl font-display font-black tracking-tighter text-[var(--text-primary)] uppercase italic">
            Med<span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)]">Orbit</span>{' '}
            AI
          </h1>
          <p className="text-[var(--text-secondary)] font-body tracking-[0.35em] uppercase text-xs font-black opacity-70">
            Select your station role
          </p>
        </motion.header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {Object.entries(ROLE_CONFIGS).map(([key, config], index) => (
            <TiltRoleCard
              key={key}
              roleKey={key}
              config={config}
              index={index}
              onSelect={setRole}
            />
          ))}
        </div>

        <footer className="text-center pt-6">
          <p className="text-[10px] text-[var(--text-secondary)] font-display uppercase tracking-[0.4em] opacity-30">
            {new Date().toLocaleTimeString()} · screening support – non-diagnostic
          </p>
        </footer>
      </div>
    </div>
  )
}
