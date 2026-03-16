import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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

const Dashboard = () => {
  const [stats, setStats] = useState({
    activeAlerts: 0,
    monitoredAreas: 0,
    reportsSubmitted: 0,
    ecosystemsProtected: 0,
    trends: {
      activeAlerts: 0,
      monitoredAreas: 0,
      reportsSubmitted: 0,
      ecosystemsProtected: 0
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
          monitoredAreas: data.stats.monitoredAreas,
          reportsSubmitted: data.stats.reportsSubmitted,
          ecosystemsProtected: data.stats.ecosystemsProtected,
          trends: data.stats.trends || {
            activeAlerts: 8.5,
            monitoredAreas: 2.1,
            reportsSubmitted: 15.3,
            ecosystemsProtected: 4.2
          }
        });

        setIntel(data.intel || []);
        setAlerts(data.alerts || []);
        setActivities(data.activities || []);
        setLoading(false);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        setError('Failed to load dashboard data. Please check your connection.');
        setLoading(false);

        // Fallback to mock data on error so UI doesn't look empty during development
        setStats({
          activeAlerts: 8,
          monitoredAreas: 5,
          reportsSubmitted: 12,
          ecosystemsProtected: 4,
          trends: {
            activeAlerts: 8.5,
            monitoredAreas: 2.1,
            reportsSubmitted: 15.3,
            ecosystemsProtected: 4.2
          }
        });
      }
    };

    fetchDashboardData();
  }, []);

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
        <h2 className="text-2xl font-black font-display text-foreground mb-2">Sync Interrupted</h2>
        <p className="text-muted-foreground mb-8 max-w-sm">{error}</p>
        <button onClick={() => window.location.reload()}
          className="bg-primary hover:bg-primary-dark text-white font-black uppercase tracking-widest text-xs px-8 py-4 rounded-2xl transition-all shadow-xl shadow-primary/20">
          Re-establish Connection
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <StatCard title="Total Alerts" value={stats.activeAlerts} icon={<MdWarning />} link="/alerts" trend={stats.trends.activeAlerts} />
        <StatCard title="Protected" value={stats.monitoredAreas} icon={<MdPublic />} link="/map" trend={stats.trends.monitoredAreas} />
        <StatCard title="Field Intel" value={stats.reportsSubmitted} icon={<MdOutlineReportProblem />} link="/reports" trend={stats.trends.reportsSubmitted} />
        <StatCard title="Vitality" value={`${stats.ecosystemsProtected} Biomes`} icon={<MdOutlineEco />} link="/education" trend={stats.trends.ecosystemsProtected} />
      </div>

      {/* 2. Map Section - The "Centerpiece" */}
      <div className="animate-on-scroll">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-4 px-2">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-1.5 h-6 bg-primary rounded-full"></div>
              <h3 className="text-xl lg:text-2xl font-black font-display text-foreground tracking-tight m-0">
                Planetary <span className="text-primary">Watch</span>
              </h3>
            </div>
            <p className="text-[10px] lg:text-xs font-bold text-muted-foreground uppercase tracking-widest pl-4">Live Satellite Stream & AI Analysis</p>
          </div>
          <Link to="/map" className="btn-outline glass px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest no-underline flex items-center gap-2 hover:bg-primary hover:text-white transition-all w-full md:w-auto text-center justify-center">
            Open Advanced Interface <MdChevronRight className="text-base" />
          </Link>
        </div>

        <div className="relative group overflow-hidden rounded-[2.2rem]">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-[2.5rem] opacity-5 group-hover:opacity-15 blur-lg transition duration-1000"></div>
          <div className="relative glass-card p-1.5 h-[350px] lg:h-[520px] rounded-[2.2rem] overflow-hidden border border-border/50 shadow-2xl">
            <EcosystemMap />

            {/* Status Overlay - Hidden on small mobile */}
            <div className="absolute bottom-6 left-6 lg:bottom-10 lg:left-10 z-10 p-3 lg:p-5 rounded-2xl lg:rounded-[2rem] border border-white/20 shadow-2xl animate-float hidden sm:block"
              style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(16px)' }}>
              <div className="flex items-center gap-3 lg:gap-4">
                <div className="relative flex h-3 w-3 lg:h-4 lg:w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 lg:h-4 lg:w-4 bg-primary shadow-sm shadow-primary/50"></span>
                </div>
                <div>
                  <p className="text-[9px] lg:text-xs font-black uppercase tracking-widest text-foreground m-0 leading-none mb-1">Sector V4 Active</p>
                  <p className="text-[8px] lg:text-[10px] font-bold text-muted-foreground uppercase leading-none m-0">All nodes operational</p>
                </div>
              </div>
            </div>

            {/* AI Insight Badge */}
            <div className="absolute top-6 right-6 lg:top-10 lg:right-10 z-10 px-3 py-1.5 lg:px-4 lg:py-2.5 rounded-xl lg:rounded-2xl border border-white/20 shadow-xl"
              style={{ background: 'rgba(15,0,33,0.8)', backdropFilter: 'blur(12px)' }}>
              <div className="flex items-center gap-2 lg:gap-3">
                <MdInsights className="text-primary-light text-lg lg:text-xl" />
                <span className="text-[8px] lg:text-[10px] font-black text-white uppercase tracking-widest whitespace-nowrap">AI analysis active</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Operational Grid - Row 1: Alerts & Weather */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-8 flex flex-col">
          <div className="flex justify-between items-center mb-6 px-2">
            <h3 className="text-lg lg:text-xl font-black font-display text-foreground tracking-tight flex items-center gap-3 m-0">
              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-500 shadow-sm">
                <MdNotifications className="text-xl lg:text-2xl" />
              </div>
              Field Alerts
            </h3>
            <Link to="/alerts" className="text-primary hover:text-primary-dark font-black text-[10px] uppercase tracking-widest no-underline group flex items-center gap-1">
              Security Hub <MdChevronRight className="text-lg group-hover:translate-x-1 transition-transform" />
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
            Environment
          </h3>
          <div className="flex-1 h-full min-h-[300px]">
            <WeatherWidget />
          </div>
        </div>
      </div>

      {/* 4. Operational Grid - Row 2: Reports & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-8 flex flex-col">
          <div className="flex justify-between items-center mb-6 px-2">
            <h3 className="text-lg lg:text-xl font-black font-display text-foreground tracking-tight flex items-center gap-3 m-0">
              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500 shadow-sm">
                <MdOutlineReportProblem className="text-xl lg:text-2xl" />
              </div>
              Recent Intel
            </h3>
            <Link to="/reports" className="text-primary hover:text-primary-dark font-black text-[10px] uppercase tracking-widest no-underline group flex items-center gap-1">
              Archive <MdChevronRight className="text-lg group-hover:translate-x-1 transition-transform" />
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
            Network
          </h3>
          <div className="flex-1 h-full min-h-[300px] lg:min-h-[400px] max-h-[500px] overflow-y-auto no-scrollbar">
            <ActivityFeed initialActivities={activities} />
          </div>
        </div>
      </div>

      {/* 5. Tactical Actions Card - Full Width or Floating */}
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
              <h4 className="text-xl lg:text-2xl font-black font-display tracking-tight m-0 uppercase lg:normal-case">Tactical Control Terminal</h4>
            </div>
            <p className="text-xs lg:text-sm text-white/60 font-medium m-0 leading-relaxed max-w-md mx-auto lg:mx-0">
              Instantly deploy monitoring assets or submit urgent field intelligence.
              Providing a direct uplink to the global reporting network.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full md:w-auto">
            <Link to="/reports/new" className="bg-white/10 hover:bg-white/20 p-5 lg:p-8 rounded-[2rem] lg:rounded-3xl transition-all no-underline text-center border border-white/5 group hover:-translate-y-1 block">
              <MdOutlineReportProblem className="text-2xl lg:text-3xl mx-auto mb-3 text-primary-light" />
              <div className="text-[9px] lg:text-[11px] font-black uppercase tracking-[0.2em] whitespace-nowrap">Deploy Report</div>
            </Link>
            <Link to="/alerts" className="bg-white/10 hover:bg-white/20 p-5 lg:p-8 rounded-[2rem] lg:rounded-3xl transition-all no-underline text-center border border-white/5 group hover:-translate-y-1 block">
              <MdWarning className="text-2xl lg:text-3xl mx-auto mb-3 text-red-400" />
              <div className="text-[9px] lg:text-[11px] font-black uppercase tracking-[0.2em] whitespace-nowrap">Manage Alerts</div>
            </Link>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;