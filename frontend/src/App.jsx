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
const Overview = lazy(() => import('./pages/OverviewPage'));
const Profile = lazy(() => import('./pages/ProfilePage'));
const Settings = lazy(() => import('./pages/SettingsPage'));
const Triage = lazy(() => import('./pages/TriagePage'));
const Assistant = lazy(() => import('./pages/AssistantPage'));
const Notifications = lazy(() => import('./pages/NotificationsPage'));
const LandingPage = lazy(() => import('./pages/LandingPage'));

function PageLoading() {
  return (
    <div className="space-y-4 pt-4 max-w-3xl">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}

function ProtectedRoute({ children, requiredRole, campAllowed = false }) {
  const { token } = useAuth();
  const { role } = useRole();
  const campGuest = localStorage.getItem('retina_skip_auth') === '1';

  if (!token && !(campGuest && campAllowed)) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && role !== requiredRole && !campGuest) {
    return <Navigate to="/" replace />;
  }

  return <Suspense fallback={<PageLoading />}>{children}</Suspense>;
}

function AppContent() {
  const { role } = useRole();
  const { token } = useAuth();
  const [campGuest, setCampGuest] = useState(() => localStorage.getItem('retina_skip_auth') === '1');

  const renderDashboard = () => {
    if (!role) return <RoleSelection />; // Safety fallback
    switch (role) {
      case ROLES.DOCTOR:
        return <Navigate to="/queue" replace />;
      case ROLES.CLINIC:
        return <Navigate to="/screening" replace />;
      case ROLES.PATIENT:
        return <Navigate to="/history" replace />;
      default:
        // Use RoleSelection instead of Login to break the loop
        return <RoleSelection />;
    }
  };

  return (
    <Routes>
      <Route 
        path="/" 
        element={
          !token && !campGuest ? (
            <LandingPage />
          ) : !role ? (
            <RoleSelection onSelect={(r) => { /* handle in RoleContext */ }} />
          ) : (
            renderDashboard()
          )
        } 
      />
      <Route 
        path="/login" 
        element={
          token || campGuest ? (
            <Navigate to="/" replace />
          ) : (
            <LoginPage onGuest={() => setCampGuest(true)} />
          )
        } 
      />
      <Route element={<LayoutShell />}>
        <Route
          path="/screening"
          element={
            <ProtectedRoute requiredRole={ROLES.CLINIC} campAllowed={true}>
              <Screening />
            </ProtectedRoute>
          }
        />
        <Route
          path="/appointments"
          element={
            <ProtectedRoute requiredRole={ROLES.PATIENT}>
              <AppointmentBooking />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute requiredRole={null} campAllowed={true}>
              <History />
            </ProtectedRoute>
          }
        />
        <Route
          path="/results"
          element={
            <ProtectedRoute requiredRole={null} campAllowed={true}>
              <Results />
            </ProtectedRoute>
          }
        />
        <Route
          path="/queue"
          element={
            <ProtectedRoute requiredRole={ROLES.DOCTOR}>
              <PatientQueue />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients/:id"
          element={
            <ProtectedRoute requiredRole={null} campAllowed={true}>
              <CaseView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/overview"
          element={
            <ProtectedRoute requiredRole={null}>
              <Overview />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute requiredRole={null}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute requiredRole={null}>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/triage"
          element={
            <ProtectedRoute requiredRole={ROLES.DOCTOR}>
              <Triage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assistant"
          element={
            <ProtectedRoute requiredRole={ROLES.DOCTOR}>
              <Assistant />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute requiredRole={null}>
              <Notifications />
            </ProtectedRoute>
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
