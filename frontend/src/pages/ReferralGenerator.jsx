import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';

export default function ReferralGenerator() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [specialty, setSpecialty] = useState('');
  const [reason, setReason] = useState('');
  const [generating, setGenerating] = useState(false);
  const [referral, setReferral] = useState(null);

  const generateReferral = () => {
    setGenerating(true);
    // Simulate generation
    setTimeout(() => {
      setReferral({
        id: `REF-${Math.floor(Math.random() * 90000 + 10000)}`,
        date: new Date().toLocaleDateString(),
        target: specialty,
        clinical_reason: reason,
        auth_code: 'ORBIT-ALPHA-9'
      });
      setGenerating(false);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20 animate-materialize">
      <header className="border-b border-[var(--border)] pb-8 flex justify-between items-end">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Network Expansion</p>
          <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">Referral Generator</h1>
        </div>
        <button onClick={() => navigate(-1)} className="btn-secondary text-[10px]">← Return to Case</button>
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 space-y-8">
          <div className="orbital-card p-10 space-y-6 bg-[var(--surface-base)] shadow-sm">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em]">Referral Blueprint</h3>
            <div className="space-y-4">
              <p className="text-[10px] font-black tracking-widest uppercase opacity-60 text-[var(--text-secondary)]">Target Specialty</p>
              <select className="input-field" value={specialty} onChange={e => setSpecialty(e.target.value)}>
                <option value="">Select Specialty</option>
                <option value="Ophthalmology-Surgery">Ophthalmology Surgery</option>
                <option value="Endocrinology">Endocrinology</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Neurology">Neurology</option>
              </select>
            </div>
            <div className="space-y-4">
              <p className="text-[10px] font-black tracking-widest uppercase opacity-60 text-[var(--text-secondary)]">Clinical Justification</p>
              <textarea 
                className="input-field h-32 resize-none" 
                placeholder="Reason for external linkage..." 
                value={reason}
                onChange={e => setReason(e.target.value)}
              />
            </div>
            <button 
              onClick={generateReferral}
              disabled={!specialty || !reason || generating}
              className="btn-primary w-full shadow-lg"
            >
              {generating ? 'Finalizing Packet...' : 'Initialize Referral Sequence'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <AnimatePresence mode="wait">
            {referral ? (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="orbital-card p-10 border-[var(--accent)] bg-[var(--accent-glow)]/10 space-y-8 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-20 h-20 bg-[var(--accent)]/10 -mr-10 -mt-10 rounded-full blur-2xl" />
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-display font-black text-[var(--text-secondary)] uppercase tracking-widest mb-1 opacity-60">Authorization Packet</p>
                    <h4 className="text-2xl font-display font-bold text-[var(--text-primary)] italic">{referral.id}</h4>
                  </div>
                  <div className="text-[var(--accent)] text-4xl">📄</div>
                </div>

                <div className="space-y-6 border-t border-[var(--border)] pt-6">
                  <div>
                    <p className="text-[9px] uppercase tracking-widest opacity-60 mb-1 text-[var(--text-secondary)] font-bold">Target Module</p>
                    <p className="text-[14px] font-bold text-[var(--text-primary)]">{referral.target}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-widest opacity-60 mb-1 text-[var(--text-secondary)] font-bold">Date Synchronized</p>
                    <p className="text-[14px] font-bold text-[var(--text-primary)]">{referral.date}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-widest opacity-60 mb-1 text-[var(--text-secondary)] font-bold">Encoded Justification</p>
                    <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed italic opacity-80">"{referral.clinical_reason}"</p>
                  </div>
                </div>

                <button className="btn-primary w-full bg-[var(--text-primary)] text-[var(--deep)] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-black transition-colors">Transmit to Network</button>
              </motion.div>
            ) : (
              <div className="orbital-card p-20 text-center opacity-30 border-dashed py-40">
                <p className="text-[10px] uppercase tracking-widest font-black leading-relaxed">
                  Generate referral packet<br/>to review authorization output.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
