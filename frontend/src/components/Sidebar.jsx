import React from 'react';
import { Link } from 'react-router-dom';
import { 
  MdDashboard, 
  MdMap, 
  MdWarning, 
  MdOutlineReportProblem, 
  MdMenuBook 
} from 'react-icons/md';

const Sidebar = ({ currentPath }) => {
  const navItems = [
    { path: '/dashboard', icon: <MdDashboard className="w-5 h-5" />, label: 'Dashboard' },
    { path: '/map', icon: <MdMap className="w-5 h-5" />, label: 'Interactive Map' },
    { path: '/alerts', icon: <MdWarning className="w-5 h-5" />, label: 'Alerts' },
    { path: '/reports', icon: <MdOutlineReportProblem className="w-5 h-5" />, label: 'Report Threats' },
    { path: '/education', icon: <MdMenuBook className="w-5 h-5" />, label: 'Education' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-border h-screen sticky top-16 flex flex-col">
      <nav className="flex-1 py-5">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path} className="px-0">
              <Link
                to={item.path}
                className={`flex items-center px-4 py-2 transition-colors ${
                  currentPath === item.path 
                    ? 'bg-primary/10 text-primary font-medium' 
                    : 'text-text hover:bg-background hover:text-primary'
                }`}
              >
                <span className="mr-3">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center mb-2">
          <img src="/images/tevaguard-logo.svg" alt="TevaGuard Logo" className="h-6 mr-2" />
          <span className="text-sm font-bold uppercase font-bold leading-tight">TEVAGUARD</span>
        </div>
        <div className="text-xs text-text-light">
          <p className="mb-1">Version 0.1.0</p>
          <p>Defending Nature Through Open Data</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar; 