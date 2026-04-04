import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useRole, ROLES } from '../context/RoleContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { role } = useRole();
  const location = useLocation();

  const navItems = [
    { label: 'DASHBOARD', path: '/overview', roles: [ROLES.DOCTOR, ROLES.CLINIC] },
    { label: 'TRIAGE', path: '/triage', roles: [ROLES.DOCTOR] },
    { label: 'SCREENING', path: '/screening', roles: [ROLES.CLINIC, ROLES.DOCTOR] },
    { label: 'ASSISTANT', path: '/assistant', roles: [ROLES.DOCTOR] },
    { label: 'RECORDS', path: '/history', roles: [ROLES.PATIENT, ROLES.DOCTOR, ROLES.CLINIC] },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-xl border-b border-[var(--border)] z-50 px-6 lg:px-10 flex items-center justify-between">
      <div className="flex items-center gap-12">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-[var(--color-primary)] flex items-center justify-center text-white text-xl shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
             👁️
          </div>
          <span className="text-xl font-display font-black text-[var(--text-primary)] uppercase tracking-tighter italic">Retina Max</span>
        </Link>

        <div className="hidden lg:flex items-center gap-2">
          {navItems.filter(item => !item.roles || item.roles.includes(role)).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-display font-black uppercase tracking-widest transition-all ${
                location.pathname === item.path 
                  ? 'text-[var(--color-primary)] bg-[var(--surface-soft)]' 
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] opacity-60 hover:opacity-100'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-6">
        <Link to="/notifications" className="relative group">
           <div className="p-2.5 rounded-xl border border-[var(--border)] bg-white hover:border-[var(--color-primary)] transition-all">
              <span className="text-lg">🔔</span>
           </div>
           <div className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full border-2 border-white flex items-center justify-center">
              <span className="text-[8px] font-black text-white">3</span>
           </div>
        </Link>

        <div className="h-10 w-[1px] bg-[var(--border)] mx-2" />

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] font-display font-black text-[var(--text-primary)] uppercase tracking-widest leading-none mb-1">{user?.full_name || 'Clinician'}</p>
            <p className="text-[9px] font-medium text-[var(--accent)] uppercase tracking-widest opacity-60 italic">{role}</p>
          </div>
          <Link to="/profile" className="w-10 h-10 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] flex items-center justify-center text-lg hover:border-[var(--color-primary)] transition-all overflow-hidden text-[var(--text-primary)] font-black">
             {user?.full_name?.charAt(0).toUpperCase() || '👤'}
          </Link>
          <button 
            onClick={logout}
            className="p-2.5 rounded-xl border border-rose-500/10 bg-rose-50/50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all text-sm"
            title="Secure Logout"
          >
            ↪
          </button>
        </div>
      </div>
    </nav>
  );
}
