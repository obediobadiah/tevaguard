import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Pages
import LandingPage from './pages/LandingPage.jsx';
import NotFound from './pages/NotFound.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';

// Features
import Dashboard from './features/dashboard/Dashboard.jsx';
import Map from './features/map/Map.jsx';
import Reports from './features/reports/Reports.jsx';
import ReportForm from './features/reports/ReportForm.jsx';
import ReportDetails from './features/reports/ReportDetails.jsx';
import Alerts from './features/alerts/Alerts.jsx';
import DeclareAlert from './features/alerts/DeclareAlert.jsx';
import AlertDetails from './features/alerts/AlertDetails.jsx';
import Education from './features/education/Education.jsx';
import StoryDetail from './features/education/StoryDetail.jsx';
import StoryForm from './features/education/StoryForm.jsx';
import EducationManagement from './pages/admin/EducationManagement.jsx';
import Profile from './features/profile/Profile.jsx';
import UserManagement from './pages/admin/UserManagement.jsx';
import UserDetail from './pages/admin/UserDetail.jsx';
import CountryManagement from './pages/admin/CountryManagement.jsx';
import Activities from './pages/Activities.jsx';
import AIAssistant from './features/assistant/AIAssistant.jsx';

// Layouts
import DashboardLayout from './layouts/DashboardLayout.jsx';

// Auth Context
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx';
import { ToastProvider } from './contexts/ToastContext.jsx';

// Admin Protected Route Component
const AdminRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/map"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Map />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/alerts"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Alerts />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/alerts/new"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <DeclareAlert />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/alerts/edit/:id"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <DeclareAlert />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/alerts/:id"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <AlertDetails />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Reports />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports/new"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <ReportForm />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports/edit/:id"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <ReportForm />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports/:id"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <ReportDetails />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/education"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Education />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/education/story/:id"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <StoryDetail />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/education"
        element={
          <AdminRoute>
            <DashboardLayout>
              <EducationManagement />
            </DashboardLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/education/new"
        element={
          <AdminRoute>
            <DashboardLayout>
              <StoryForm />
            </DashboardLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/education/edit/:id"
        element={
          <AdminRoute>
            <DashboardLayout>
              <StoryForm />
            </DashboardLayout>
          </AdminRoute>
        }
      />

      <Route
        path="/activities"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Activities />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/assistant"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <AIAssistant />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Profile />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <AdminRoute>
            <DashboardLayout>
              <UserManagement />
            </DashboardLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/users/:userId"
        element={
          <AdminRoute>
            <DashboardLayout>
              <UserDetail />
            </DashboardLayout>
          </AdminRoute>
        }
      />

      <Route
        path="/admin/countries"
        element={
          <AdminRoute>
            <DashboardLayout>
              <CountryManagement />
            </DashboardLayout>
          </AdminRoute>
        }
      />

      {/* 404 route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </AuthProvider>
  );
}

export default App; 