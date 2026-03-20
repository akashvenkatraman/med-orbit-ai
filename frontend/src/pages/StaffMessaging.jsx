import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRole } from '../context/RoleContext';

export default function StaffMessaging() {
  const { user } = useRole();
  const [notes, setNotes] = useState([
    { id: 1, from: 'Dr. Vance', text: 'Patient #102 needs urgent pre-screening for high sensitive mode.', time: '10:15 AM', priority: 'high' },
    { id: 2, from: 'Clinic Admin', text: 'Supplies for retina-cam arriving at 2 PM.', time: '11:45 AM', priority: 'medium' }
  ]);
  const [newNote, setNewNote] = useState('');

  const handleSend = () => {
    if (!newNote.trim()) return;
    setNotes([{
      id: Date.now(),
      from: user.name,
      text: newNote,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      priority: 'medium'
    }, ...notes]);
    setNewNote('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-materialize">
      <header className="border-b border-[var(--border)] pb-8">
        <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Internal Comms</p>
        <h1 className="text-4xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">Staff Messaging</h1>
        <p className="text-[var(--text-secondary)] mt-1 opacity-80 italic font-body">Secure orbital link for intra-station coordination.</p>
      </header>

      <div className="space-y-8">
        {/* Composer */}
        <div className="orbital-card p-8 bg-[var(--surface-base)] border-[var(--border)] space-y-4 shadow-sm">
          <p className="text-[10px] font-black tracking-widest uppercase opacity-60 text-[var(--text-secondary)]">Broadcast Protocol</p>
          <div className="flex gap-4">
            <input 
              className="flex-1 input-field" 
              placeholder="Enter staff note or instruction..." 
              value={newNote}
              onChange={e => setNewNote(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button onClick={handleSend} className="btn-primary px-8">Dispatch</button>
          </div>
        </div>

        {/* Feed */}
        <div className="space-y-4">
          {notes.map((note, i) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`p-6 rounded-2xl border flex justify-between items-start shadow-sm transition-all hover:scale-[1.01] ${
                note.priority === 'high' ? 'bg-red-50 border-red-200' : 'bg-[var(--surface-soft)] border-[var(--border)]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-display font-bold text-[var(--text-primary)] uppercase tracking-tight">{note.from}</span>
                  <span className="text-[9px] text-[var(--text-secondary)]/40 uppercase tracking-widest font-bold">{note.time}</span>
                </div>
                <p className="text-[13px] text-[var(--text-primary)] leading-relaxed italic opacity-90">"{note.text}"</p>
              </div>
              {note.priority === 'high' && (
                <div className="badge bg-red-100 text-red-600 border-red-200 text-[8px] uppercase tracking-widest font-black">Urgent</div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
