import React, { useState, useEffect, useRef } from 'react';
import {
  MdSearch,
  MdNotifications,
  MdLogout,
  MdOutlineEco,
  MdKeyboardArrowDown,
  MdPerson,
  MdAccessTime,
  MdTranslate
} from 'react-icons/md';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI } from './../utils/api';

const Topbar = ({ onLogout }) => {
  const { currentUser, updateProfile } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [activities, setActivities] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const notificationsRef = useRef(null);
  const userMenuRef = useRef(null);
  const langMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(event.target)) {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const now = new Date();
  const dateStr = now.toLocaleDateString(i18n.language === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  // Get initials for profile picture
  const getInitials = (name) => {
    if (!name) return "TU";
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };


  const translateDescription = (description) => {
    if (!description) return '';
    const lang = i18n.language || 'en';

    // If it's already a JSON string, parse and return the appropriate language
    if (typeof description === 'string' && description.startsWith('{')) {
      try {
        const parsed = JSON.parse(description);
        if (typeof parsed === 'object') {
          return parsed[lang] || parsed['en'] || Object.values(parsed)[0] || description;
        }
      } catch (e) {
        // If parsing fails, return original
        return description;
      }
    }

    // If it's an object, return the appropriate language
    if (typeof description === 'object') {
      return description[lang] || description['en'] || Object.values(description)[0] || '';
    }

    // For plain strings, return as-is
    return description;
  };



  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await dashboardAPI.getActivities();
        const activityItems = response.data?.items || response.data || [];
        setActivities(activityItems);

        const lastViewed = localStorage.getItem('lastActivityViewedTime');
        if (!lastViewed) {
          setUnreadCount(activityItems.length);
        } else {
          const count = activityItems.filter(act => new Date(act.timestamp) > new Date(lastViewed)).length;
          setUnreadCount(count);
        }
      } catch (err) {
        console.error("Failed to load notifications:", err);
      }
    };
    fetchActivities();

    // Auto refresh interval 
    const interval = setInterval(fetchActivities, 45000);
    return () => clearInterval(interval);
  }, []);

  const handleBellClick = () => {
    setIsNotificationsOpen(!isNotificationsOpen);
    if (!isNotificationsOpen && activities.length > 0) {
      localStorage.setItem('lastActivityViewedTime', new Date().toISOString());
      setUnreadCount(0);
    }
  };

  const changeLanguage = async (lng) => {
    i18n.changeLanguage(lng);
    setIsLangMenuOpen(false);
    // Persist to profile if possible
    if (currentUser) {
      const preferred_language = lng === 'fr' ? 'French' : 'English';
      await updateProfile({ preferred_language });
    }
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
            {t('alerts.system_status_main')} <span className="text-primary">{t('alerts.system_status_sub')}</span>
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
            placeholder={t('common.search')}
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
          {t('common.live')}
        </div>

        {/* Language Switcher */}
        <div className="relative" ref={langMenuRef}>
          <button
            onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
            className="w-9 h-9 lg:w-11 lg:h-11 rounded-xl lg:rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all border border-transparent hover:border-primary/20 group cursor-pointer"
            title={t('common.language')}
          >
            <MdTranslate className="text-lg lg:text-xl group-hover:rotate-12 transition-transform" />
          </button>

          {isLangMenuOpen && (
            <div className="absolute right-0 top-14 w-32 p-1 z-50 rounded-2xl bg-white border border-border/50 shadow-xl animate-in fade-in zoom-in duration-200">
              <button
                onClick={() => changeLanguage('en')}
                className={`w-full text-left py-2 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors ${i18n.language === 'en' ? 'bg-primary text-white' : 'text-foreground hover:bg-muted'}`}
              >
                {t('common.english')}
              </button>
              <button
                onClick={() => changeLanguage('fr')}
                className={`w-full text-left py-2 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors ${i18n.language === 'fr' ? 'bg-primary text-white' : 'text-foreground hover:bg-muted'}`}
              >
                {t('common.french')}
              </button>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={handleBellClick}
            className="relative w-9 h-9 lg:w-11 lg:h-11 rounded-xl lg:rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-300 border border-transparent hover:border-primary/20 group cursor-pointer"
          >
            <MdNotifications className="text-lg lg:text-xl group-hover:scale-110 transition-transform" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-error text-white font-black text-[8px] shadow-sm animate-pulse-slow border-2 border-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Menu */}
          {isNotificationsOpen && (
            <div className="absolute right-0 top-14 w-72 lg:w-[350px] p-2 z-50 rounded-[1.5rem] bg-white border border-border/50 shadow-[0_20px_50px_rgba(0,0,0,0.15)] animate-in fade-in zoom-in duration-200 cursor-default">
              <div className="p-4 mb-1 border-b border-border/50 pb-3 flex items-center justify-between">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground m-0">{t('topbar.latest_updates')}</p>
                <div className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[8px] font-black">{activities.length} {t('common.total')}</div>
              </div>

              <div className="max-h-[300px] overflow-y-auto w-full px-1">
                {activities.slice(0, 5).map(act => (
                  <div key={act.id} className="p-3 mb-1 border-b border-border/30 last:border-0 hover:bg-slate-50 rounded-xl transition-colors text-left flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${act.type === 'alert' ? 'bg-error' : 'bg-primary'}`}></div>
                      <p className="text-[10px] font-black text-foreground uppercase truncate m-0">{translateDescription(act.description)}</p>
                    </div>
                    <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest m-0 flex items-center gap-1.5 pl-3.5 opacity-80"><MdAccessTime /> {new Date(act.timestamp).toLocaleString()}</p>
                  </div>
                ))}
                {activities.length === 0 && (
                  <div className="p-8 text-center text-xs text-muted-foreground font-bold uppercase tracking-widest">{t('topbar.no_updates')}</div>
                )}
              </div>

              <div className="p-2 border-t border-border/50 mt-1">
                <button onClick={() => { setIsNotificationsOpen(false); navigate('/activities'); }} className="w-full text-center py-3 bg-primary/10 text-primary rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all">{t('topbar.view_all_updates')}</button>
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="w-px h-6 lg:h-8 bg-border hidden sm:block"></div>

        {/* User Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 lg:gap-3 p-1 rounded-xl lg:rounded-2xl bg-muted/50 hover:bg-white transition-all duration-300 border border-transparent hover:border-border/50 group"
          >
            <div className="w-7 h-7 lg:w-9 lg:h-9 rounded-lg lg:rounded-xl flex items-center justify-center text-white text-[10px] lg:text-xs font-black shadow-lg bg-gradient-to-br from-primary to-secondary group-hover:scale-105 transition-transform">
              {getInitials(currentUser?.full_name)}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-black text-foreground m-0 leading-none mb-1">
                {currentUser?.full_name || t('common.user')}
              </p>
              <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none m-0 italic">
                {currentUser?.role || t('common.member')}
              </p>
            </div>
            <MdKeyboardArrowDown className={`text-lg text-muted-foreground transition-transform duration-300 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 top-14 w-56 p-2 z-50 rounded-[1.5rem] bg-white border border-border/50 shadow-[0_20px_50px_rgba(0,0,0,0.15)] animate-in fade-in zoom-in duration-200">
              <div className="p-4 mb-1 border-b border-border/50">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1.5 opacity-50">{t('topbar.user_profile')}</p>
                <p className="text-xs font-black text-foreground truncate m-0">{currentUser?.email || t('common.unknown')}</p>
                <p className="text-[9px] font-bold text-primary uppercase tracking-[0.2em] mt-1">{currentUser?.organization || t('common.member')}</p>
              </div>

              <button
                onClick={() => {
                  setIsUserMenuOpen(false);
                  navigate('/profile');
                }}
                className="w-full text-left py-3 px-4 rounded-xl flex items-center gap-3 font-black text-[10px] uppercase tracking-widest text-foreground hover:bg-muted transition-colors mb-1"
              >
                <MdPerson className="text-lg text-primary" />
                {t('common.profile')}
              </button>

              <button
                onClick={onLogout}
                className="w-full text-left py-3 px-4 rounded-xl flex items-center gap-3 font-black text-[10px] uppercase tracking-widest text-error hover:bg-error/5 transition-colors"
              >
                <MdLogout className="text-lg" />
                {t('common.logout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;