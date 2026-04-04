import { useRef, useMemo, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, PerspectiveCamera, Sparkles, Environment, ContactShadows, Html, MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'

/**
 * Neural Filaments Component
 */
function NeuralFilaments({ count = 500, color1 = "#4f46e5", color2 = "#a855f7" }) {
  const points = useMemo(() => {
    const p = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 0.45 + Math.pow(Math.random(), 2) * 0.4 
      p[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      p[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      p[i * 3 + 2] = r * Math.cos(phi)
    }
    return p
  }, [count])

  const linePoints = useMemo(() => {
    const l = []
    for (let i = 0; i < count; i++) {
        const idx1 = Math.floor(Math.random() * count)
        const idx2 = Math.floor(Math.random() * count)
        const v1 = new THREE.Vector3(points[idx1 * 3], points[idx1 * 3 + 1], points[idx1 * 3 + 2])
        const v2 = new THREE.Vector3(points[idx2 * 3], points[idx2 * 3 + 1], points[idx2 * 3 + 2])
        if (v1.distanceTo(v2) < 0.3) { l.push(v1, v2) }
    }
    return l
  }, [points, count])

  const group = useRef()
  useFrame((state) => {
    group.current.rotation.y += 0.003
    group.current.rotation.z += 0.001
    group.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 0.5) * 0.05)
  })

  return (
    <group ref={group}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={points} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.02} color={color1} transparent opacity={0.8} sizeAttenuation blending={THREE.AdditiveBlending} />
      </points>
      <lineSegments>
        <bufferGeometry setFromPoints={linePoints} />
        <lineBasicMaterial color={color2} transparent opacity={0.15} blending={THREE.AdditiveBlending} />
      </lineSegments>
    </group>
  )
}

function ClinicalLabels() {
  return (
    <>
      <Html position={[-1.4, 1.0, 0]} center distanceFactor={6}>
        <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="whitespace-nowrap px-4 py-2 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/20 text-[9px] font-display font-black text-white/80 uppercase tracking-[0.2em] flex items-center gap-3"
        >
           <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)] animate-pulse" />
           AI Diagnostics
        </motion.div>
      </Html>
      <Html position={[1.6, 0.5, 0.3]} center distanceFactor={6}>
        <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="whitespace-nowrap px-4 py-2 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/20 text-[9px] font-display font-black text-white/80 uppercase tracking-[0.2em] flex items-center gap-3"
        >
           <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)] animate-pulse" />
           Data Integration
        </motion.div>
      </Html>
      <Html position={[1.0, -1.4, 0.5]} center distanceFactor={6}>
        <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="whitespace-nowrap px-4 py-2 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/20 text-[9px] font-display font-black text-white/80 uppercase tracking-[0.2em] flex items-center gap-3"
        >
           <span className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.8)] animate-pulse" />
           Predictive Insights
        </motion.div>
      </Html>
    </>
  )
}

