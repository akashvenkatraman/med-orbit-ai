import { useState, useEffect } from 'react';
import { useParams, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import AIResponseCard from '../components/AIResponseCard';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function CaseView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [diffResult, setDiffResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    // For demo/prototype, we'll fetch from patients endpoint if id is not available in specific endpoint
    const fetchCase = async () => {
      try {
        const res = await fetch(`${API}/patients`);
        const data = await res.json();
        // Since id might be from appointments, we'll find by name or something for now 
        // to show a real profile. In a real app we'd fetch by ID.
        const found = data.patients?.[0] || { patient_name: 'Alex Johnson', age: 45 }; 
        setPatient(found);
        setLoading(false);
      } catch (err) {
        console.error('Fetch case failed:', err);
        setLoading(false);
      }
    };
    fetchCase();
  }, [id]);

  const runDifferential = async () => {
    setAnalyzing(true);
    try {
      const res = await fetch(`${API}/ai/differential`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: 'Blurred vision, fatigue, peripheral neuropathy',
          duration: '6 months',
          history: 'T2 Diabetes diagnosed 2018',
          medications: 'Metformin, Lisinopril'
        }),
      });
      const data = await res.json();
      setDiffResult(data);
    } catch (err) {
      console.error('Differential failed:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <div className="text-center p-20 animate-pulse text-[var(--accent)] font-display tracking-widest uppercase">Opening Case File...</div>;

  return (
    <div className="space-y-12 pb-20">
      <header className="flex justify-between items-start border-b border-[var(--border)] pb-8">
        <div className="flex items-center gap-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[var(--void)] to-[var(--accent)] border border-[var(--accent-border)] flex items-center justify-center text-4xl shadow-xl">
            👨‍🚀
          </div>
          <div>
            <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Clinical Profile // CASE-{id}</p>
            <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">{patient?.patient_name}</h1>
            <div className="flex gap-4 mt-2">
              <span className="text-[11px] text-[var(--text-secondary)] uppercase tracking-widest font-black opacity-60">Age: {patient?.age}</span>
              <span className="text-[11px] text-[var(--text-secondary)] uppercase tracking-widest font-black opacity-40">//</span>
              <span className="text-[11px] text-[var(--text-secondary)] uppercase tracking-widest font-black opacity-60">Sex: M</span>
              <span className="text-[11px] text-[var(--text-secondary)] uppercase tracking-widest font-black opacity-40">//</span>
              <span className="text-[11px] text-[var(--success)] uppercase tracking-widest font-black">ID: {id}</span>
            </div>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button className="btn-secondary">Export Case</button>
          <button 
            className="btn-primary" 
            onClick={() => navigate(`/prescribe/${id}`)}
          >
            Write Prescription
          </button>
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Left Column: Data */}
        <div className="lg:col-span-7 space-y-10">
          <section className="space-y-6">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="text-xl">🩺</span> Clinical Findings
            </h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="orbital-card p-6 bg-[var(--surface-soft)] border-[var(--border)]">
                <p className="text-[9px] uppercase tracking-widest opacity-60 mb-2 text-[var(--text-secondary)] font-bold">Reported Symptoms</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {['Blurred Vision', 'Night Blindness', 'Dry Eyes'].map(s => (
                    <span key={s} className="px-3 py-1 rounded-full bg-[var(--surface-base)] border border-[var(--border)] text-[10px] text-[var(--text-primary)] font-medium uppercase shadow-sm">{s}</span>
                  ))}
                </div>
              </div>
              <div className="orbital-card p-6 bg-[var(--surface-soft)] border-[var(--border)]">
                <p className="text-[9px] uppercase tracking-widest opacity-60 mb-2 text-[var(--text-secondary)] font-bold">Retinal Assessment</p>
                <div className="mt-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-[var(--accent)] flex items-center justify-center text-white font-black text-xs shadow-md">MOD</div>
                  <div>
                    <p className="text-[12px] font-bold text-[var(--text-primary)] uppercase">Moderate NPDR</p>
                    <p className="text-[10px] text-[var(--text-secondary)] tracking-widest opacity-60">Conf: 88.4%</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="text-xl">📔</span> Longitudinal History
            </h3>
            <div className="orbital-card p-0 overflow-hidden border-dashed opacity-70">
              <div className="p-8 space-y-4">
                <p className="text-[11px] text-[var(--text-secondary)] italic">
                  Patient history indicates progressive decline in visual acuity over 18 months. 
                  Last fundus exam (2025-08) showed microaneurysms in right quadrant.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: AI Core */}
        <div className="lg:col-span-5 space-y-8">
          <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
            <span className="text-xl">🧬</span> AI Clinical Core
          </h3>
          
          <AnimatePresence mode="wait">
            {!diffResult ? (
              <motion.div
                key="action"
                className="orbital-card border-[var(--accent)] border-2 p-10 text-center space-y-6 shadow-2xl bg-[var(--surface-base)]"
              >
                <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed font-body italic opacity-80">
                  Run AI Differential Diagnosis to generate reasoning-backed probabilities based on imaging and patient history.
                </p>
                <button
                  onClick={runDifferential}
                  disabled={analyzing}
                  className="btn-primary w-full shadow-[0_0_24px_var(--accent-glow)] mt-4"
                >
                  {analyzing ? 'Processing Clinical Data...' : 'Generate Differential →'}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <AIResponseCard result={diffResult} />
                <button onClick={() => setDiffResult(null)} className="text-[10px] font-black text-[var(--accent)] uppercase tracking-[0.3em] mt-6 block mx-auto hover:underline">Re-Run Analysis</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
