import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, Suspense, lazy } from 'react';
import { RoleProvider, useRole, ROLES } from './context/RoleContext';
import { ResultProvider } from './context/ResultContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import LayoutShell from './components/LayoutShell';
import RoleSelection from './components/RoleSelection';
import LoginPage from './pages/LoginPage';
import { Skeleton } from './components/ui/Skeleton';

const HubDashboard = lazy(() => import('./pages/HubDashboard'));
const AppointmentBooking = lazy(() => import('./pages/AppointmentBooking'));
const Results = lazy(() => import('./pages/Results'));
const History = lazy(() => import('./pages/History'));
const PatientQueue = lazy(() => import('./pages/PatientQueue'));
const CaseView = lazy(() => import('./pages/CaseView'));
const Screening = lazy(() => import('./pages/Screening'));

function PageLoading() {
  return (
    <div className="space-y-4 pt-4 max-w-3xl">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}

function AppContent() {
  const { role } = useRole();
  const { token } = useAuth();
  const [campGuest, setCampGuest] = useState(() => localStorage.getItem('retina_skip_auth') === '1');

  if (!token && !campGuest) {
    return <LoginPage onGuest={() => setCampGuest(true)} />;
  }

  if (!role) {
    return <RoleSelection />;
  }

  const renderDashboard = () => {
    switch (role) {
      case ROLES.PATIENT:
      case ROLES.CLINIC:
      case ROLES.DOCTOR:
        return (
          <Suspense fallback={<PageLoading />}>
            <HubDashboard />
          </Suspense>
        );
      default:
        return <Navigate to="/" replace />;
    }
  };

  return (
    <Routes>
      <Route element={<LayoutShell />}>
        <Route path="/" element={renderDashboard()} />
        <Route
          path="/screening"
          element={
            <Suspense fallback={<PageLoading />}>
              <Screening />
            </Suspense>
          }
        />
        <Route
          path="/appointments"
          element={
            <Suspense fallback={<PageLoading />}>
              <AppointmentBooking />
            </Suspense>
          }
        />
        <Route
          path="/history"
          element={
            <Suspense fallback={<PageLoading />}>
              <History />
            </Suspense>
          }
        />
        <Route
          path="/results"
          element={
            <Suspense fallback={<PageLoading />}>
              <Results />
            </Suspense>
          }
        />
        <Route
          path="/queue"
          element={
            <Suspense fallback={<PageLoading />}>
              <PatientQueue />
            </Suspense>
          }
        />
        <Route
          path="/patients/:id"
          element={
            <Suspense fallback={<PageLoading />}>
              <CaseView />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RoleProvider>
          <ResultProvider>
            <AppContent />
          </ResultProvider>
        </RoleProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
