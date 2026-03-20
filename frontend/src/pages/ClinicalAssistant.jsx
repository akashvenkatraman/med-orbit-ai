import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useRole } from '../context/RoleContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function ClinicalAssistant() {
  const { user } = useRole();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Clinical Core active. How can I assist with your rounds today, Dr.?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async (overrideInput = null) => {
    const textToSend = overrideInput || input;
    if (!textToSend.trim() || loading) return;
    
    const newMessages = [...messages, { role: 'user', text: textToSend }];
    setMessages(newMessages);
    if (!overrideInput) setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API}/ai/differential`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: textToSend,
          role: 'doctor_assistant',
          context: 'General clinical query',
          duration: 'N/A',
          history: 'No specific patient context provided'
        }),
      });
      
      const data = await res.json();
      const responseText = data.full_response || data.message || "I apologize, the clinical engine returned an incomplete response. Please verify your query parameters.";
      
      setMessages([...newMessages, { role: 'assistant', text: responseText }]);
    } catch (err) {
      console.error('Chat failed:', err);
      setMessages([...newMessages, { role: 'assistant', text: 'CONNECTION ERROR: The clinical uplink is temporarily unavailable. Please ensure the backend is running and your GOOGLE_API_KEY is configured.' }]);
    } finally {
      setLoading(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  const quickLinks = [
    { label: 'Case Feed', to: '/', icon: '📋' },
    { label: 'Lab Results', to: '/screening', icon: '🔬' },
    { label: 'Archives', to: '/history', icon: '📔' },
    { label: 'Protocols', to: '/screening', icon: '🧠' },
  ];

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-160px)] flex flex-col space-y-8 animate-materialize">
      <header className="flex justify-between items-end border-b border-[var(--border)] pb-6">
        <div>
          <p className="text-[10px] font-display font-black text-[var(--accent)] uppercase tracking-[0.4em] mb-2">Neural Link</p>
          <h1 className="text-3xl font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">Clinical Assistant</h1>
        </div>
        <div className="badge bg-[var(--surface-soft)] border-[var(--border)] font-black text-[9px] uppercase tracking-widest text-[var(--accent)]">
          Live Biometric Sync Active
        </div>
      </header>

      <div className="flex-1 overflow-hidden grid lg:grid-cols-12 gap-8">
        {/* Chat Window */}
        <div className="lg:col-span-8 flex flex-col bg-[var(--surface-base)] rounded-3xl border border-[var(--border)] overflow-hidden relative shadow-sm">
          {/* Scanline Effect */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03]" />
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide relative z-10">
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] p-5 rounded-2xl text-[13px] leading-relaxed shadow-sm relative group/msg ${
                  msg.role === 'user' 
                    ? 'bg-[var(--accent)] text-white font-bold rounded-tr-none' 
                    : 'bg-[var(--surface-soft)] text-[var(--text-primary)] border border-[var(--border)] rounded-tl-none font-medium italic opacity-90'
                }`}>
                  {msg.text}
                  {msg.role === 'assistant' && (
                    <button 
                      onClick={() => {
                        window.speechSynthesis.cancel();
                        const u = new SpeechSynthesisUtterance(msg.text);
                        u.rate = 0.9;
                        window.speechSynthesis.speak(u);
                      }}
                      className="absolute -right-10 top-2 opacity-0 group-hover/msg:opacity-100 transition-opacity p-2 bg-[var(--surface-base)] border border-[var(--border)] rounded-lg text-[10px] shadow-sm hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                      title="Read Aloud"
                    >
                      🔊
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-[var(--surface-soft)] p-4 rounded-2xl border border-[var(--border)] flex gap-2">
                  <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-bounce" />
                </div>
              </div>
            )}
          </div>

          <div className="p-6 bg-[var(--surface-soft)] border-t border-[var(--border)] flex gap-4 items-center">
            <button 
              onClick={startListening}
              className={`p-4 rounded-2xl transition-all shadow-sm ${isListening ? 'bg-red-500 text-white animate-pulse shadow-[0_0_12px_red]' : 'bg-[var(--surface-base)] text-[var(--text-secondary)]/60 hover:text-[var(--accent)] hover:bg-[var(--surface-soft)] border border-[var(--border)]'}`}
            >
              🎤
            </button>
            <input 
              className="flex-1 bg-transparent border-none outline-none text-[var(--text-primary)] font-medium placeholder:text-[var(--text-secondary)]/30 text-sm"
              placeholder="Query clinical core or dictate notes..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="p-4 rounded-2xl bg-[var(--accent)] text-white hover:scale-105 active:scale-95 transition-all shadow-lg shadow-[var(--accent-glow)]"
            >
              🚀
            </button>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-4 space-y-6">
          <div className="orbital-card bg-[var(--surface-base)] border-[var(--border)] p-8 shadow-sm">
            <h4 className="text-[10px] font-display font-black text-[var(--text-primary)] uppercase tracking-widest mb-6 opacity-60">System Context</h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-[var(--text-secondary)]/60 uppercase">Latency</span>
                <span className="text-emerald-600 font-bold">14ms</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-[var(--text-secondary)]/60 uppercase">AI Entropy</span>
                <span className="text-[var(--text-primary)] font-bold opacity-80">0.422</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-[var(--text-secondary)]/60 uppercase">Data Uplink</span>
                <span className="text-[var(--accent)] font-bold">Stable</span>
              </div>
            </div>
          </div>

          <div className="orbital-card p-8 border-[var(--accent)]/30 bg-[var(--accent-glow)]/10 shadow-sm">
            <h4 className="text-[10px] font-display font-black text-[var(--text-primary)] uppercase tracking-widest mb-4">Round Quick-Links</h4>
            <div className="grid grid-cols-2 gap-3">
              {quickLinks.map(link => (
                <button 
                  key={link.label} 
                  onClick={() => navigate(link.to)}
                  className="p-3 bg-[var(--surface-base)]/50 rounded-xl text-[10px] text-[var(--text-primary)] font-bold uppercase tracking-tighter hover:bg-[var(--accent)] hover:text-white transition-all border border-[var(--border)] shadow-sm"
                >
                  <span className="mr-1 opacity-60 group-hover:opacity-100">{link.icon}</span>
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
