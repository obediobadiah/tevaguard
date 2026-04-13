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
  MdOutlineShield,
  MdPublic,
  MdOutlineSchool,
  MdAutoAwesome
} from 'react-icons/md';

import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = ({ currentPath }) => {
  const { currentUser } = useAuth();
  const { t } = useTranslation();
  const role = currentUser?.role || 'observer';

  const fullNav = [
    { path: '/dashboard', icon: <MdDashboard />, label: t('common.dashboard'), roles: ['admin', 'investigator', 'observer'] },
    { path: '/map', icon: <MdMap />, label: t('common.zones'), roles: ['admin', 'investigator', 'observer'] },
    { path: '/alerts', icon: <MdWarning />, label: t('common.alerts'), roles: ['admin', 'investigator', 'observer'] },
    { path: '/reports', icon: <MdReport />, label: t('common.reports'), roles: ['admin', 'investigator', 'observer'] },
    { path: '/assistant', icon: <MdAutoAwesome />, label: t('assistant.nav_label', 'AI Assistant'), roles: ['admin', 'investigator', 'observer'] },
  ];

  const mainNav = fullNav.filter(item => item.roles.includes(role));

  const secondaryNav = [
    { path: '/admin/users', icon: <MdOutlineShield />, label: t('common.profile'), roles: ['admin'] },
    { path: '/admin/countries', icon: <MdPublic />, label: t('common.country'), roles: ['admin'] },
    { path: '/admin/education', icon: <MdOutlineSchool />, label: t('education.manage_nav', 'Education'), roles: ['admin'] },
    { path: '/education', icon: <MdMenuBook />, label: t('common.welcome'), roles: ['admin', 'investigator', 'observer'] },
  ];

  const secondNav = secondaryNav.filter(item => item.roles.includes(role));

  return (
    <aside className="sidebar-premium overflow-y-auto no-scrollbar">
      {/* Brand area - Hidden on mobile/tablet */}
      <div className="mb-6 hidden lg:block">
        <Link to="/" className="flex flex-col gap-2 items-center no-underline group">
          <div className="w-16 h-16 rounded-[2rem] bg-white shadow-xl flex items-center justify-center group-hover:scale-105 group-hover:shadow-primary/20 transition-all duration-500 border border-primary/5">
            <img src="/images/tevaguard-logo.svg" alt="TevaGuard" className="w-10 h-10 object-contain" />
          </div>
          <div className="text-center mt-2">
            <h1 className="text-xl font-black text-foreground tracking-tighter uppercase leading-none font-display">
              TEVA<span className="text-primary italic">GUARD</span>
            </h1>
            <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.4em] mt-1.5 ml-1 opacity-50">
              {t('sidebar.tagline')}
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col lg:gap-8 w-full">
        <div className="w-full">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 pl-4 opacity-40 hidden lg:block">
            {t('sidebar.main_menu')}
          </p>
          {/* Mobile view merged for bottom bar */}
          <div className="flex lg:hidden w-full px-2 justify-start sm:justify-center items-center overflow-x-auto gap-1 sm:gap-2 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {[...mainNav, ...secondNav].map((item) => {
              const isActive = currentPath === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center justify-center min-w-[4.5rem] py-2 px-1 rounded-xl transition-all duration-300 relative overflow-hidden group flex-shrink-0 snap-center ${isActive
                    ? 'text-white shadow-lg shadow-primary/30 bg-nature-gradient-solid'
                    : 'text-muted-foreground hover:text-foreground hover:bg-slate-500/10'
                    }`}
                  title={item.label}
                >
                  <span className={`text-[22px] relative z-10 transition-transform duration-300 mb-1 ${isActive ? 'scale-110 drop-shadow-md' : 'group-hover:scale-110'}`}>
                    {item.icon}
                  </span>

                  <span className={`text-[10px] sm:text-[11px] leading-none tracking-wide whitespace-nowrap relative z-10 ${isActive ? 'font-black' : 'font-medium'}`}>
                    {item.label}
                  </span>

                  {isActive && (
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-white/20 blur-xl animate-pulse-soft rounded-full"></div>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Desktop view */}
          <div className="hidden lg:flex flex-col space-y-1.5 w-full">
            {mainNav.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link-premium group relative ${currentPath === item.path ? 'active' : ''}`}
                title={item.label}
              >
                <span className="text-xl relative z-10 transition-transform group-hover:scale-110">{item.icon}</span>
                <span className="relative z-10">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Desktop view - Extra section */}
        <div className="w-full hidden lg:block">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 pl-4 opacity-40">
            {t('sidebar.more')}
          </p>
          <div className="space-y-1.5">
            {secondNav.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link-premium group ${currentPath === item.path ? 'active' : ''}`}
              >
                <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
                <span className="font-bold">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Status Footer - Hidden on mobile */}
      <div className="mt-auto hidden lg:block pt-6">
        <div className="relative p-6 rounded-[2.5rem] bg-slate-900 overflow-hidden group border border-white/5">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-primary/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20">
                <MdOutlineShield className="text-lg" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-white block">{t('sidebar.status')}</span>
                <span className="text-[8px] font-bold text-primary uppercase">{t('sidebar.online')}</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-[10px] font-black">
                <span className="text-white/40 uppercase tracking-widest">{t('sidebar.health')}</span>
                <span className="text-primary">99.9%</span>
              </div>
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[94%] rounded-full shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)]"></div>
              </div>
            </div>

            <Link to="/settings" className="w-full mt-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white text-[9px] font-black uppercase tracking-[0.2em] border border-white/10 transition-all text-center block no-underline">
              {t('common.settings')}
            </Link>
          </div>
        </div>

        <p className="text-center text-[8px] font-black text-muted-foreground uppercase tracking-[0.3em] mt-8 opacity-40">
          v1.0.48-Beta <br /> TevaGuard
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;