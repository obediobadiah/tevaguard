import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  MdWarning, 
  MdMap, 
  MdOutlineReportProblem, 
  MdOutlineEco, 
  MdSearch, 
  MdNotifications,
  MdMenuBook,
  MdChevronRight,
  MdInsights,
  MdOutlineSpeed,
  MdWbSunny
} from 'react-icons/md';

// Import components
import StatCard from '../../components/StatCard.jsx';
import AlertSummary from '../../components/AlertSummary.jsx';
import RecentReports from '../../components/RecentReports.jsx';
import EcosystemMap from '../../components/EcosystemMap.jsx';
import WeatherWidget from '../../components/WeatherWidget.jsx';
import ActivityFeed from '../../components/ActivityFeed.jsx';

const Dashboard = () => {
  const [stats, setStats] = useState({
    activeAlerts: 0,
    monitoredAreas: 0,
    reportsSubmitted: 0,
    ecosystemsProtected: 0
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Simulate fetching dashboard data
    const fetchDashboardData = async () => {
      try {
        // In a real app, this would be an API call
        // const response = await axios.get('/api/dashboard');
        
        // For demo, we'll use mock data
        setTimeout(() => {
          setStats({
            activeAlerts: 12,
            monitoredAreas: 28,
            reportsSubmitted: 156,
            ecosystemsProtected: 8
          });
          setLoading(false);
        }, 800);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard data');
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex justify-center items-center">
        <div className="animate-pulse space-y-8 w-full max-w-6xl px-8">
          <div className="h-8 bg-white/50 rounded w-1/4"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-white/50 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-white/50 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex justify-center items-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <MdWarning className="text-5xl text-error mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
          <p className="text-text-light mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-dark transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen pb-10">
      {/* Dashboard Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center">
            <div>
              <h1 className="text-2xl font-bold text-primary mb-1">Dashboard</h1>
              <p className="text-text-light">Welcome to TevaGuard Ecosystem Monitoring</p>
            </div>
            
            <div className="mt-4 md:mt-0 flex space-x-2">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search..." 
                  className="pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 w-full md:w-auto"
                />
                <MdSearch className="absolute left-3 top-2.5 text-text-light text-lg" />
              </div>
              
              <button className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg transition-colors">
                Dashboard Settings
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 mt-8">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Active Alerts" 
            value={stats.activeAlerts} 
            icon={<MdWarning />}
            color="#d32f2f"
            link="/alerts"
            trend={8.5}
          />
          <StatCard 
            title="Monitored Areas" 
            value={stats.monitoredAreas} 
            icon={<MdMap />}
            color="#0f0021"
            link="/map"
            trend={2.1}
          />
          <StatCard 
            title="Reports Submitted" 
            value={stats.reportsSubmitted} 
            icon={<MdOutlineReportProblem />}
            color="#4a822a"
            link="/reports"
            trend={15.3}
          />
          <StatCard 
            title="Ecosystems Protected" 
            value={stats.ecosystemsProtected} 
            icon={<MdOutlineEco />}
            color="#235407"
            link="/education"
            trend={0}
          />
        </div>
        
        {/* Map Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-primary flex items-center">
              <MdMap className="mr-2 text-primary" />
              Ecosystem Monitor
            </h2>
            <Link to="/map" className="text-primary flex items-center text-sm hover:underline">
              Full Map View <MdChevronRight className="ml-1" />
            </Link>
          </div>
          <EcosystemMap />
        </div>
        
        {/* Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Column 1 - Alerts and Reports */}
          <div className="lg:col-span-2 space-y-8">
            {/* Alerts Section */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-primary flex items-center">
                  <MdWarning className="mr-2 text-primary" />
                  Recent Alerts
                </h2>
                <Link to="/alerts" className="text-primary flex items-center text-sm hover:underline">
                  View All <MdChevronRight className="ml-1" />
                </Link>
              </div>
              <AlertSummary />
            </div>
            
            {/* Reports Section */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-primary flex items-center">
                  <MdOutlineReportProblem className="mr-2 text-primary" />
                  Recent Reports
                </h2>
                <Link to="/reports" className="text-primary flex items-center text-sm hover:underline">
                  View All <MdChevronRight className="ml-1" />
                </Link>
              </div>
              <RecentReports />
            </div>
          </div>
          
          {/* Column 2 - Weather and Activity */}
          <div className="space-y-8">
            {/* Weather Widget */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-primary flex items-center">
                  <MdWbSunny className="mr-2 text-primary" />
                  Weather & Climate
                </h2>
              </div>
              <WeatherWidget />
            </div>
            
            {/* Activity Feed */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-primary flex items-center">
                  <MdInsights className="mr-2 text-primary" />
                  Activity
                </h2>
              </div>
              <ActivityFeed />
            </div>
          </div>
        </div>
        
        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-primary mb-6 flex items-center">
            <MdOutlineSpeed className="mr-2" />
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Link to="/reports/new" className="group flex flex-col items-center justify-center p-6 bg-background rounded-lg hover:bg-primary/10 transition-colors no-underline">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <MdOutlineReportProblem className="text-2xl text-primary" />
              </div>
              <span className="font-medium text-text group-hover:text-primary transition-colors">Report Threat</span>
            </Link>
            
            <Link to="/map" className="group flex flex-col items-center justify-center p-6 bg-background rounded-lg hover:bg-primary/10 transition-colors no-underline">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <MdSearch className="text-2xl text-primary" />
              </div>
              <span className="font-medium text-text group-hover:text-primary transition-colors">Explore Map</span>
            </Link>
            
            <Link to="/alerts/settings" className="group flex flex-col items-center justify-center p-6 bg-background rounded-lg hover:bg-primary/10 transition-colors no-underline">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <MdNotifications className="text-2xl text-primary" />
              </div>
              <span className="font-medium text-text group-hover:text-primary transition-colors">Manage Alerts</span>
            </Link>
            
            <Link to="/education" className="group flex flex-col items-center justify-center p-6 bg-background rounded-lg hover:bg-primary/10 transition-colors no-underline">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <MdMenuBook className="text-2xl text-primary" />
              </div>
              <span className="font-medium text-text group-hover:text-primary transition-colors">Learn More</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 