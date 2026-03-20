import { useRole, ROLES, ROLE_CONFIGS } from '../context/RoleContext';
import { motion } from 'framer-motion';

export default function RoleSelection() {
  const { setRole } = useRole();

  const handleSelect = (roleKey) => {
    setRole(roleKey);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--void)] p-6 overflow-hidden">
      {/* Background star field handled by body::before */}
      
      <div className="max-w-6xl w-full space-y-16 animate-materialize">
        <header className="text-center space-y-4">
          <h1 className="text-6xl font-display font-black tracking-tighter text-[var(--text-primary)] uppercase italic">
            Med<span className="text-[var(--clinic)]">Orbit</span> AI
          </h1>
          <p className="text-[var(--text-secondary)] font-body tracking-[0.4em] uppercase text-xs font-black opacity-60">
            Orbital Intelligence Selection Module
          </p>
        </header>

        <div className="grid md:grid-cols-3 gap-8">
          {Object.entries(ROLE_CONFIGS).map(([key, config], index) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
              onClick={() => handleSelect(key)}
              className="group relative cursor-pointer"
            >
              {/* Orbital Ring (animated on hover) */}
              <div className="absolute inset-0 border border-white/5 rounded-2xl group-hover:border-[var(--accent)] group-hover:scale-110 transition-all duration-700 pointer-events-none" 
                   style={{ '--accent': config.accent }} />
              
              <div className="orbital-card h-full flex flex-col items-center text-center p-10 space-y-6 hover:animate-levelitate group-hover:border-[var(--accent)]"
                   style={{ '--accent': config.accent, '--accent-glow': `${config.accent}1F`, '--accent-border': `${config.accent}33` }}>
                <div className="text-6xl mb-4 group-hover:scale-125 transition-transform duration-500">
                  {config.icon}
                </div>
                <div>
                  <h3 className="text-2xl font-display font-bold text-[var(--text-primary)] uppercase tracking-tight">
                    {config.name}
                  </h3>
                  <p className="text-[10px] text-[var(--text-secondary)] font-body uppercase tracking-[0.2em] mt-2 group-hover:text-[var(--accent)]">
                    {config.tagline}
                  </p>
                </div>
                
                <div className="w-full pt-4 border-t border-[var(--border)]">
                  <button 
                    className="btn-primary w-full text-xs uppercase tracking-[0.2em] group-hover:scale-105 transition-transform"
                    style={{ backgroundColor: config.accent }}
                  >
                    Initialize Session
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <footer className="text-center pt-10">
          <p className="text-[10px] text-[var(--text-secondary)] font-display uppercase tracking-[0.5em] opacity-30">
            SYSTEM CLOCK: {new Date().toLocaleTimeString()} // ORBIT: NEBULA-01
          </p>
        </footer>
      </div>
    </div>
  );
}
