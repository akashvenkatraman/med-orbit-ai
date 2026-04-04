import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const RoleContext = createContext();

export const ROLES = {
  PATIENT: 'patient',
  CLINIC: 'clinic',
  DOCTOR: 'doctor',
};

export const ROLE_CONFIGS = {
  [ROLES.PATIENT]: {
    name: 'Patient',
    accent: '#059669', // Emerald-600
    icon: '👤',
    tagline: 'Personal Health Guardian',
  },
  [ROLES.CLINIC]: {
    name: 'Clinic',
    accent: '#2563EB', // Blue-600
    icon: '🏥',
    tagline: 'Orbital Operations Center',
  },
  [ROLES.DOCTOR]: {
    name: 'Doctor',
    accent: '#7C3AED', // Violet-600
    icon: '👨‍⚕️',
    tagline: 'Clinical Intelligence Command',
  },
};

export function RoleProvider({ children }) {
  const { user: authProfile } = useAuth();
  const [role, setRole] = useState(() => localStorage.getItem('medorbit_role') || null);
  const [user, setUser] = useState(() => ({
    name: authProfile?.full_name || authProfile?.email || 'Guest Camp',
  }));

  useEffect(() => {
    if (authProfile?.full_name || authProfile?.email) {
      setUser({ name: authProfile.full_name || authProfile.email });
    }
    // Auto-set role from auth profile if available
    if (authProfile?.role && Object.values(ROLES).includes(authProfile.role)) {
      setRole(authProfile.role);
    }
  }, [authProfile]);

  // Update CSS variables when role changes
  useEffect(() => {
    if (role) {
      localStorage.setItem('medorbit_role', role);
      const config = ROLE_CONFIGS[role];
      if (config) {
        document.documentElement.style.setProperty('--accent', config.accent);
        document.documentElement.style.setProperty('--accent-glow', `${config.accent}14`);
        document.documentElement.style.setProperty('--accent-border', `${config.accent}26`);
      } else {
        // Handle invalid role (e.g. from previous version)
        setRole(null);
        localStorage.removeItem('medorbit_role');
      }
    }
  }, [role]);

  const logout = () => {
    setRole(null);
    localStorage.removeItem('medorbit_role');
  };

  const syncRole = (newRole) => {
    if (Object.values(ROLES).includes(newRole)) {
      setRole(newRole);
      localStorage.setItem('medorbit_role', newRole);
    }
  };

  return (
    <RoleContext.Provider value={{ role, setRole: syncRole, user, logout, ROLE_CONFIGS }}>
      {children}
    </RoleContext.Provider>
  );
}

export const useRole = () => useContext(RoleContext);
