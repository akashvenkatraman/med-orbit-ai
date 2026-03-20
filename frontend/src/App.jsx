import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RoleProvider, useRole, ROLES } from './context/RoleContext';
import { ResultProvider } from './context/ResultContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import RoleSelection from './components/RoleSelection';

import PatientDashboard from './pages/PatientDashboard';
import SymptomChecker from './pages/SymptomChecker';
import AppointmentBooking from './pages/AppointmentBooking';
import Results from './pages/Results';
import History from './pages/History';
import Doctors from './pages/Doctors';

import ClinicDashboard from './pages/ClinicDashboard';
import PatientQueue from './pages/PatientQueue';

import DoctorDashboard from './pages/DoctorDashboard';
import CaseView from './pages/CaseView';
import PrescriptionWriter from './pages/PrescriptionWriter';
import ClinicalAssistant from './pages/ClinicalAssistant';
import StaffMessaging from './pages/StaffMessaging';
import ReferralGenerator from './pages/ReferralGenerator';
import Screening from './pages/Screening';

function AppContent() {
  const { role } = useRole();

  if (!role) {
    return <RoleSelection />;
  }

  const renderDashboard = () => {
    switch (role) {
      case ROLES.PATIENT: return <PatientDashboard />;
      case ROLES.CLINIC: return <ClinicDashboard />;
      case ROLES.DOCTOR: return <DoctorDashboard />;
      default: return <Navigate to="/select-role" />;
    }
  };

  return (
    <div className="relative min-h-screen flex bg-[var(--void)] text-[var(--text-primary)] overflow-x-hidden font-body">
      <Sidebar />

      <div className="flex-1 ml-72 min-h-screen relative z-10 flex flex-col">
        <Navbar />
        <main className="flex-1 p-10 mt-20">
          <Routes>
            <Route path="/" element={renderDashboard()} />
            
            {/* Patient Routes */}
            <Route path="/symptoms" element={<SymptomChecker />} />
            <Route path="/screening" element={<Screening />} />
            <Route path="/appointments" element={<AppointmentBooking />} />
            <Route path="/history" element={<History />} />
            <Route path="/results" element={<Results />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/assistant" element={<ClinicalAssistant />} />
            <Route path="/referral/:id" element={<ReferralGenerator />} />

            {/* Clinic Routes */}
            <Route path="/queue" element={<PatientQueue />} />
            <Route path="/messaging" element={<StaffMessaging />} />
            
            {/* Doctor Routes */}
            <Route path="/patients/:id" element={<CaseView />} />
            <Route path="/prescribe/:id" element={<PrescriptionWriter />} />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="p-8 text-center border-t border-[var(--border)] text-[var(--text-secondary)] text-[10px] font-medium tracking-[0.2em] uppercase">
          © 2026 MEDORBIT AI // ORBITAL CLINICAL INTELLIGENCE
          <div className="mt-2 text-[9px] lowercase font-display italic opacity-60">Elevating Medical Intelligence to Zero-G</div>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <RoleProvider>
        <ResultProvider>
          <AppContent />
        </ResultProvider>
      </RoleProvider>
    </BrowserRouter>
  );
}
