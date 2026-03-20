import { motion } from 'framer-motion'

export default function HeatmapCard({ heatmapB64 }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="serene-card p-10 relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--ink-soft)] uppercase tracking-[0.3em] mb-1 opacity-60">Neural Projection</p>
          <p className="text-[var(--ink)] font-display font-semibold text-[13px] tracking-tight uppercase">Grad-CAM Spatial Diagnostic</p>
        </div>
        <div className="px-3 py-1 bg-[var(--teal-mist)] border border-[var(--border)] rounded-full">
            <p className="text-[9px] font-display font-black text-[var(--teal-primary)] tracking-widest uppercase opacity-70">Active Analysis</p>
        </div>
      </div>

      <div className="relative group rounded-3xl overflow-hidden border border-[var(--border)] bg-[var(--surface-soft)]/20 aspect-square flex items-center justify-center">
        {heatmapB64 ? (
          <>
            <img
              src={heatmapB64}
              alt="Neural Heatmap"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Visual focus frame */}
            <div className="absolute inset-8 pointer-events-none border border-white/30 rounded-2xl shadow-[0_0_0_2000px_rgba(28,43,48,0.05)]" />
            <div className="absolute top-6 left-6 w-3 h-3 border-t border-l border-[var(--teal-primary)]/40" />
            <div className="absolute top-6 right-6 w-3 h-3 border-t border-r border-[var(--teal-primary)]/40" />
            <div className="absolute bottom-6 left-6 w-3 h-3 border-b border-l border-[var(--teal-primary)]/40" />
            <div className="absolute bottom-6 right-6 w-3 h-3 border-b border-r border-[var(--teal-primary)]/40" />
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 opacity-30">
            <div className="w-10 h-10 border-2 border-[var(--ink-soft)] border-t-transparent rounded-full animate-spin" />
            <p className="text-[11px] font-display font-black tracking-widest uppercase">Awaiting Stream...</p>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between text-[11px] font-display font-black tracking-widest text-[var(--ink-soft)] uppercase opacity-60">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-[var(--amber-warm)] rounded-full shadow-sm" />
          <span>Clinical variance</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-[var(--teal-primary)]/20 rounded-full border border-[var(--border)]" />
          <span>Baseline retina</span>
        </div>
      </div>
      
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--teal-primary)]/10 to-transparent animate-pulse" />
    </motion.div>
  )
}
