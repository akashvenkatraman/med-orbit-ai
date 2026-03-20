import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(s => (
        <svg key={s} className={`w-3.5 h-3.5 ${s <= Math.round(rating) ? 'text-[var(--accent)]' : 'text-[var(--surface-soft)]'}`}
          fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-[10px] font-display font-black text-[var(--text-secondary)] ml-2 tracking-widest uppercase opacity-60">{rating?.toFixed(1)} Confidence</span>
    </div>
  )
}

export default function Doctors() {
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`${API}/doctors`)
      .then(r => r.json())
      .then(d => setDoctors(d.doctors || []))
      .catch(() => setError('Failed to load specialist list. Uplink unstable.'))
      .finally(() => setLoading(false))
  }, [])

  const demoCards = [
    { id: -1, name: 'Dr. Aisha Patel', location: 'Mumbai Clinical Sector', contact: '+91-9876543210', rating: 4.9, specialty: 'Vitreoretinal Surgeon' },
    { id: -2, name: 'Dr. Rajan Kumar', location: 'Delhi Medical Hub', contact: '+91-9123456789', rating: 4.7, specialty: 'Retinal Specialist' },
    { id: -3, name: 'Dr. Meera Nair', location: 'Bangalore Specialist Center', contact: '+91-9988776655', rating: 4.8, specialty: 'Ophthalmologist' },
  ]

  const displayDoctors = doctors.length > 0 ? doctors : (loading ? [] : demoCards)

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-materialize pb-20 font-body">
      <header className="border-b border-[var(--border)] pb-8">
        <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Specialist Registry</p>
        <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">Medical Network</h1>
        <p className="text-[var(--text-secondary)] mt-1 opacity-80 italic font-body">Connected medical professionals ready for immediate case consultation.</p>
      </header>

      {loading ? (
        <div className="py-40 text-center animate-pulse">
          <p className="text-[11px] font-display font-black text-[var(--accent)] tracking-[0.4em] uppercase">Scanning Clinical Registry...</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {displayDoctors.map((doc, i) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="orbital-card p-10 group hover:border-[var(--accent)] transition-all bg-[var(--surface-base)]"
            >
              <div className="flex items-start gap-6 mb-10">
                <div className="w-16 h-16 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)] text-3xl transition-transform group-hover:rotate-12 shadow-sm">
                  {doc.specialty?.includes('Retina') ? '👁️' : '🩺'}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-display font-bold text-[var(--text-primary)] tracking-tight truncate mb-1">{doc.name}</h3>
                  <p className="text-[9px] text-[var(--accent)] font-black tracking-[0.2em] uppercase mb-4 opacity-80">{doc.specialty || 'General Practitioner'}</p>
                  <StarRating rating={doc.rating || 4.5} />
                </div>
              </div>

              <div className="space-y-4 font-display">
                <div className="flex items-center gap-4 text-[12px] text-[var(--text-secondary)] font-medium">
                  <span className="text-[var(--accent)] text-[9px] font-black uppercase tracking-widest opacity-60">ZONE:</span>
                  <span className="italic tracking-tight opacity-90">{doc.location || 'Remote Sector'}</span>
                </div>
                <div className="flex items-center gap-4 text-[12px] text-[var(--text-secondary)] font-medium">
                  <span className="text-[var(--accent)] text-[9px] font-black uppercase tracking-widest opacity-60">LINK:</span>
                  <a href={`tel:${doc.contact}`} className="font-bold text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors">
                    {doc.contact || 'No Direct Link'}
                  </a>
                </div>
              </div>

              <div className="mt-10 pt-8 border-t border-[var(--border)] flex items-center justify-between">
                <span className="text-[10px] uppercase font-black tracking-widest text-emerald-600 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                   Active Uplink
                </span>
                <button 
                  onClick={() => navigate(`/appointments?doctor=${doc.id}`)}
                  className="btn-primary py-2 px-6 text-[9px]"
                >
                  Uplink →
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
