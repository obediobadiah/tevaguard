import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

// Import components
import Topbar from '../components/Topbar.jsx';
import Sidebar from '../components/Sidebar.jsx';

const DashboardLayout = ({ children }) => {
  const { logout } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar currentPath={location.pathname} />

      <div className="dashboard-main">
        <Topbar onLogout={logout} />

        <main className="mt-8 animate-visible">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout; 