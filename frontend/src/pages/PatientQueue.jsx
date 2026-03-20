import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AIResponseCard from '../components/AIResponseCard';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function PatientQueue() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [triageResult, setTriageResult] = useState(null);
  const [triaging, setTriaging] = useState(false);

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      const res = await fetch(`${API}/appointments`);
      const data = await res.json();
      setAppointments(data.appointments || []);
      setLoading(false);
    } catch (err) {
      console.error('Fetch queue failed:', err);
      setLoading(false);
    }
  };

  const handleTriage = async (appt) => {
    setSelectedAppt(appt);
    setTriaging(true);
    setTriageResult(null);

    try {
      const res = await fetch(`${API}/ai/triage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          complaint: 'Scheduled Consultation',
          symptoms: 'Patient awaiting pre-screening',
          history: 'Refer to medical log'
        }),
      });
      const data = await res.json();
      setTriageResult(data);
    } catch (err) {
      console.error('Triage failed:', err);
    } finally {
      setTriaging(false);
    }
  };

  if (loading) return <div className="text-center p-20 animate-pulse text-[var(--accent)] font-display tracking-widest uppercase">Syncing Orbital Queue...</div>;

  return (
    <div className="space-y-12 pb-20">
      <header className="border-b border-[var(--border)] pb-8">
        <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Station Operations</p>
        <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">Patient Queue</h1>
        <p className="text-[var(--text-secondary)] mt-1 opacity-80 italic font-body">Manage incoming biological streams and AI-assisted prioritization.</p>
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Queue List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between px-4 text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">
            <span>Patient Info</span>
            <span>Status / Action</span>
          </div>
          
          <div className="space-y-3">
            {appointments.map((appt, i) => (
              <motion.div
                key={appt.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`p-6 rounded-2xl border transition-all flex items-center justify-between group ${
                  selectedAppt?.id === appt.id ? 'bg-[var(--accent-glow)] border-[var(--accent)] shadow-lg' : 'bg-[var(--surface-soft)] border-[var(--border)] hover:bg-[var(--accent-glow)]/30 hover:border-[var(--accent)]/40'
                }`}
              >
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[var(--surface-soft)] to-[var(--accent)] border border-[var(--border)] flex items-center justify-center text-xl shadow-sm">
                    👤
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-[var(--text-primary)] uppercase tracking-tight">{appt.patient_name}</h4>
                    <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest opacity-80">
                      {appt.doctor_name} // {appt.time} UTC
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className={`badge ${appt.status === 'scheduled' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-[var(--surface-soft)] text-[var(--text-secondary)]/40'} border-none`}>
                    {appt.status.toUpperCase()}
                  </div>
                  <button
                    onClick={() => handleTriage(appt)}
                    className="p-3 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] hover:bg-[var(--accent)] hover:text-white transition-all group-hover:scale-110 shadow-sm"
                    title="AI Pre-Screen"
                  >
                    🤖
                  </button>
                </div>
              </motion.div>
            ))}

            {appointments.length === 0 && (
              <div className="py-32 text-center orbital-card border-dashed opacity-40">
                <p className="text-[12px] uppercase tracking-widest font-black">Orbital queue is empty.</p>
              </div>
            )}
          </div>
        </div>

        {/* AI Pre-Screen Panel */}
        <div className="lg:col-span-5 relative">
          <div className="sticky top-28 space-y-6">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="text-xl">📡</span> AI Pre-Screen Report
            </h3>
            
            <AnimatePresence mode="wait">
              {triaging ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="orbital-card py-32 text-center"
                >
                  <div className="w-12 h-12 border-4 border-[var(--accent)] border-t-white rounded-full animate-spin mx-auto mb-6" />
                  <p className="text-[12px] uppercase tracking-widest font-black text-[var(--accent)] animate-pulse">Analyzing Biological Pattern...</p>
                </motion.div>
              ) : triageResult ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <AIResponseCard result={triageResult} />
                  <div className="mt-6 flex gap-4">
                    <button className="btn-secondary flex-1">Flag Red Alert</button>
                    <button className="btn-primary flex-1">Approve for Consult</button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="orbital-card py-40 text-center border-dashed opacity-30"
                >
                  <p className="text-[10px] uppercase tracking-widest font-black leading-relaxed">
                    Select a patient from the queue<br/>to generate AI triage report.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
