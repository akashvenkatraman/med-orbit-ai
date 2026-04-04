import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useResult } from '../context/ResultContext'
import VoiceButton from '../components/VoiceButton'
import AIResponseCard from '../components/AIResponseCard'
import ComparisonTable from '../components/ComparisonTable'
import GuidancePanel from '../components/GuidancePanel'

export default function Results() {
  const navigate = useNavigate()
  const { result } = useResult()

  useEffect(() => {
    if (!result) navigate('/screening')
  }, [result, navigate])

  if (!result) return null

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-materialize pb-20 font-body">
      <header className="flex justify-between items-end border-b border-[var(--border)] pb-8">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Diagnostic Output</p>
          <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">{result.patient_name || 'Anonymous Subject'}</h1>
          <p className="text-[var(--text-secondary)] mt-1 opacity-80 italic font-body">Age: {result.age || '—'} // Case Vector: {result.mode?.toUpperCase()}</p>
        </div>
        <div className="flex items-center gap-4">
          <VoiceButton result={result} />
          <Link to="/screening" className="btn-secondary">New Analysis</Link>
          <button className="btn-primary px-8" onClick={() => window.print()}>Export PDF Report</button>
        </div>
      </header>

        <p className="text-[10px] font-display font-bold text-amber-800/90 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 inline-block">
          {result.screening_notice || 'Screening Support – Non-Diagnostic'}
        </p>

        <div className="grid lg:grid-cols-12 gap-10">
        {/* Imaging Data */}
        <div className="lg:col-span-8 space-y-10">
          <div className="orbital-card p-10 overflow-hidden shadow-lg bg-[var(--surface-base)]">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-10 bg-gradient-to-r from-white to-[var(--surface-soft)] p-8 rounded-[32px] border border-[var(--border)] shadow-sm">
              <div>
                <h3 className="text-[11px] font-display font-black text-[var(--accent)] uppercase tracking-[0.3em] flex items-center gap-3 mb-2">
                  <span className="text-xl">🔬</span> AI Risk Quantification
                </h3>
                <p className="text-2xl font-display font-black text-[var(--text-primary)] tracking-tight uppercase italic">Biological Risk Vector</p>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                   <p className="text-[9px] font-black text-[var(--text-secondary)] uppercase tracking-widest opacity-60 mb-1">PROBABILITY_INDEX</p>
                   <p className={`text-4xl font-display font-black tracking-tighter ${
                     (result.risk_score ?? 0) > 0.4 ? 'text-rose-600' : 'text-emerald-600'
                   }`}>
                     {result.risk_percent != null || result.risk_score != null
                       ? Number(result.risk_percent ?? (result.risk_score ?? 0) * 100).toFixed(1)
                       : '—'}
                     <span className="text-xl ml-1">%</span>
                   </p>
                </div>
                <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-3xl ${
                  (result.risk_score ?? 0) > 0.4 ? 'bg-rose-50 border-rose-200 shadow-[0_0_15px_rgba(225,29,72,0.1)]' : 'bg-emerald-50 border-emerald-200'
                }`}>
                   {(result.risk_score ?? 0) > 0.4 ? '⚠️' : '🛡️'}
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="relative group rounded-3xl overflow-hidden border border-[var(--border)] bg-[var(--surface-soft)]">
                <img 
                  src={result.image_b64 || result.image_url} 
                  className="w-full aspect-square object-cover transition-transform duration-700 group-hover:scale-110" 
                  alt="Original Scan" 
                />
                <div className="absolute inset-x-0 bottom-0 bg-[var(--deep)]/80 backdrop-blur-md p-4 text-center opacity-0 group-hover:opacity-100 transition-opacity border-t border-[var(--border)]">
                  <p className="text-[9px] font-display font-black text-[var(--text-primary)] uppercase tracking-widest">Spectral Raw Intake</p>
                </div>
              </div>

              <div className="relative group rounded-3xl overflow-hidden border border-[var(--border)] bg-[var(--surface-soft)]">
                <img 
                  src={result.heatmap_b64} 
                  className="w-full aspect-square object-cover transition-transform duration-700 group-hover:scale-110" 
                  alt="Grad-CAM" 
                />
                <div className="absolute inset-x-0 bottom-0 bg-[var(--deep)]/80 backdrop-blur-md p-4 text-center opacity-0 group-hover:opacity-100 transition-opacity border-t border-[var(--border)]">
                  <p className="text-[9px] font-display font-black text-[var(--accent)] uppercase tracking-widest">Grad-CAM heatmap</p>
                </div>
              </div>

              <div className="relative group rounded-3xl overflow-hidden border border-[var(--border)] bg-[var(--surface-soft)]">
                <img 
                  src={result.lesion_map_b64 || result.heatmap_b64} 
                  className="w-full aspect-square object-cover transition-transform duration-700 group-hover:scale-110" 
                  alt="Lesion map" 
                />
                <div className="absolute inset-x-0 bottom-0 bg-[var(--deep)]/80 backdrop-blur-md p-4 text-center opacity-0 group-hover:opacity-100 transition-opacity border-t border-[var(--border)]">
                  <p className="text-[9px] font-display font-black text-orange-600 uppercase tracking-widest">Lesion highlight</p>
                </div>
              </div>
            </div>
            
            <p className="text-[10px] text-[var(--text-secondary)] mt-8 text-center italic leading-relaxed opacity-60">
              * Neural projection indicates zones of high lesion density. Accuracy verified by Orbital Clinical Core.
            </p>
          </div>

          <ComparisonTable result={result} />
        </div>

        {/* AI Station */}
        <div className="lg:col-span-4 space-y-10">
          <AIResponseCard result={result} />
          {result.llm_recommendation && (
            <div className="orbital-card p-6 space-y-3 border border-violet-200 bg-violet-50/50">
              <p className="text-[10px] font-display font-black uppercase tracking-widest text-violet-800">LLM care suggestions</p>
              <ul className="text-[11px] text-[var(--text-primary)] space-y-1 list-disc pl-4">
                {(result.llm_recommendation.treatment_suggestions || []).slice(0, 5).map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
              <p className="text-[9px] text-violet-900/80 italic leading-relaxed">{result.llm_recommendation.disclaimer}</p>
            </div>
          )}
          <GuidancePanel severity={result.severity} classIdx={result.class} />
        </div>
      </div>
    </div>
  )
}
