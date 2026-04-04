import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'

function reducedMotion() {
  if (typeof window === 'undefined') return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function FloatingParticles() {
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5 })
  const n = 28

  const particles = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => ({
        id: i,
        x: Math.random(),
        y: Math.random(),
        s: 0.4 + Math.random() * 1.4,
        d: 18 + Math.random() * 40,
      })),
    [n]
  )

  useEffect(() => {
    if (reducedMotion()) return
    const onMove = (e) => {
      setMouse({
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      })
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  if (reducedMotion()) {
    return <div className="absolute inset-0 overflow-hidden bg-[var(--bg-gradient)]" />
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-[var(--bg-gradient)]">
      <motion.div
        aria-hidden
        className="absolute inset-0 opacity-40"
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
        }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, rgba(59,130,246,0.25) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(139,92,246,0.2) 0%, transparent 50%)',
          backgroundSize: '120% 120%',
        }}
      />
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full bg-[var(--color-primary)]/30 blur-[1px]"
          style={{
            width: p.s * 4,
            height: p.s * 4,
            left: `${p.x * 100}%`,
            top: `${p.y * 100}%`,
          }}
          animate={{
            y: [0, -p.d, 0],
            x: [0, (mouse.x - 0.5) * 12, 0],
            opacity: [0.2, 0.65, 0.2],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 5 + p.id * 0.15,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: p.id * 0.08,
          }}
        />
      ))}
    </div>
  )
}
