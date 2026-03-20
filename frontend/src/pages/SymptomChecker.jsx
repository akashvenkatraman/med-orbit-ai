import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useRole } from '../context/RoleContext';
import AIResponseCard from '../components/AIResponseCard';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function SymptomChecker() {
  const { user } = useRole();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    symptoms: '',
    severity: 5,
    duration: '',
    area: '',
    history: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/ai/symptom-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error('Symptom check failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h3 className="text-xl font-display font-bold text-[var(--text-primary)] uppercase tracking-tight">Main Concern</h3>
            <p className="text-[12px] text-[var(--text-secondary)] uppercase tracking-widest opacity-80">Describe your symptoms below</p>
            <textarea
              className="input-field h-40 resize-none font-body text-[14px]"
              placeholder="e.g. Persistent dry cough for 3 days, mild headache..."
              value={formData.symptoms}
              onChange={e => setFormData({ ...formData, symptoms: e.target.value })}
            />
            <button onClick={handleNext} disabled={!formData.symptoms} className="btn-primary w-full shadow-lg">Next Step: Intensity Analysis →</button>
          </motion.div>
        );
      case 2:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
            <div className="space-y-4">
              <h3 className="text-xl font-display font-bold text-[var(--text-primary)] uppercase tracking-tight text-center">Severity Index</h3>
              <div className="flex justify-between text-[10px] font-black tracking-widest uppercase opacity-60">
                <span>Mild</span>
                <span>Critical</span>
              </div>
              <div className="relative pt-6 pb-2">
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.severity}
                  onChange={e => setFormData({ ...formData, severity: parseInt(e.target.value) })}
                  className="w-full h-1 bg-[var(--surface-soft)] rounded-full appearance-none cursor-pointer accent-[var(--accent)] border border-[var(--border)]"
                />
                <motion.div
                  className="absolute top-0 flex flex-col items-center"
                  style={{ left: `${(formData.severity - 1) * 11}%` }}
                >
                  <span className="bg-[var(--accent)] text-white font-black text-[10px] px-2 py-1 rounded shadow-lg">
                    {formData.severity}
                  </span>
                </motion.div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <p className="text-[10px] font-black tracking-widest uppercase opacity-60 italic text-[var(--text-secondary)]">Duration</p>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. 3 days"
                  value={formData.duration}
                  onChange={e => setFormData({ ...formData, duration: e.target.value })}
                />
              </div>
              <div className="space-y-4">
                <p className="text-[10px] font-black tracking-widest uppercase opacity-60 italic text-[var(--text-secondary)]">Affected Area</p>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Upper Chest"
                  value={formData.area}
                  onChange={e => setFormData({ ...formData, area: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button onClick={handleBack} className="btn-secondary flex-1">Back</button>
              <button onClick={handleNext} disabled={!formData.duration || !formData.area} className="btn-primary flex-2">Next Step: Clinical Context →</button>
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
            <h3 className="text-xl font-display font-bold text-[var(--text-primary)] uppercase tracking-tight text-center">Medical Context</h3>
            <div className="space-y-6">
              <p className="text-[11px] text-[var(--accent)] text-center leading-relaxed italic opacity-80">
                Optional: Any known allergies, past conditions, or current medications? 
                This helps the AI provide higher precision reasoning.
              </p>
              <textarea
                className="input-field h-32 resize-none font-body text-[14px]"
                placeholder="e.g. Type 2 Diabetes, allergic to Penicillin..."
                value={formData.history}
                onChange={e => setFormData({ ...formData, history: e.target.value })}
              />
            </div>
            
            <div className="flex gap-4">
              <button onClick={handleBack} className="btn-secondary flex-1">Back</button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary flex-2 shadow-[0_0_24px_var(--accent-glow)]"
              >
                {loading ? (
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 border-2 border-black border-t-white rounded-full animate-spin" />
                    Analyzing clinical pattern...
                  </div>
                ) : 'Execute AI Diagnostic Stream →'}
              </button>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <header className="flex flex-col items-center text-center space-y-4">
        <div className="w-16 h-1 w-[var(--accent)] bg-[var(--accent)] rounded-full mb-4 shadow-lg" />
        <h2 className="text-3xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">
          Symptom <span className="text-[var(--accent)]">Uplink</span>
        </h2>
        <p className="text-[var(--text-secondary)] font-body max-w-lg">
          Connect your clinical parameters to the MedOrbit AI core for a transparent, reasoning-backed pre-assessment.
        </p>
      </header>

      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div
            key="checker"
            exit={{ opacity: 0, scale: 0.95 }}
            className="orbital-card p-10 max-w-2xl mx-auto shadow-2xl relative"
          >
            {/* Step Counter */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 flex gap-2">
              {[1, 2, 3].map(i => (
                <div key={i} className={`h-1.5 w-10 rounded-full transition-all duration-500 ${i <= step ? 'bg-[var(--accent)] shadow-md' : 'bg-[var(--surface-soft)]'}`} />
              ))}
            </div>

            <div className="mt-8">
              {renderStep()}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            className="space-y-8"
          >
            <AIResponseCard result={result} />
            <div className="flex justify-center gap-4">
              <button onClick={() => {setResult(null); setStep(1)}} className="btn-secondary">Check New Symptom</button>
              {(result.urgency_color === 'red' || result.urgency_color === 'yellow') && (
                <button 
                  onClick={() => navigate('/appointments')}
                  className="btn-primary w-full shadow-lg"
                >
                  Initialize Appointment Sequence
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
