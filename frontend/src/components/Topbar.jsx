import React, { useState } from 'react';
import {
  MdSearch,
  MdNotifications,
  MdLogout,
  MdOutlineEco,
  MdKeyboardArrowDown
} from 'react-icons/md';

const Topbar = ({ onLogout }) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <header
      className="flex justify-between items-center rounded-[2rem] px-8 py-4 mb-8"
      style={{
        background: 'white',
        border: '1px solid var(--border)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)',
      }}
    >
      {/* Left: Title + Date */}
      <div className="flex gap-4 items-center">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: 'var(--primary)' }}>
          <MdOutlineEco className="text-white text-sm" />
        </div>
        <div className="flex flex-col gap-0.5">
          <h2 className="text-xl font-black font-display tracking-tight m-0"
            style={{ color: 'var(--foreground)' }}>
            System <span style={{ color: 'var(--primary)' }}>Overview</span>
          </h2>

          <p className="text-xs font-semibold m-0"
            style={{ color: 'var(--muted-foreground)' }}>
            {dateStr}
          </p>
        </div>

      </div>

      {/* Right: Search + Actions */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block group">
          <input
            type="text"
            placeholder="Search ecosystems..."
            className="w-64 border rounded-2xl py-2.5 px-4 pl-10 focus:outline-none transition-all text-sm font-medium"
            style={{
              background: 'var(--muted)',
              borderColor: 'var(--border)',
              color: 'var(--foreground)',
            }}
            onFocus={e => {
              e.target.style.background = 'white';
              e.target.style.borderColor = 'var(--primary)';
              e.target.style.boxShadow = '0 0 0 3px rgba(82,133,64,0.1)';
            }}
            onBlur={e => {
              e.target.style.background = 'var(--muted)';
              e.target.style.borderColor = 'var(--border)';
              e.target.style.boxShadow = 'none';
            }}
          />
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-lg"
            style={{ color: 'var(--muted-foreground)' }} />
        </div>

        {/* Live indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-black uppercase tracking-wider"
          style={{ background: 'rgba(82,133,64,0.08)', color: 'var(--primary)' }}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{ background: 'var(--primary)' }}></span>
            <span className="relative inline-flex rounded-full h-2 w-2"
              style={{ background: 'var(--primary)' }}></span>
          </span>
          Live
        </div>

        {/* Notifications */}
        <button
          className="relative w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-200"
          style={{ background: 'var(--muted)', color: 'var(--muted-foreground)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(82,133,64,0.1)'; e.currentTarget.style.color = 'var(--primary)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'var(--muted)'; e.currentTarget.style.color = 'var(--muted-foreground)'; }}
        >
          <MdNotifications className="text-xl" />
          <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
          </span>
        </button>

        {/* Divider */}
        <div className="w-px h-8" style={{ background: 'var(--border)' }}></div>

        {/* User Menu */}
        <div className="relative">
          <button
            className="flex items-center gap-3 p-1.5 pr-3 rounded-2xl transition-all duration-200"
            style={{ background: 'var(--muted)' }}
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(82,133,64,0.08)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--muted)'}
          >
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black shadow"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))' }}>
              DU
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-bold m-0 leading-none mb-0.5" style={{ color: 'var(--foreground)' }}>
                Demo User
              </p>
              <p className="text-[10px] m-0 uppercase tracking-wider leading-none font-semibold"
                style={{ color: 'var(--muted-foreground)' }}>
                Admin
              </p>
            </div>
            <MdKeyboardArrowDown
              className="text-lg transition-transform duration-200"
              style={{
                color: 'var(--muted-foreground)',
                transform: isUserMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)'
              }}
            />
          </button>

          {isUserMenuOpen && (
            <div
              className="absolute right-0 top-14 w-56 p-2 z-50 rounded-2xl"
              style={{
                background: 'white',
                border: '1px solid var(--border)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
              }}
            >
              <div className="p-3 mb-1" style={{ borderBottom: '1px solid var(--border)' }}>
                <p className="text-[10px] font-black uppercase tracking-widest mb-1"
                  style={{ color: 'var(--muted-foreground)' }}>
                  Account
                </p>
                <p className="text-sm font-semibold truncate m-0" style={{ color: 'var(--foreground)' }}>
                  demo@tevaguard.org
                </p>
              </div>
              <button
                onClick={onLogout}
                className="w-full text-left py-2.5 px-3 rounded-xl flex items-center gap-3 font-semibold text-sm transition-colors"
                style={{ color: '#d32f2f' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(211,47,47,0.06)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <MdLogout className="text-lg" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;