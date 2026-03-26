import React, { useState } from 'react';
import {
  MdSearch,
  MdNotifications,
  MdLogout,
  MdOutlineEco,
  MdKeyboardArrowDown,
  MdPerson
} from 'react-icons/md';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Topbar = ({ onLogout }) => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  // Get initials for profile picture
  const getInitials = (name) => {
    if (!name) return "TU";
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <header className="flex justify-between items-center bg-white border border-border/50 rounded-[1.5rem] lg:rounded-[2.5rem] px-4 py-2.5 lg:px-8 lg:py-4 mb-6 lg:mb-10 sticky top-4 z-[1001] shadow-[0_4px_24px_rgba(0,0,0,0.04)] backdrop-blur-md">
      {/* Left: Title + Date */}
      <div className="flex gap-3 lg:gap-4 items-center">
        <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
          <MdOutlineEco className="text-white text-base lg:text-xl" />
        </div>
        <div className="flex flex-col">
          <h2 className="text-sm lg:text-xl font-black font-display tracking-tight m-0 text-foreground">
            System <span className="text-primary">Overview</span>
          </h2>
          <p className="text-[8px] lg:text-xs font-black uppercase tracking-widest text-muted-foreground opacity-70 m-0">
            {dateStr}
          </p>
        </div>
      </div>

      {/* Right: Search + Actions */}
      <div className="flex items-center gap-2 lg:gap-4">
        {/* Search */}
        <div className="relative hidden md:block group">
          <input
            type="text"
            placeholder="Search ecosystems..."
            className="w-48 lg:w-72 bg-muted/50 border border-border/50 rounded-2xl py-2.5 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all text-[11px] lg:text-sm font-bold"
          />
          <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-muted-foreground group-focus-within:text-primary transition-colors" />
        </div>

        {/* Live indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-primary/5 text-primary text-[9px] lg:text-[10px] font-black uppercase tracking-widest border border-primary/10">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          Live Feed
        </div>

        {/* Notifications */}
        <button className="relative w-9 h-9 lg:w-11 lg:h-11 rounded-xl lg:rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-300 border border-transparent hover:border-primary/20 group">
          <MdNotifications className="text-lg lg:text-xl group-hover:scale-110 transition-transform" />
          <span className="absolute top-2 right-2 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
        </button>

        {/* Divider */}
        <div className="w-px h-6 lg:h-8 bg-border hidden sm:block"></div>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 lg:gap-3 p-1 rounded-xl lg:rounded-2xl bg-muted/50 hover:bg-white transition-all duration-300 border border-transparent hover:border-border/50 group"
          >
            <div className="w-7 h-7 lg:w-9 lg:h-9 rounded-lg lg:rounded-xl flex items-center justify-center text-white text-[10px] lg:text-xs font-black shadow-lg bg-gradient-to-br from-primary to-secondary group-hover:scale-105 transition-transform">
              {getInitials(currentUser?.full_name)}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-black text-foreground m-0 leading-none mb-1">
                {currentUser?.full_name || "Agent"}
              </p>
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none m-0 italic">
                {currentUser?.role || "Observer"}
              </p>
            </div>
            <MdKeyboardArrowDown className={`text-lg text-muted-foreground transition-transform duration-300 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 top-14 w-56 p-2 z-50 rounded-[1.5rem] bg-white border border-border/50 shadow-[0_20px_50px_rgba(0,0,0,0.15)] animate-in fade-in zoom-in duration-200">
              <div className="p-4 mb-1 border-b border-border/50">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1.5 opacity-50">Personnel Context</p>
                <p className="text-xs font-black text-foreground truncate m-0">{currentUser?.email || "Unknown"}</p>
                <p className="text-[9px] font-bold text-primary uppercase tracking-[0.2em] mt-1">{currentUser?.organization || "Independent"}</p>
              </div>
              
              <button
                onClick={() => {
                  setIsUserMenuOpen(false);
                  navigate('/profile');
                }}
                className="w-full text-left py-3 px-4 rounded-xl flex items-center gap-3 font-black text-[10px] uppercase tracking-widest text-foreground hover:bg-muted transition-colors mb-1"
              >
                <MdPerson className="text-lg text-primary" />
                My Profile Profile
              </button>

              <button
                onClick={onLogout}
                className="w-full text-left py-3 px-4 rounded-xl flex items-center gap-3 font-black text-[10px] uppercase tracking-widest text-error hover:bg-error/5 transition-colors"
              >
                <MdLogout className="text-lg" />
                Terminate Session
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;