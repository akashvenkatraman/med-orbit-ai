import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useRole, ROLES } from '../context/RoleContext';

const NAV_MAP = {
  [ROLES.PATIENT]: [
    { to: '/', label: 'Health Hub', icon: '🌌' },
    { to: '/symptoms', label: 'Symptom Check', icon: '🩺' },
    { to: '/appointments', label: 'Book Consult', icon: '📅' },
    { to: '/doctors', label: 'Specialists', icon: '👨‍⚕️' },
    { to: '/history', label: 'Medical Log', icon: '📔' },
  ],
  [ROLES.CLINIC]: [
    { to: '/', label: 'Ops Dashboard', icon: '🛰️' },
    { to: '/queue', label: 'Patient Queue', icon: '👥' },
    { to: '/messaging', label: 'Staff Link', icon: '💬' },
  ],
  [ROLES.DOCTOR]: [
    { to: '/', label: 'Case Load', icon: '📋' },
    { to: '/screening', label: 'Diagnostic Hub', icon: '🧠' },
    { to: '/assistant', label: 'AI Assistant', icon: '🤖' },
    { to: '/referral/new', label: 'Referrals', icon: '📄' },
  ],
};

export default function Sidebar() {
  const { role, logout } = useRole();
  const navItems = NAV_MAP[role] || [];

  return (
    <div className="fixed inset-y-0 left-0 w-72 bg-[var(--deep)] border-r border-[var(--border)] flex flex-col z-50">
      <div className="flex flex-col h-full p-8">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent)] flex items-center justify-center text-black text-xl shadow-lg animate-glow-pulse">
            🪐
          </div>
          <div>
            <h1 className="text-lg font-display font-bold text-[var(--text-primary)] tracking-tighter uppercase italic">MedOrbit AI</h1>
            <p className="text-[9px] text-[var(--accent)] uppercase tracking-[0.2em] font-black opacity-80 underline underline-offset-4 decoration-2">STATION CONTROL</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--text-secondary)] font-black mb-6 ml-2 opacity-40">Command Modules</p>
          {navItems.map((item, i) => (
            <motion.div
              key={item.to}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-4 px-5 py-4 rounded-xl text-[13px] font-semibold transition-all duration-300 group ${
                      isActive
                        ? 'bg-[var(--accent)] text-white shadow-lg translate-x-1 ring-4 ring-[var(--accent-glow)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-soft)] hover:text-[var(--accent)]'
                  }`
                }
              >
                <span className="text-lg group-hover:scale-110 transition-transform">{item.icon}</span>
                <span className="tracking-wide uppercase font-display text-[11px]">{item.label}</span>
              </NavLink>
            </motion.div>
          ))}
        </nav>

        <div className="pt-8 border-t border-[var(--border)] space-y-6">
          <div className="p-4 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)]">
            <p className="text-[9px] font-display font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-2 opacity-50">Operational Status</p>
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-[var(--success)] animate-pulse shadow-[0_0_8px_var(--success)]" />
              <span className="text-[11px] text-[var(--text-primary)] font-bold uppercase tracking-tighter">Gravity Core Stable</span>
            </div>
          </div>

          <button 
            onClick={logout}
            className="w-full flex items-center gap-4 px-5 py-3 rounded-xl text-[11px] font-black text-[var(--danger)] uppercase tracking-[0.2em] hover:bg-red-500/10 transition-all border border-red-500/20"
          >
            🔌 De-Orbit session
          </button>
        </div>
      </div>
    </div>
  );
}