function RealisticEye({ severityHue = 0.52 }) {
  const eyeGroup = useRef()
  const upperLid = useRef()
  const lowerLid = useRef()
  const irisColor = useMemo(() => new THREE.Color().setHSL(severityHue, 0.75, 0.45), [severityHue])
  const filamentColor = useMemo(() => new THREE.Color().setHSL(severityHue, 0.85, 0.6), [severityHue])
  const accentColor = useMemo(() => new THREE.Color().setHSL((severityHue + 0.1) % 1, 0.9, 0.65), [severityHue])

  const [blink, setBlink] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setBlink(true)
      setTimeout(() => setBlink(false), 150)
    }, 3800 + Math.random() * 4000)
    return () => clearInterval(timer)
  }, [])

  useFrame((state) => {
    if (!eyeGroup.current) return
    
    // Organic damping for gaze
    const targetX = state.pointer.x * 0.42
    const targetY = state.pointer.y * 0.42
    const jitter = Math.sin(state.clock.elapsedTime * 12) * 0.004
    
    eyeGroup.current.rotation.y = THREE.MathUtils.lerp(eyeGroup.current.rotation.y, targetX + jitter, 0.08)
    eyeGroup.current.rotation.x = THREE.MathUtils.lerp(eyeGroup.current.rotation.x, -targetY + jitter, 0.08)
    
    // Blink animation - meet in middle over the iris
    const blinkTarget = blink ? 1.0 : 0
    upperLid.current.rotation.x = THREE.MathUtils.lerp(upperLid.current.rotation.x, blinkTarget, 0.3)
    lowerLid.current.rotation.x = THREE.MathUtils.lerp(lowerLid.current.rotation.x, -blinkTarget, 0.3)
  })

  return (
    <group ref={eyeGroup}>
      {/* Sclera */}
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color="#ffffff" roughness={0.02} metalness={0.15} />
      </mesh>

      {/* Internal Intelligence Hub */}
      <group position={[0, 0, 0.25]}>
         <NeuralFilaments count={600} color1={filamentColor} color2={accentColor} />
         <mesh scale={0.35}>
            <sphereGeometry args={[1, 32, 32]} />
            <MeshDistortMaterial speed={3} distort={0.4} color={irisColor} emissive={irisColor} emissiveIntensity={1.2} />
         </mesh>
         <mesh position={[0, 0, 0.05]} scale={0.15}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial color="#000000" />
         </mesh>
      </group>

      {/* Crystalline Refraction Shell */}
      <mesh scale={1.06}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial transparent opacity={0.15} roughness={0} transmission={1} thickness={2} ior={1.45} reflectivity={1} clearcoat={1} />
      </mesh>

      {/* Eyelids - Spherical Cap logic */}
      <mesh ref={upperLid} position={[0, 0, 0.1]} rotation={[0, 0, 0]}>
         <sphereGeometry args={[1.1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
         <meshStandardMaterial color="#020617" roughness={0.1} />
      </mesh>
      <mesh ref={lowerLid} position={[0, 0, 0.1]} rotation={[0, 0, 0]}>
         <sphereGeometry args={[1.1, 64, 32, 0, Math.PI * 2, Math.PI/2, Math.PI / 2]} />
         <meshStandardMaterial color="#020617" roughness={0.1} />
      </mesh>

      <ClinicalLabels />
    </group>
  )
}

export default function RetinaHero({ severityHue = 0.52 }) {
  return (
    <div className="relative h-[min(52vh,420px)] w-full rounded-[48px] overflow-hidden bg-slate-950 shadow-2xl transition-all duration-700 group border border-white/5">
      <Canvas dpr={[1, 2]} gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, 3.8]} fov={38} />
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={2} />
        <spotLight position={[-10, 20, 10]} angle={0.25} penumbra={1} intensity={2.5} />
        <Sparkles count={80} scale={6} size={2} speed={0.3} opacity={0.4} color="#818cf8" />
        <Float speed={2.5} rotationIntensity={0.3} floatIntensity={0.6}>
          <RealisticEye severityHue={severityHue} />
        </Float>
        <ContactShadows position={[0, -2, 0]} opacity={0.5} scale={10} blur={2.5} />
        <Environment preset="night" />
      </Canvas>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,6,23,0.5)_100%)] z-10" />
      
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-10 z-40">
        <div className="flex justify-between items-start w-full">
          <motion.div initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 10 }}>
            <p className="text-[11px] font-display font-black text-indigo-400 uppercase tracking-[0.4em]">Neural Uplink</p>
            <div className="h-0.5 w-10 bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,1)]" />
          </motion.div>
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest bg-white/5 px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-md">
             SCAN_LINK :: {Math.round(severityHue * 1000)}
          </div>
        </div>
      </div>

      {/* SVG Ocular Mask Overlay - Precision almond shape matching reference */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-20" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <mask id="eyeMask">
            <rect width="100" height="100" fill="white" />
            <path d="M5,50 Q25,15 50,15 Q75,15 95,50 Q75,85 50,85 Q25,85 5,50 Z" fill="black" />
          </mask>
        </defs>
        <rect width="100" height="100" fill="#020617" mask="url(#eyeMask)" />
        {/* Organic Lid Shadow for depth */}
        <path d="M5,50 Q25,15 50,15 Q75,15 95,50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
      </svg>
    </div>
  )
}

