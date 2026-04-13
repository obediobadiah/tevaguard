import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MdWarning,
  MdMap,
  MdOutlineReportProblem,
  MdOutlineEco,
  MdNotifications,
  MdChevronRight,
  MdInsights,
  MdWbSunny,
  MdPublic,
  MdRefresh,
  MdOutlineSpeed,
  MdOutlineDashboard,
  MdOutlineFlashOn,
  MdOutlineLocationOn,
  MdTrendingUp,
  MdTrendingDown,
  MdPeopleOutline,
  MdGridView
} from 'react-icons/md';

// Import components
import AlertSummary from '../../components/AlertSummary.jsx';
import RecentReports from '../../components/RecentReports.jsx';
import EcosystemMap from '../../components/EcosystemMap.jsx';
import WeatherWidget from '../../components/WeatherWidget.jsx';
import ActivityFeed from '../../components/ActivityFeed.jsx';

// Import API utilities
import { dashboardAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';

const Dashboard = () => {
  const { t, i18n } = useTranslation();
  const { currentUser, userCountry } = useAuth();
  const [stats, setStats] = useState({
    activeAlerts: 0,
    investigators: 0,
    reportsSubmitted: 0,
    organizations: 0,
    totalActivities: 0,
    trends: {
      activeAlerts: 0,
      investigators: 0,
      reportsSubmitted: 0,
      organizations: 0,
      totalActivities: 0
    }
  });

  const [intel, setIntel] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const getTranslated = (val, langCode = i18n.language?.split('-')[0] || 'en') => {
    if (!val) return '';
    if (typeof val === 'object') return val[langCode] || val['en'] || Object.values(val)[0];
    try {
      const parsed = JSON.parse(val);
      return parsed[langCode] || parsed['en'] || Object.values(parsed)[0];
    } catch { return val; }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await dashboardAPI.getSummary();
        const data = response.data;

        setStats({
          activeAlerts: data.stats.activeAlerts,
          investigators: data.stats.investigators,
          reportsSubmitted: data.stats.reportsSubmitted,
          organizations: data.stats.organizations,
          modules: data.stats.modules || 0,
          totalActivities: data.stats.totalActivities || 0,
          trends: data.stats.trends || {
            activeAlerts: 8.5,
            investigators: 4.2,
            reportsSubmitted: 15.3,
            organizations: 2.1,
            modules: 1.5,
            totalActivities: 10.0
          }
        });

        setIntel(data.intel || []);
        setAlerts(data.alerts || []);
        setActivities(data.activities || []);
        setLoading(false);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [t, i18n.language]);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse pb-12">
        <div className="h-20 w-1/3 bg-slate-100 rounded-2xl mb-8"></div>
        <div className="h-32 bg-slate-50 rounded-[2.5rem] border border-border/50"></div>
        <div className="h-[400px] bg-slate-50 rounded-[2.5rem] border border-border/50"></div>
      </div>
    );
  }

  const statItems = [
    { label: t('dashboard.stats.total_alerts'), value: stats.activeAlerts, icon: <MdNotifications />, trend: stats.trends.activeAlerts, link: '/alerts', color: 'text-red-500', bg: 'bg-red-50' },
    { label: t('dashboard.stats.nature_reports'), value: stats.reportsSubmitted, icon: <MdOutlineReportProblem />, trend: stats.trends.reportsSubmitted, link: '/reports', color: 'text-amber-500', bg: 'bg-amber-50' },
    // Show active members to admins, and community groups to others to keep 4 cards
    currentUser?.role === 'admin'
      ? { label: t('dashboard.stats.active_members', 'Active Members'), value: stats.investigators, icon: <MdPeopleOutline />, trend: stats.trends.investigators, link: '/admin/users', color: 'text-blue-500', bg: 'bg-blue-50' }
      : { label: t('dashboard.stats.total_modules'), value: stats.modules, icon: <MdGridView />, link: '/education', color: 'text-blue-500', bg: 'bg-blue-50' },
    { label: t('dashboard.stats.total_activities'), value: stats.totalActivities, icon: <MdInsights />, trend: stats.trends.totalActivities, link: '/activities', color: 'text-primary', bg: 'bg-primary/5' },
  ].filter(Boolean);

  return (
    <div className="space-y-8 lg:space-y-10 pb-20 relative animate-visible">

      {/* ── 1. MISSION CONTROL HEADER ────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1.5 text-left">
          {/* <div className="flex items-center gap-3">
            <div className="px-2.5 py-0.5 bg-primary/10 border border-primary/20 rounded-lg flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">{t('dashboard.status_online', 'System Live')}</span>
            </div>
            <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-widest leading-none">
              {new Date().toLocaleDateString(i18n.language, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div> */}
          <h1 className="text-3xl lg:text-4xl font-black font-display text-foreground tracking-tighter m-0 leading-tight uppercase">
            {t('dashboard.welcome', 'Hello')}, <span className="text-primary">{currentUser?.full_name?.split(' ')[0] || 'User'}</span>
          </h1>
          <p className="text-[11px] lg:text-xs text-muted-foreground font-black uppercase tracking-wider m-0 opacity-60">
            {t('dashboard.mission_brief')}
          </p>
        </div>

        {userCountry && (
          <div className="bg-white border border-border/30 px-5 py-4 rounded-2xl shadow-sm flex items-center gap-4 group hover:border-primary/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-slate-50 border border-border/40 flex items-center justify-center text-primary text-xl group-hover:scale-110 transition-transform">
              <MdOutlineLocationOn />
            </div>
            <div>
              <p className="text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground mb-0.5">{t('dashboard.monitoring_region', 'Operational Sector')}</p>
              <h4 className="text-sm font-black text-foreground m-0 uppercase tracking-tight">{getTranslated(userCountry.name)}</h4>
            </div>
          </div>
        )}
      </div>

      {/* ── 2. NEW INTELLIGENCE GRID ─────────────────────────────────────────── */}
      <div className="bg-white border border-border/30 rounded-3xl p-1.5 shadow-[0_10px_40px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border/20">
          {statItems.map((stat, i) => (
            <Link key={i} to={stat.link} className="p-5 lg:p-7 no-underline group hover:bg-slate-50/50 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.bg} ${stat.color} w-9 h-9 rounded-lg flex items-center justify-center text-xl group-hover:rotate-12 transition-transform`}>
                  {stat.icon}
                </div>
                {stat.trend !== 0 && stat.trend !== undefined && (
                  <div className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-black ${stat.trend > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                    {stat.trend > 0 ? <MdTrendingUp /> : <MdTrendingDown />}
                    {Math.abs(stat.trend || 0)}%
                  </div>
                )}
              </div>
              <div className="space-y-0.5">
                <div className="text-2xl lg:text-3xl font-black font-display text-foreground tracking-tighter leading-none">{(stat.value ?? 0).toString().padStart(2, '0')}</div>
                <div className="text-[9px] font-black uppercase tracking-[0.1em] text-muted-foreground/60 leading-none">{stat.label}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── 3. CENTERPIECE: DYNAMIC MAP ───────────────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <MdMap className="text-primary text-lg" />
            <h3 className="text-sm font-black text-foreground m-0 uppercase tracking-widest">{t('dashboard.map.title')}</h3>
          </div>
          <Link to="/map" className="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest no-underline flex items-center gap-2 bg-slate-50 text-muted-foreground hover:bg-primary hover:text-white transition-all border border-border/40">
            {t('dashboard.map.view_full')} <MdChevronRight className="text-base" />
          </Link>
        </div>

        <div className="bg-white border border-border/30 rounded-[2.5rem] p-2 shadow-xl relative">
          <div className="h-[400px] lg:h-[500px] rounded-[2rem] overflow-hidden border border-border/10 shadow-inner relative bg-slate-100">
            <EcosystemMap />
          </div>
        </div>
      </div>

      {/* ── 4. ANALYTICS & ACTIVITY HUB ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">

        {/* Left Column: Operational Feed */}
        <div className="lg:col-span-7 space-y-8">
          <section className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-xs font-black text-foreground m-0 uppercase tracking-widest flex items-center gap-2">
                <span className="p-1.5 bg-red-50 text-red-500 rounded-lg"><MdNotifications /></span>
                {t('dashboard.sections.current_alerts')}
              </h3>
            </div>
            <div className="bg-white border border-border/20 rounded-3xl p-2 max-h-[450px] overflow-y-auto no-scrollbar shadow-sm">
              <AlertSummary initialAlerts={alerts} />
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-xs font-black text-foreground m-0 uppercase tracking-widest flex items-center gap-2">
                <span className="p-1.5 bg-amber-50 text-amber-500 rounded-lg"><MdOutlineReportProblem /></span>
                {t('dashboard.sections.recent_reports')}
              </h3>
            </div>
            <div className="bg-white border border-border/20 rounded-3xl p-2 max-h-[450px] overflow-y-auto no-scrollbar shadow-sm">
              <RecentReports initialReports={intel} />
            </div>
          </section>
        </div>

        {/* Right Column: Tactical Intelligence */}
        <div className="lg:col-span-5">
          <section className="space-y-4 h-full flex flex-col">
            <div className="flex items-center justify-between px-2 shrink-0">
              <h3 className="text-xs font-black text-foreground m-0 uppercase tracking-widest flex items-center gap-2">
                <span className="p-1.5 bg-blue-50 text-blue-500 rounded-lg"><MdInsights /></span>
                {t('dashboard.sections.activity')}
              </h3>
            </div>
            <div className="bg-white border border-border/20 rounded-3xl p-2 flex-grow shadow-sm overflow-hidden min-h-[600px] lg:min-h-0 relative">
              <div className="absolute inset-2 overflow-y-auto no-scrollbar">
                <ActivityFeed initialActivities={activities} />
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="pt-10">
        <div className="relative p-10 lg:p-14 rounded-[3rem] bg-slate-950 overflow-hidden shadow-2xl border border-white/5">
          <div className="absolute top-0 right-0 p-16 opacity-[0.03] pointer-events-none rotate-12">
            <MdOutlineFlashOn className="text-[18rem] text-primary" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="max-w-xl text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/20 rounded-full mb-6">
                <span className="w-1 h-1 rounded-full bg-primary animate-pulse" />
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-primary">{t('dashboard.actions.tag', 'Action Protocol')}</span>
              </div>
              <h4 className="text-3xl lg:text-4xl font-black font-display text-white mb-4 uppercase tracking-tight leading-none">{t('dashboard.actions.title')}</h4>
              <p className="text-[11px] lg:text-xs text-white/40 font-bold uppercase tracking-widest leading-relaxed m-0">
                {t('dashboard.actions.description')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full md:w-auto shrink-0">
              <Link to="/reports/new" className="group no-underline p-8 rounded-2xl bg-white/5 hover:bg-primary transition-all duration-500 border border-white/10 flex flex-col items-center gap-4">
                <MdOutlineReportProblem className="text-3xl group-hover:scale-110 transition-transform text-primary group-hover:text-white" />
                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white">{t('dashboard.actions.new_report')}</span>
              </Link>
              <Link to="/alerts" className="group no-underline p-8 rounded-2xl bg-white/5 hover:bg-white/10 transition-all duration-500 border border-white/10 flex flex-col items-center gap-4">
                <MdNotifications className="text-3xl group-hover:scale-110 transition-transform text-red-500" />
                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white">{t('dashboard.actions.view_alerts')}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;