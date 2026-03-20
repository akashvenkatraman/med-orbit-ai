import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRole } from '../context/RoleContext';
import { NavLink } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function PatientDashboard() {
  const { user } = useRole();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [apptsRes, prescRes] = await Promise.all([
          fetch(`${API}/appointments`),
          fetch(`${API}/prescriptions`)
        ]);
        const apptsData = await apptsRes.json();
        const prescData = await prescRes.json();
        
        setAppointments(apptsData.appointments?.filter(a => a.patient_name === (user.name || 'Anonymous User')) || []);
        // Match prescriptions to current user (assuming name match for now)
        setPrescriptions(prescData.filter(p => p.patient_name === user.name) || []);
        setLoading(false);
      } catch (err) {
        console.error('Fetch dashboard data failed:', err);
        setLoading(false);
      }
    };
    fetchData();
  }, [user.name]);

  return (
    <div className="space-y-12 animate-materialize">
      <header className="flex justify-between items-end border-b border-[var(--border)] pb-8">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Patient Hub</p>
          <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">Welcome Back, {user.name}</h1>
          <p className="text-[var(--text-secondary)] mt-1 opacity-80 italic font-body">Your clinical status is synced with the MedOrbit AI Core.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <NavLink to="/screening" className="btn-primary shadow-lg animate-levitate">
            🩺 New Symptom Check
          </NavLink>
        </div>
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Main Feed */}
        <div className="lg:col-span-8 space-y-10">
          <section className="space-y-6">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="text-xl">📅</span> Upcoming Consultations
            </h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              {appointments.length > 0 ? appointments.map(appt => (
                <div key={appt.id} className="orbital-card hover:border-[var(--accent)] transition-all group">
                  <div className="flex justify-between items-start mb-6">
                    <div className="badge bg-[var(--surface-soft)] border-[var(--border)] text-[var(--accent)]">
                      {appt.status.toUpperCase()}
                    </div>
                    <p className="text-[11px] font-data text-[var(--text-secondary)]">{appt.time} UTC</p>
                  </div>
                  <h4 className="text-lg font-display font-bold text-[var(--text-primary)] mb-2">{appt.doctor_name}</h4>
                  <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">{appt.specialty}</p>
                  <div className="mt-6 pt-4 border-t border-[var(--border)] flex justify-between items-center">
                    <span className="text-[11px] text-[var(--text-secondary)] opacity-60">{appt.date}</span>
                    <button className="text-[10px] font-black text-[var(--accent)] uppercase tracking-widest hover:underline">Tele-Link →</button>
                  </div>
                </div>
              )) : (
                <div className="col-span-2 orbital-card py-20 text-center border-dashed opacity-40">
                  <p className="text-[12px] uppercase tracking-widest font-black">No scheduled orbital links found.</p>
                  <NavLink to="/appointments" className="text-[var(--accent)] text-[10px] mt-4 block hover:underline">Schedule your first consultation</NavLink>
                </div>
              )}
            </div>
          </section>

          <section className="space-y-6">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="text-xl">🧬</span> Biological Parameters
            </h3>
            <div className="orbital-card p-0 overflow-hidden">
              <div className="bg-[var(--surface-soft)] p-8 border-b border-[var(--border)] grid grid-cols-3 gap-8">
                <div>
                  <p className="text-[9px] uppercase tracking-widest opacity-60 mb-1">Blood Type</p>
                  <p className="text-xl font-display font-bold text-[var(--accent)]">O Negative</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-widest opacity-60 mb-1">Heart Rate</p>
                  <p className="text-xl font-display font-bold text-[var(--accent)]">72 BPM</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-widest opacity-60 mb-1">SpO2</p>
                  <p className="text-xl font-display font-bold text-[var(--accent)]">99%</p>
                </div>
              </div>
              <div className="p-8 space-y-4">
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed italic">
                  AI INSIGHT: Your biological parameters indicate optimal stability. 
                  Continuous monitoring active for any spectral variance.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-10">
          <section className="space-y-6">
            <h3 className="text-[11px] font-display font-black text-[var(--text-primary)] uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="text-xl">💊</span> Active Prescriptions
            </h3>
            <div className="space-y-4">
              {[
                { name: 'Metformin', dose: '500mg', freq: 'Twice Daily', end: 'June 2026' },
                { name: 'Lisinopril', dose: '10mg', freq: 'Once Daily', end: 'Active' }
              ].map((med, i) => (
                <div key={i} className="orbital-card bg-[var(--surface-soft)] border-[var(--border)] hover:bg-[var(--surface-soft)]/80 transition-colors">
                  <div className="flex justify-between items-center mb-2">
                    <h5 className="font-bold text-[var(--text-primary)]">{med.name}</h5>
                    <span className="text-[10px] text-[var(--accent)] font-bold">{med.dose}</span>
                  </div>
                  <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">{med.freq}</p>
                </div>
              ))}
            </div>
          </section>
          
          <div className="orbital-card bg-[var(--accent-glow)] border-[var(--accent-border)] p-8">
            <h4 className="text-[12px] font-display font-bold text-[var(--text-primary)] uppercase tracking-widest mb-4">MedOrbit Concierge</h4>
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed mb-6 italic">
              "Commander, I've flagged a slight increase in your reported symptoms. 
              Would you like me to pre-authorize a consultation with Dr. Vance?"
            </p>
            <NavLink 
              to="/assistant"
              className="btn-primary w-full text-[10px] tracking-[0.2em] shadow-lg inline-block text-center"
            >
              Consult AI Assistant
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}
