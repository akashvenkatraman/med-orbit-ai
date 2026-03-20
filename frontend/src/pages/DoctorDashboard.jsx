import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRole } from '../context/RoleContext';
import { NavLink } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function DoctorDashboard() {
  const { user } = useRole();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/appointments`)
      .then(res => res.json())
      .then(data => {
        setAppointments(data.appointments?.filter(a => a.doctor_name === user.name) || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Fetch doc dashboard failed:', err);
        setLoading(false);
      });
  }, [user.name]);

  return (
    <div className="space-y-12 animate-materialize">
      <header className="flex justify-between items-end border-b border-[var(--border)] pb-8">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Clinical Protocol</p>
          <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">Dr. {user.name.split(' ').pop()}'s Flow</h1>
          <p className="text-[var(--text-secondary)] mt-1 opacity-80 italic font-body">Clinical-grade diagnostics enabled. AI Co-Pilot active.</p>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-widest opacity-60 mb-1">Station Uplink</p>
            <p className="text-sm font-bold text-[var(--success)] flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              Secure L3
            </p>
          </div>
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Active Cases */}
        <div className="lg:col-span-8 space-y-8">
          <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
            <span className="text-xl">📋</span> Today's Case Load
          </h3>
          
          <div className="grid gap-4">
            {appointments.map((appt, i) => (
              <motion.div
                key={appt.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="orbital-card p-6 flex items-center justify-between group hover:border-[var(--accent)] transition-all bg-[var(--surface-base)] shadow-sm"
              >
                <div className="flex items-center gap-6">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[var(--surface-soft)] to-[var(--accent)] border border-[var(--border)] flex items-center justify-center text-lg shadow-sm">
                    👤
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-[var(--text-primary)] uppercase tracking-tight">{appt.patient_name}</h4>
                    <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">{appt.time} UTC // Consultation</p>
                  </div>
                </div>
                <NavLink to={`/patients/${appt.id}`} className="btn-secondary text-[10px] tracking-widest px-6 opacity-0 group-hover:opacity-100 transition-opacity">
                  Open Case →
                </NavLink>
              </motion.div>
            ))}

            {appointments.length === 0 && (
              <div className="py-32 text-center orbital-card border-dashed opacity-40">
                <p className="text-[12px] uppercase tracking-widest font-black">No active cases for this cycle.</p>
              </div>
            )}
          </div>
        </div>

        {/* Clinical Sidebars */}
        <div className="lg:col-span-4 space-y-10">
          <section className="space-y-6">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="text-xl">🧠</span> AI Research Stream
            </h3>
            <div className="orbital-card bg-[var(--accent-glow)] border-[var(--accent-border)] p-6 space-y-4">
              <p className="text-[11px] text-[var(--text-primary)] leading-relaxed italic">
                "Dr., I've identified a clinical correlation between Case #102 and the 
                latest BMJ study on retinal biomarkers. Review available in archives."
              </p>
              <button className="text-[9px] font-black text-[var(--accent)] uppercase tracking-widest hover:underline">Access Insight →</button>
            </div>
          </section>

          <section className="space-y-6">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="text-xl">📡</span> Hospital Uplink
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Radiology Dept.', status: 'Active', color: 'emerald' },
                { label: 'Pathology Lab', status: 'Processing', color: 'amber' },
                { label: 'Pharmacy Grid', status: 'Active', color: 'emerald' },
              ].map((link, i) => (
                <div key={i} className="flex justify-between items-center p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)]/50">
                  <span className="text-[11px] text-[var(--text-primary)] font-bold uppercase tracking-tight">{link.label}</span>
                  <div className={`text-[9px] font-black uppercase text-${link.color}-600 flex items-center gap-2`}>
                    <div className={`w-1 h-1 rounded-full bg-current animate-pulse`} />
                    {link.status}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
