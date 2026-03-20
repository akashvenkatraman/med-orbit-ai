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

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Imaging Data */}
        <div className="lg:col-span-8 space-y-10">
          <div className="orbital-card p-10 overflow-hidden shadow-lg bg-[var(--surface-base)]">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
                <span className="text-xl">👁</span> Retinal Topography
              </h3>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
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
                  alt="Neural Map" 
                />
                <div className="absolute inset-x-0 bottom-0 bg-[var(--deep)]/80 backdrop-blur-md p-4 text-center opacity-0 group-hover:opacity-100 transition-opacity border-t border-[var(--border)]">
                  <p className="text-[9px] font-display font-black text-[var(--accent)] uppercase tracking-widest">Neural Anomaly Mapping</p>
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
          <GuidancePanel severity={result.severity} classIdx={result.class} />
        </div>
      </div>
    </div>
  )
}
