import React from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import RetinaHero from '../components/RetinaHero'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen relative overflow-hidden bg-[var(--void)] text-[var(--text-primary)] font-body">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[var(--color-primary)] opacity-[0.05] blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[var(--color-secondary)] opacity-[0.03] blur-[150px] rounded-full pointer-events-none" />

      <main className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-28 pb-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Contents */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-10"
          >
            <div className="space-y-4">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 text-[var(--color-primary)] text-[10px] font-display font-black uppercase tracking-[0.3em]"
              >
                <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] animate-pulse" />
                Orbital Intelligence Protocol
              </motion.div>
              
              <h1 className="text-6xl lg:text-8xl font-display font-black tracking-tight uppercase italic leading-[0.9]">
                Retina<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent-teal)]">Command</span>
              </h1>
              
              <p className="text-lg text-[var(--text-secondary)] max-w-lg leading-relaxed font-medium">
                Autonomous screening for diabetic retinopathy. High-density clinical triage with Grad-CAM explainability and real-time ocular flux monitoring.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch gap-4">
              <button 
                onClick={() => navigate('/login')}
                className="px-10 py-5 bg-[var(--color-primary)] text-white rounded-2xl font-display font-black text-xs uppercase tracking-widest hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(59,130,246,0.3)] transition-all flex items-center justify-center gap-4 group"
              >
                Enter Clinical Hub <span className="text-xl group-hover:translate-x-2 transition-transform">→</span>
              </button>
              
              <button 
                onClick={() => navigate('/login', { state: { tab: 'register' } })}
                className="px-10 py-5 border border-[var(--border)] bg-white/5 backdrop-blur-md text-[var(--text-primary)] rounded-2xl font-display font-black text-xs uppercase tracking-widest hover:bg-[var(--surface-soft)] transition-all"
              >
                Sign Up Now
              </button>
            </div>

            <div className="grid grid-cols-3 gap-8 pt-10 border-t border-[var(--border)]">
              <div>
                <p className="text-3xl font-display font-black text-[var(--color-primary)]">99.2%</p>
                <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest font-bold opacity-60">Accuracy</p>
              </div>
              <div>
                <p className="text-3xl font-display font-black text-[var(--color-secondary)]">40ms</p>
                <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest font-bold opacity-60">Inference</p>
              </div>
              <div>
                <p className="text-3xl font-display font-black text-[var(--color-accent)]">2.4k</p>
                <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest font-bold opacity-60">Rural Scans</p>
              </div>
            </div>
          </motion.div>

          {/* Right Visual - Upgraded 3D Eye */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="relative hidden lg:block"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--color-primary)]/10 to-transparent blur-[100px] rounded-full" />
            <RetinaHero severityHue={0.52} />
          </motion.div>
        </div>
      </main>

      {/* Footer Navigation */}
      <footer className="relative z-10 max-w-7xl mx-auto px-12 py-10 border-t border-[var(--border)] flex justify-between items-center text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.3em]">
         <div>© 2026 Retina Command // Clinical Core v2.4</div>
         <div className="flex gap-10">
            <a href="#" className="hover:text-[var(--color-primary)] transition-colors">Documentation</a>
            <a href="#" className="hover:text-[var(--color-primary)] transition-colors">Rural Protocol</a>
            <a href="#" className="hover:text-[var(--color-primary)] transition-colors">Privacy</a>
         </div>
      </footer>
    </div>
  )
}
