import React from 'react';
import { Link } from 'react-router-dom';
import {
  MdDashboard,
  MdMap,
  MdWarning,
  MdReport,
  MdMenuBook,
  MdOutlineEco,
  MdOutlineSettings,
  MdHelpOutline,
  MdOutlineShield
} from 'react-icons/md';

const Sidebar = ({ currentPath }) => {
  const mainNav = [
    { path: '/dashboard', icon: <MdDashboard />, label: 'Dashboard' },
    { path: '/map', icon: <MdMap />, label: 'Interactive Map' },
    { path: '/alerts', icon: <MdWarning />, label: 'Field Alerts' },
    { path: '/reports', icon: <MdReport />, label: 'Rapports' },
  ];

  const secondaryNav = [
    { path: '/education', icon: <MdMenuBook />, label: 'Educational' },
    { path: '/settings', icon: <MdOutlineSettings />, label: 'Configuration' },
  ];

  return (
    <aside className="sidebar-premium overflow-y-auto no-scrollbar">
      {/* Brand area */}
      <div className="mb-2">
        <Link to="/" className="flex flex-col gap-1 items-center no-underline group">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform duration-500 py-10">
            <img src="/images/tevaguard-logo.svg" alt="TevaGuard" className="w-20 h-20 object-contain" />
          </div>
          <div className="text-center mt-3">
            <h1 className="text-xl font-black text-foreground tracking-tighter uppercase leading-none font-display">
              TEVA<span className="text-primary">GUARD</span>
            </h1>
            <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.3em] mt-1 ml-1 opacity-60">
              Ecosystem Shield
            </p>
          </div>
        </Link>
      </div>

      {/* Main Navigation */}
      <nav className="flex flex-col gap-8">
        <div>
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 pl-4 opacity-50">
            Main Interface
          </p>
          <div className="space-y-1.5">
            {mainNav.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link-premium ${currentPath === item.path ? 'active' : ''}`}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 pl-4 opacity-50">
            Resources
          </p>
          <div className="space-y-1.5">
            {secondaryNav.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link-premium ${currentPath === item.path ? 'active' : ''}`}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Status Footer Card */}
      <div className="mt-auto">
        <div className="relative p-6 rounded-[2rem] overflow-hidden group">
          {/* Background decorative elements */}
          <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors duration-500"></div>
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-primary/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-primary shadow-sm">
                <MdOutlineShield className="text-lg" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-primary">Secure Node</span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-[10px] font-bold">
                <span className="text-muted-foreground uppercase">Stability</span>
                <span className="text-primary">99.9%</span>
              </div>
              <div className="h-1 w-full bg-primary/10 rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[90%] rounded-full"></div>
              </div>
            </div>

            <button className="w-full mt-5 py-2.5 rounded-xl bg-white text-primary text-[10px] font-black uppercase tracking-widest shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              System Logs
            </button>
          </div>
        </div>

        <p className="text-center text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-6 opacity-40">
          v1.0.48-Beta <br /> 2026 TevaGuard Core
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;