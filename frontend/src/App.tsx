import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import VehiclesPage from './pages/VehiclesPage';
import DriversPage from './pages/DriversPage';
import ActiveToursPage from './pages/ActiveToursPage';
import TourProgramsPage from './pages/TourProgramsPage';
import GuestsPage from './pages/GuestsPage';
import RentalsPage from './pages/RentalsPage';
import HotelsPage from './pages/HotelsPage';
import InternationalToursPage from './pages/InternationalToursPage';
import ReportsPage from './pages/ReportsPage';
import UsersPage from './pages/UsersPage';
import PermissionsPage from './pages/PermissionsPage';
import ActivityLogsPage from './pages/ActivityLogsPage';
import DriverDashboard from './pages/DriverDashboard';
import { theme } from './theme';

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: theme.colors.background }}>
      <div className="desktop-sidebar" style={{ width: '260px', minWidth: '260px', display: 'none' }}>
        <Sidebar />
      </div>
      {sidebarOpen && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: theme.colors.overlay, zIndex: theme.zIndex.modal, display: 'flex',
          }}
          onClick={() => setSidebarOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ width: '260px' }}>
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Header onMenuClick={() => setSidebarOpen(true)} title="Turizm ERP Yönetim Paneli" />
        <main style={{ flex: 1, padding: theme.spacing.lg, overflow: 'auto', backgroundColor: theme.colors.background }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/vehicles" element={<VehiclesPage />} />
            <Route path="/active-tours" element={<ActiveToursPage />} />
            <Route path="/tour-programs" element={<TourProgramsPage />} />
            <Route path="/guests" element={<GuestsPage />} />
            <Route path="/drivers" element={<DriversPage />} />
            <Route path="/rentals" element={<RentalsPage />} />
            <Route path="/rentals/active" element={<RentalsPage />} />
            <Route path="/hotel" element={<HotelsPage />} />
            <Route path="/tour" element={<InternationalToursPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/permissions" element={<PermissionsPage />} />
            <Route path="/activity-logs" element={<ActivityLogsPage />} />
          </Routes>
        </main>
      </div>
      <style>{`
        @media (min-width: 768px) { .desktop-sidebar { display: block !important; } }
      `}</style>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/driver"
            element={
              <ProtectedRoute>
                <DriverDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AppContent />
              </ProtectedRoute>
            }
          />
        </Routes>
        <Toaster richColors position="bottom-right" />
      </AuthProvider>
    </Router>
  );
}

export default App;
