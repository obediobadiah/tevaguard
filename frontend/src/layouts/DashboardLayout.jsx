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
    <div className="flex flex-col min-h-screen bg-background">
      <Topbar onLogout={logout} />
      
      <div className="flex flex-1">
        <Sidebar currentPath={location.pathname} />
        
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout; 