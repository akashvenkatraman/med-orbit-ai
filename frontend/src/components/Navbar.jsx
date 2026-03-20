import { useRole, ROLE_CONFIGS } from '../context/RoleContext';
import { motion } from 'framer-motion';

export default function Navbar() {
  const { role, user } = useRole();
  const config = ROLE_CONFIGS[role];

  return (
    <nav className="fixed top-0 right-0 left-72 z-40 bg-[var(--deep)]/80 border-b border-[var(--border)] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-10 py-5 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <p className="text-[10px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] opacity-60">Current Protocol</p>
            <div className="flex items-center gap-2">
              <span className="text-xl">{config?.icon}</span>
              <p className="text-sm font-display font-bold text-[var(--text-primary)] uppercase tracking-wider">{config?.tagline}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="flex items-center gap-4 px-6 py-2 rounded-full bg-[var(--surface-soft)] border border-[var(--border)] shadow-sm">
            <div className="text-right">
              <p className="text-[9px] font-display font-black text-[var(--accent)] uppercase tracking-widest">{config?.name} ACCESS</p>
              <p className="text-[12px] font-bold text-[var(--text-primary)] tracking-tight">{user.name}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[var(--void)] to-[var(--accent)] flex items-center justify-center border border-[var(--accent-border)] text-lg shadow-lg">
              👨‍🚀
            </div>
          </div>

          <div className="relative group cursor-pointer">
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [1, 0.4, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]"
            />
            <div className="absolute top-full right-0 mt-2 p-3 bg-[var(--deep)] border border-[var(--border)] rounded-xl opacity-0 group-hover:opacity-100 transition-opacity shadow-xl whitespace-nowrap z-50 pointer-events-none">
              <p className="text-[9px] font-display font-black text-[var(--text-primary)] uppercase tracking-widest">Orbital Link Status: Optimal</p>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
