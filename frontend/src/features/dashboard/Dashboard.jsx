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
  MdOutlineSpeed
} from 'react-icons/md';

// Import components
import StatCard from '../../components/StatCard.jsx';
import AlertSummary from '../../components/AlertSummary.jsx';
import RecentReports from '../../components/RecentReports.jsx';
import EcosystemMap from '../../components/EcosystemMap.jsx';
import WeatherWidget from '../../components/WeatherWidget.jsx';
import ActivityFeed from '../../components/ActivityFeed.jsx';

// Import API utilities
import { dashboardAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';

const Dashboard = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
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
  const [error, setError] = useState(null);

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
          totalActivities: data.stats.totalActivities || 0,
          trends: data.stats.trends || {
            activeAlerts: 8.5,
            investigators: 4.2,
            reportsSubmitted: 15.3,
            organizations: 2.1,
            totalActivities: 10.0
          }
        });

        setIntel(data.intel || []);
        setAlerts(data.alerts || []);
        setActivities(data.activities || []);
        setLoading(false);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        setError(t('dashboard.error_loading'));
        setLoading(false);

        // Fallback to mock data on error so UI doesn't look empty during development
        setStats({
          activeAlerts: 8,
          investigators: 5,
          reportsSubmitted: 12,
          organizations: 4,
          trends: {
            activeAlerts: 8.5,
            investigators: 4.2,
            reportsSubmitted: 15.3,
            organizations: 2.1
          }
        });
      }
    };

    fetchDashboardData();
  }, [t]);

  if (loading) {
    return (
      <div className="space-y-10 animate-pulse pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => <div key={i} className="h-40 bg-white rounded-3xl border border-border shadow-sm"></div>)}
        </div>
        <div className="h-[500px] bg-white rounded-3xl border border-border"></div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 h-96 bg-white rounded-3xl"></div>
          <div className="lg:col-span-4 h-96 bg-white rounded-3xl"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-10">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
          <MdWarning className="text-4xl text-red-500" />
        </div>
        <h2 className="text-2xl font-black font-display text-foreground mb-2">{t('dashboard.connection_error')}</h2>
        <p className="text-muted-foreground mb-8 max-w-sm">{error}</p>
        <button onClick={() => window.location.reload()}
          className="bg-primary hover:bg-primary-dark text-white font-black uppercase tracking-widest text-xs px-8 py-4 rounded-2xl transition-all shadow-xl shadow-primary/20">
          {t('common.reset')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 lg:space-y-10 pb-20 relative">
      {/* Background Accent Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-5%] left-[-5%] w-[30%] h-[30%] bg-secondary/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* 1. Stats Row */}
      {currentUser?.role === 'admin' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <StatCard title={t('dashboard.stats.total_alerts')} value={stats.activeAlerts} icon={<MdWarning />} link="/alerts" trend={stats.trends.activeAlerts} />
          <StatCard title={t('dashboard.stats.active_members')} value={stats.investigators} icon={<MdOutlineSpeed />} link="/admin/users" trend={stats.trends.investigators} />
          <StatCard title={t('dashboard.stats.nature_reports')} value={stats.reportsSubmitted} icon={<MdOutlineReportProblem />} link="/reports" trend={stats.trends.reportsSubmitted} trendSuffix="%" />
          <StatCard title={t('dashboard.stats.community_groups')} value={`${stats.organizations} ${t('dashboard.stats.groups')}`} icon={<MdPublic />} link="/admin/users" trend={stats.trends.organizations} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          <StatCard title={t('dashboard.stats.total_alerts')} value={stats.activeAlerts} icon={<MdWarning />} link="/alerts" trend={stats.trends.activeAlerts} />
          <StatCard title={t('dashboard.stats.nature_reports')} value={stats.reportsSubmitted} icon={<MdOutlineReportProblem />} link="/reports" trend={stats.trends.reportsSubmitted} trendSuffix="%" />
          <StatCard title={t('dashboard.stats.total_activities')} value={stats.totalActivities} icon={<MdInsights />} link="/activities" trend={stats.trends.totalActivities} />
        </div>
      )}

      {/* 2. Map Section - The "Centerpiece" */}
      <div className="animate-on-scroll">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-4 px-2">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-1.5 h-6 bg-primary rounded-full"></div>
              <h3 className="text-xl lg:text-2xl font-black font-display text-foreground tracking-tight m-0">
                {t('dashboard.map.title')}
              </h3>
            </div>
            <p className="text-[10px] lg:text-xs font-bold text-muted-foreground uppercase tracking-widest pl-4">{t('dashboard.map.subtitle')}</p>
          </div>
          <Link to="/map" className="btn-outline glass px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest no-underline flex items-center gap-2 hover:bg-primary hover:text-white transition-all w-full md:w-auto text-center justify-center">
            {t('dashboard.map.view_full')} <MdChevronRight className="text-base" />
          </Link>
        </div>

        <div className="relative group overflow-hidden rounded-[2.2rem]">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-[2.5rem] opacity-5 group-hover:opacity-15 blur-lg transition duration-1000"></div>
          <div className="relative glass-card p-1.5 h-[350px] lg:h-[520px] rounded-[2.2rem] overflow-hidden border border-border/50 shadow-2xl">
            <EcosystemMap />

            {/* AI Insight Badge */}
            <div className="absolute top-6 right-6 lg:top-10 lg:right-10 z-10 px-3 py-1.5 lg:px-4 lg:py-2.5 rounded-xl lg:rounded-2xl border border-white/20 shadow-xl"
              style={{ background: 'rgba(15,0,33,0.8)', backdropFilter: 'blur(12px)' }}>
              <div className="flex items-center gap-2 lg:gap-3">
                <MdInsights className="text-primary-light text-lg lg:text-xl" />
                <span className="text-[8px] lg:text-[10px] font-black text-white uppercase tracking-widest whitespace-nowrap">{t('dashboard.map.explore')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Operational Section - Row 1: Alerts & Weather */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-8 flex flex-col">
          <div className="flex justify-between items-center mb-6 px-2">
            <h3 className="text-lg lg:text-xl font-black font-display text-foreground tracking-tight flex items-center gap-3 m-0">
              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-500 shadow-sm">
                <MdNotifications className="text-xl lg:text-2xl" />
              </div>
              {t('dashboard.sections.current_alerts')}
            </h3>
            <Link to="/alerts" className="text-primary hover:text-primary-dark font-black text-[10px] uppercase tracking-widest no-underline group flex items-center gap-1">
              {t('dashboard.sections.view_all')} <MdChevronRight className="text-lg group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="flex-1 min-h-[300px] lg:min-h-[400px] max-h-[500px] overflow-y-auto no-scrollbar">
            <AlertSummary initialAlerts={alerts} />
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col mt-4 lg:mt-0">
          <h3 className="text-lg lg:text-xl font-black font-display text-foreground tracking-tight flex items-center gap-3 mb-6 px-2">
            <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-green-50 flex items-center justify-center text-primary shadow-sm">
              <MdWbSunny className="text-xl lg:text-2xl" />
            </div>
            {t('dashboard.sections.environment')}
          </h3>
          <div className="flex-1 h-full min-h-[300px]">
            <WeatherWidget />
          </div>
        </div>
      </div>

      {/* 4. Operational Section - Row 2: Reports & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-8 flex flex-col">
          <div className="flex justify-between items-center mb-6 px-2">
            <h3 className="text-lg lg:text-xl font-black font-display text-foreground tracking-tight flex items-center gap-3 m-0">
              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500 shadow-sm">
                <MdOutlineReportProblem className="text-xl lg:text-2xl" />
              </div>
              {t('dashboard.sections.recent_reports')}
            </h3>
            <Link to="/reports" className="text-primary hover:text-primary-dark font-black text-[10px] uppercase tracking-widest no-underline group flex items-center gap-1">
              {t('dashboard.sections.view_more')} <MdChevronRight className="text-lg group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="flex-1 min-h-[300px] lg:min-h-[400px] max-h-[500px] overflow-y-auto no-scrollbar">
            <RecentReports initialReports={intel} />
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col mt-4 lg:mt-0">
          <h3 className="text-lg lg:text-xl font-black font-display text-foreground tracking-tight flex items-center gap-3 mb-6 px-2">
            <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 shadow-sm">
              <MdInsights className="text-xl lg:text-2xl" />
            </div>
            {t('dashboard.sections.activity')}
          </h3>
          <div className="flex-1 h-full min-h-[300px] lg:min-h-[400px] max-h-[500px] overflow-y-auto no-scrollbar">
            <ActivityFeed initialActivities={activities} />
          </div>
        </div>
      </div>

      {/* 5. Quick Actions Section */}
      <div className="animate-on-scroll">
        <div className="p-6 lg:p-12 rounded-[2.5rem] lg:rounded-[3.5rem] bg-foreground text-white relative overflow-hidden shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none hidden lg:block">
            <MdOutlineSpeed className="text-[12rem]" />
          </div>

          <div className="relative z-10 max-w-lg text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-3 mb-4">
              <div className="w-10 h-10 lg:w-12 lg:h-12 bg-primary/20 rounded-2xl flex items-center justify-center text-primary-light">
                <MdOutlineSpeed className="text-xl lg:text-2xl" />
              </div>
              <h4 className="text-xl lg:text-2xl font-black font-display tracking-tight m-0 uppercase lg:normal-case">{t('dashboard.actions.title')}</h4>
            </div>
            <p className="text-xs lg:text-sm text-white/60 font-medium m-0 leading-relaxed max-w-md mx-auto lg:mx-0">
              {t('dashboard.actions.description')}
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full md:w-auto">
            <Link to="/reports/new" className="bg-white/10 hover:bg-white/20 p-5 lg:p-8 rounded-[2rem] lg:rounded-3xl transition-all no-underline text-center border border-white/5 group hover:-translate-y-1 block">
              <MdOutlineReportProblem className="text-2xl lg:text-3xl mx-auto mb-3 text-primary-light" />
              <div className="text-[9px] lg:text-[11px] font-black uppercase tracking-[0.2em] whitespace-nowrap">{t('dashboard.actions.new_report')}</div>
            </Link>
            <Link to="/alerts" className="bg-white/10 hover:bg-white/20 p-5 lg:p-8 rounded-[2rem] lg:rounded-3xl transition-all no-underline text-center border border-white/5 group hover:-translate-y-1 block">
              <MdWarning className="text-2xl lg:text-3xl mx-auto mb-3 text-red-400" />
              <div className="text-[9px] lg:text-[11px] font-black uppercase tracking-[0.2em] whitespace-nowrap">{t('dashboard.actions.view_alerts')}</div>
            </Link>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;