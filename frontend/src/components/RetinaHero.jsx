import { useRef, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, PerspectiveCamera, Sparkles, Stars } from '@react-three/drei'
import * as THREE from 'three'

function RetinaOrbMesh({ severityHue = 0.55 }) {
  const mesh = useRef()
  useFrame((state) => {
    if (!mesh.current) return
    mesh.current.rotation.y = state.clock.elapsedTime * 0.15
    mesh.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.08
  })
  const color = useMemo(() => new THREE.Color().setHSL(severityHue, 0.85, 0.45), [severityHue])
  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <mesh ref={mesh} scale={1.35}>
        <icosahedronGeometry args={[1, 4]} />
        <MeshDistortMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.35}
          roughness={0.25}
          metalness={0.4}
          distort={0.35}
          speed={2.5}
        />
      </mesh>
    </Float>
  )
}

function ConcentricRings({ severityHue }) {
  const band =
    severityHue < 0.18 ? 'critical' : severityHue < 0.4 ? 'moderate' : 'normal'
  const styles = {
    normal: {
      a: 'border-emerald-400/45 shadow-[0_0_30px_rgba(16,185,129,0.25)]',
      b: 'border-cyan-400/35 shadow-[0_0_24px_rgba(34,211,238,0.15)]',
      c: 'border-teal-500/25',
    },
    moderate: {
      a: 'border-amber-400/55 shadow-[0_0_32px_rgba(245,158,11,0.35)]',
      b: 'border-orange-400/35 shadow-[0_0_22px_rgba(251,146,60,0.2)]',
      c: 'border-amber-500/20',
    },
    critical: {
      a: 'border-red-400/65 shadow-[0_0_36px_rgba(248,113,113,0.45)]',
      b: 'border-rose-500/45 shadow-[0_0_28px_rgba(244,63,94,0.3)]',
      c: 'border-red-600/30',
    },
  }
  const s = styles[band]

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <motion.div
        className={`absolute rounded-full border-2 w-[min(72%,380px)] aspect-square ${s.a}`}
        animate={{ scale: [1, 1.03, 1], opacity: [0.85, 1, 0.85] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className={`absolute rounded-full border border-dashed w-[min(58%,300px)] aspect-square ${s.b}`}
        animate={{ rotate: 360 }}
        transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className={`absolute rounded-full border w-[min(44%,230px)] aspect-square ${s.c} opacity-70`}
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}

export default function RetinaHero({ severityHue = 0.52 }) {
  return (
    <div className="relative h-[min(52vh,420px)] w-full rounded-3xl overflow-hidden border border-[var(--glass-border)] bg-gradient-to-b from-slate-900 via-slate-950 to-black shadow-[var(--glass-shadow-hover)]">
      <ConcentricRings severityHue={severityHue} />
      <Canvas dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, 4.2]} fov={42} />
        <ambientLight intensity={0.4} />
        <pointLight position={[4, 4, 6]} intensity={1.2} color="#7dd3fc" />
        <pointLight position={[-5, -2, 2]} intensity={0.6} color="#a78bfa" />
        <Stars radius={80} depth={40} count={3500} factor={3} saturation={0} fade speed={0.4} />
        <Sparkles count={120} scale={5} size={3} speed={0.35} opacity={0.65} color="#38bdf8" />
        <RetinaOrbMesh severityHue={severityHue} />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-indigo-950/20" />
      <p className="pointer-events-none absolute bottom-4 left-0 right-0 text-center text-[9px] font-display tracking-[0.5em] text-cyan-200/85 uppercase">
        Neural fundus manifold · screening layer
      </p>
    </div>
  )
}
