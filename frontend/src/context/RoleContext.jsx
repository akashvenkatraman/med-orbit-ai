import React, { createContext, useContext, useState, useEffect } from 'react';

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
  const [role, setRole] = useState(() => localStorage.getItem('medorbit_role') || null);
  const [user, setUser] = useState({ name: 'Commander Alex' }); // Placeholder user

  // Update CSS variables when role changes
  useEffect(() => {
    if (role) {
      localStorage.setItem('medorbit_role', role);
      const config = ROLE_CONFIGS[role];
      document.documentElement.style.setProperty('--accent', config.accent);
      document.documentElement.style.setProperty('--accent-glow', `${config.accent}14`); // 8% opacity roughly
      document.documentElement.style.setProperty('--accent-border', `${config.accent}26`); // 15% opacity roughly
    }
  }, [role]);

  const logout = () => {
    setRole(null);
    localStorage.removeItem('medorbit_role');
  };

  return (
    <RoleContext.Provider value={{ role, setRole, user, logout, ROLE_CONFIGS }}>
      {children}
    </RoleContext.Provider>
  );
}

export const useRole = () => useContext(RoleContext);
