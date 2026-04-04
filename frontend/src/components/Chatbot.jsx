import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I'm MedOrbit AI. How can I assist you with your eye health or diabetic retinopathy questions today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const token = localStorage.getItem('retina_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(`${API}/chatbot`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          messages: newMessages,
          role: 'patient',
          language: navigator.language?.startsWith('ta') ? 'ta' : navigator.language?.startsWith('hi') ? 'hi' : 'en',
        }),
      });

      const data = await response.json();
      const assistantMessage = { role: 'assistant', content: data.response };
      setMessages([...newMessages, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages([...newMessages, { role: 'assistant', content: "I'm sorry, I'm having trouble connecting to the clinical engine. Please try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-96 h-[500px] bg-[var(--surface-base)] rounded-3xl border border-[var(--border)] shadow-2xl flex flex-col overflow-hidden animate-glow"
          >
            {/* Header */}
            <header className="p-5 border-b border-[var(--border)] bg-[var(--surface-soft)] flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-white text-xs font-bold">
                  MO
                </div>
                <div>
                  <h3 className="text-sm font-display font-bold text-[var(--text-primary)] leading-none mb-1">MedOrbit AI</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider font-bold opacity-60">Clinical Core Online</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-[var(--surface-base)] rounded-xl transition-colors text-[var(--text-secondary)]"
              >
                ✕
              </button>
            </header>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide"
            >
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl text-[13px] leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-[var(--accent)] text-white font-bold rounded-tr-none shadow-lg' 
                      : 'bg-[var(--surface-soft)] text-[var(--text-primary)] border border-[var(--border)] rounded-tl-none font-medium italic'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-[var(--surface-soft)] p-3 rounded-2xl border border-[var(--border)] flex gap-1.5">
                    <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-bounce" />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 bg-[var(--surface-soft)] border-t border-[var(--border)]">
              <div className="relative flex items-center bg-[var(--surface-base)] rounded-2xl border border-[var(--border)] pr-2 focus-within:border-[var(--accent)] transition-all overflow-hidden">
                <input 
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask any eye health question..."
                  className="w-full p-4 bg-transparent outline-none text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/30"
                />
                <button 
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  className="w-10 h-10 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                >
                  🚀
                </button>
              </div>
              <p className="text-[9px] text-center mt-3 text-[var(--text-secondary)]/40 font-bold uppercase tracking-widest">
                AI can make mistakes. Consult a Specialist.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-[var(--accent)] text-white shadow-2xl flex items-center justify-center text-2xl relative animate-pulse-glow group"
      >
        <div className="absolute inset-0 rounded-full bg-[var(--accent)] opacity-40 animate-ping group-hover:block hidden" />
        {isOpen ? '✕' : '💬'}
      </motion.button>

      <style jsx>{`
        .animate-pulse-glow {
          box-shadow: 0 0 20px rgba(var(--accent-rgb), 0.4);
        }
        .animate-glow {
          box-shadow: 0 10px 40px -10px rgba(0,0,0,0.3), 0 0 20px rgba(var(--accent-rgb), 0.1);
        }
        @keyframes glow {
          0% { box-shadow: 0 0 15px rgba(var(--accent-rgb), 0.3); }
          50% { box-shadow: 0 0 25px rgba(var(--accent-rgb), 0.5); }
          100% { box-shadow: 0 0 15px rgba(var(--accent-rgb), 0.3); }
        }
      `}</style>
    </div>
  );
}
