import React, { useState, useEffect } from 'react';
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
import Alerts from './features/alerts/Alerts.jsx';
import Education from './features/education/Education.jsx';

// Layouts
import DashboardLayout from './layouts/DashboardLayout.jsx';

// Auth Context
import { AuthProvider } from './contexts/AuthContext.jsx';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if user is authenticated (simplified for demo)
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  // For demo purposes, allow login without real auth
  const login = () => {
    localStorage.setItem('auth_token', 'demo_token');
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setIsAuthenticated(false);
  };

  return (
    <AuthProvider value={{ isAuthenticated, login, logout }}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected routes */}
        <Route 
          path="/dashboard" 
          element={
            isAuthenticated ? 
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout> : 
            <Navigate to="/login" replace />
          } 
        />
        <Route 
          path="/map" 
          element={
            isAuthenticated ? 
            <DashboardLayout>
              <Map />
            </DashboardLayout> : 
            <Navigate to="/login" replace />
          } 
        />
        <Route 
          path="/alerts" 
          element={
            isAuthenticated ? 
            <DashboardLayout>
              <Alerts />
            </DashboardLayout> : 
            <Navigate to="/login" replace />
          } 
        />
        <Route 
          path="/reports" 
          element={
            isAuthenticated ? 
            <DashboardLayout>
              <Reports />
            </DashboardLayout> : 
            <Navigate to="/login" replace />
          } 
        />
        <Route 
          path="/reports/new" 
          element={
            isAuthenticated ? 
            <DashboardLayout>
              <ReportForm />
            </DashboardLayout> : 
            <Navigate to="/login" replace />
          } 
        />
        <Route 
          path="/education" 
          element={
            isAuthenticated ? 
            <DashboardLayout>
              <Education />
            </DashboardLayout> : 
            <Navigate to="/login" replace />
          } 
        />
        
        {/* 404 route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}

export default App; 