import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { useRole } from '../context/RoleContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function AppointmentBooking() {
  const { user } = useRole();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const demoDoctors = [
    { id: -1, name: 'Dr. Aisha Patel', specialty: 'Vitreoretinal Surgeon' },
    { id: -2, name: 'Dr. Rajan Kumar', specialty: 'Retinal Specialist' },
    { id: -3, name: 'Dr. Meera Nair', specialty: 'Ophthalmologist' },
  ];

  useEffect(() => {
    fetch(`${API}/doctors`)
      .then(res => res.json())
      .then(data => {
        const fetched = data.doctors || [];
        setDoctors(fetched.length > 0 ? fetched : demoDoctors);
        setLoading(false);
      })
      .catch(err => {
        console.error('Fetch doctors failed:', err);
        setDoctors(demoDoctors);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const doctorId = searchParams.get('doctor');
    if (doctorId && doctors.length > 0) {
      const found = doctors.find(d => d.id.toString() === doctorId.toString());
      if (found) setSelectedDoctor(found);
    }
  }, [doctors, searchParams]);

  const handleBook = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime) {
      alert('Please select specialist, date, and preferred shift.');
      return;
    }
    setBooking(true);
    const appointmentData = {
      patient_name: user?.name || 'Anonymous Patient',
      doctor_id: selectedDoctor.id,
      doctor_name: selectedDoctor.name,
      specialty: selectedDoctor.specialty,
      date: selectedDate,
      time: selectedTime,
      status: 'scheduled'
    };

    try {
      const res = await fetch(`${API}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentData),
      });
      const data = await res.json();
      
      if (res.ok && data.id !== -1) {
        setConfirmed(true);
      } else if (data.error === 'collision') {
        alert('CONFLICT: This temporal window is already reserved by another patient. Please select another slot.');
      } else {
        alert(data.message || 'Synchronization failed. Please check your connection.');
      }
    } catch (err) {
      console.error('Booking failed:', err);
      alert('Network transmission failed. Orbital connectivity lost.');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="text-center p-20 animate-pulse text-[var(--accent)] font-display tracking-widest uppercase">Initializing Orbital Registry...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <header className="flex flex-col items-center text-center space-y-4">
        <h2 className="text-3xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">
          Schedule <span className="text-[var(--accent)]">Consultation</span>
        </h2>
        <p className="text-[var(--text-secondary)] font-body max-w-lg">
          Synchronize with our specialist network for precision biological assessment.
        </p>
      </header>

      <AnimatePresence mode="wait">
        {!confirmed ? (
          <motion.div key="booking-flow" className="orbital-card p-10 max-w-2xl mx-auto space-y-10">
            {step === 1 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <p className="text-[10px] font-black tracking-widest uppercase opacity-60">01. Select Specialist</p>
               <div className="grid gap-4">
                  {doctors.map(doc => (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDoctor(doc)}
                      className={`p-6 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                        selectedDoctor?.id === doc.id ? 'bg-[var(--accent-glow)] border-[var(--accent)]' : 'bg-[var(--surface-soft)] border-[var(--border)] hover:border-[var(--accent)]/20'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[var(--surface-soft)] to-[var(--accent)] border border-[var(--border)] flex items-center justify-center text-xl shadow-sm">
                          👨‍⚕️
                        </div>
                        <div>
                          <p className="font-display font-bold text-[var(--text-primary)]">{doc.name}</p>
                          <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">{doc.specialty}</p>
                        </div>
                      </div>
                      {selectedDoctor?.id === doc.id && <div className="text-[var(--accent)] text-xl animate-bounce">✓</div>}
                    </div>
                  ))}
                </div>
                <button onClick={() => setStep(2)} disabled={!selectedDoctor} className="btn-primary w-full shadow-lg mt-6">Secure Temporal Slot →</button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                <p className="text-[10px] font-black tracking-widest uppercase opacity-60">02. Temporal Selection</p>
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <p className="text-[10px] font-black tracking-widest uppercase opacity-60 italic ml-2 text-[var(--text-secondary)]">Standard Date</p>
                    <input type="date" className="input-field" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
                  </div>
                  <div className="space-y-4">
                    <p className="text-[10px] font-black tracking-widest uppercase opacity-60 italic ml-2 text-[var(--text-secondary)]">Orbital Time</p>
                    <select className="input-field" value={selectedTime} onChange={e => setSelectedTime(e.target.value)}>
                      <option value="">Select Time</option>
                      <option value="09:00">09:00 UTC</option>
                      <option value="11:30">11:30 UTC</option>
                      <option value="14:00">14:00 UTC</option>
                      <option value="16:45">16:45 UTC</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setStep(1)} className="btn-secondary flex-1">Back</button>
                  <button onClick={handleBook} disabled={!selectedDate || !selectedTime || booking} className="btn-primary flex-2">
                    {booking ? 'Synchronizing Orbit...' : 'Finalize Reservation →'}
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div key="success" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="orbital-card p-12 max-w-xl mx-auto text-center space-y-8 border-[var(--accent)] border-2 shadow-2xl">
            <div className="text-7xl animate-glow-pulse mx-auto">🚀</div>
            <div className="space-y-2">
              <h3 className="text-3xl font-display font-bold text-[var(--text-primary)] uppercase italic">Orbit Synchronized</h3>
              <p className="text-[12px] text-[var(--accent)] font-black uppercase tracking-[0.3em]">Reservation Confirmed</p>
            </div>
            
            <div className="bg-[var(--surface-soft)] p-6 rounded-2xl border border-[var(--border)] space-y-4">
              <div className="flex justify-between items-center text-[12px]">
                <span className="opacity-60 uppercase tracking-widest text-[var(--text-secondary)]">Specialist</span>
                <span className="text-[var(--text-primary)] font-bold">{selectedDoctor?.name}</span>
              </div>
              <div className="flex justify-between items-center text-[12px]">
                <span className="opacity-60 uppercase tracking-widest text-[var(--text-secondary)]">Orbital Date</span>
                <span className="text-[var(--text-primary)] font-bold">{selectedDate}</span>
              </div>
              <div className="flex justify-between items-center text-[12px]">
                <span className="opacity-60 uppercase tracking-widest text-[var(--text-secondary)]">Temporal Window</span>
                <span className="text-[var(--text-primary)] font-bold">{selectedTime} UTC</span>
              </div>
            </div>

            <button onClick={() => window.location.href = '/'} className="btn-primary w-full">View Dashboard</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
