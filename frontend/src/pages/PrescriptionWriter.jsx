import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function PrescriptionWriter() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    drug: '',
    dose: '',
    duration: '',
    instructions: '',
    allergies: 'None reported',
    current_meds: 'Metformin 500mg, Lisinopril 10mg'
  });
  const [checking, setChecking] = useState(false);
  const [safetyReport, setSafetyReport] = useState(null);
  const [saving, setSaving] = useState(false);

  const checkSafety = async () => {
    setChecking(true);
    try {
      const res = await fetch(`${API}/ai/safety-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      setSafetyReport(data);
    } catch (err) {
      console.error('Safety check failed:', err);
    } finally {
      setChecking(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API}/prescriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          patient_id: id, 
          doctor_name: 'Dr. Vance (Orbital Assistant)',
          medication: formData.drug,
          dosage: formData.dose,
          instructions: `${formData.instructions} (Duration: ${formData.duration})`
        }),
      });
      if (res.ok) {
        alert('Prescription synchronized to patient hub.');
        navigate(`/patients/${id}`);
      }
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      <header className="border-b border-[var(--border)] pb-8 flex justify-between items-end">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Pharmacy Uplink</p>
          <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">Prescription Genesis</h1>
          <p className="text-[var(--text-secondary)] mt-1 opacity-80 italic font-body">AI-validated pharmaceutical dispatch system.</p>
        </div>
        <button onClick={() => navigate(-1)} className="btn-secondary text-[10px]">← Cancel Submission</button>
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Editor */}
        <div className="lg:col-span-7 space-y-8">
          <div className="orbital-card p-10 space-y-8 bg-[var(--surface-base)] shadow-sm">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <p className="text-[10px] font-black tracking-widest uppercase opacity-60 italic text-[var(--text-secondary)]">Pharmaceutical Agent</p>
                <input 
                  className="input-field" 
                  placeholder="e.g. Fenofibrate" 
                  value={formData.drug}
                  onChange={e => setFormData({...formData, drug: e.target.value})}
                />
              </div>
              <div className="space-y-4">
                <p className="text-[10px] font-black tracking-widest uppercase opacity-60 italic text-[var(--text-secondary)]">Unit Dosage</p>
                <input 
                  className="input-field" 
                  placeholder="e.g. 160mg" 
                  value={formData.dose}
                  onChange={e => setFormData({...formData, dose: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-[10px] font-black tracking-widest uppercase opacity-60 italic text-[var(--text-secondary)]">Temporal Duration</p>
              <input 
                className="input-field" 
                placeholder="e.g. 30 days / 1 cycle" 
                value={formData.duration}
                onChange={e => setFormData({...formData, duration: e.target.value})}
              />
            </div>

            <div className="space-y-4">
              <p className="text-[10px] font-black tracking-widest uppercase opacity-60 italic text-[var(--text-secondary)]">Precise Instructions</p>
              <textarea 
                className="input-field h-32 resize-none" 
                placeholder="Take once daily with morning meal..." 
                value={formData.instructions}
                onChange={e => setFormData({...formData, instructions: e.target.value})}
              />
            </div>
            
            <button 
              onClick={checkSafety}
              disabled={!formData.drug || checking}
              className="btn-primary w-full shadow-lg"
            >
              {checking ? 'Analyzing Contraindications...' : 'Initialize AI Safety Protocol'}
            </button>
          </div>
        </div>

        {/* Safety Core */}
        <div className="lg:col-span-5 relative">
          <div className="sticky top-28 space-y-6">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="text-xl">🛡️</span> Pharmacological Verification
            </h3>

            <AnimatePresence mode="wait">
              {safetyReport ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                  <div className={`orbital-card border-2 shadow-2xl ${safetyReport.urgency_color === 'red' ? 'border-red-500/50 bg-red-500/5' : 'border-emerald-500/50 bg-emerald-500/5'}`}>
                    <div className="flex justify-between items-center mb-6">
                      <div className="badge bg-[var(--surface-base)] border-none uppercase tracking-widest text-[9px] text-[var(--text-secondary)]">Safety Status</div>
                      <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${safetyReport.urgency_color === 'red' ? 'text-red-500' : 'text-emerald-600'}`}>
                        {safetyReport.classification}
                      </div>
                    </div>
                    
                    <ul className="space-y-3">
                      {safetyReport.reasoning_chain.map((point, i) => (
                        <li key={i} className="flex gap-3 text-[11px] text-[var(--text-primary)] leading-relaxed italic">
                          <span className="text-[var(--accent)]">▶</span> {point}
                        </li>
                      ))}
                    </ul>

                    {safetyReport.urgency_color !== 'red' && (
                       <button 
                          onClick={handleSave}
                          disabled={saving}
                          className="btn-primary w-full bg-emerald-500 text-white mt-8 shadow-[0_0_24px_rgba(16,185,129,0.3)] hover:bg-emerald-600"
                        >
                          {saving ? 'Synchronizing...' : 'Authorize & Dispatch Prescription'}
                        </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <div className="orbital-card p-10 text-center opacity-30 border-dashed py-32">
                  <p className="text-[10px] uppercase tracking-[0.2em] font-black leading-relaxed">
                    Enter pharmacological data and<br/>run safety protocol to proceed.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
