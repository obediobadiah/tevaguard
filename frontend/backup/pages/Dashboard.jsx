import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  MdWarning, 
  MdMap, 
  MdOutlineReportProblem, 
  MdOutlineEco, 
  MdSearch, 
  MdNotifications,
  MdMenuBook
} from 'react-icons/md';

// Import components
import StatCard from '../components/StatCard.jsx';
import AlertSummary from '../components/AlertSummary.jsx';
import RecentReports from '../components/RecentReports.jsx';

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
    return <div className="flex justify-center items-center h-64 text-lg text-text-light">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="flex justify-center items-center h-64 text-lg text-error">{error}</div>;
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-1">Dashboard</h1>
        <p className="text-text-light">Welcome to TevaGuard Ecosystem Monitoring</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <StatCard 
          title="Active Alerts" 
          value={stats.activeAlerts} 
          icon={<MdWarning />}
          color="#f44336"
          link="/alerts"
        />
        <StatCard 
          title="Monitored Areas" 
          value={stats.monitoredAreas} 
          icon={<MdMap />}
          color="#2196f3"
          link="/map"
        />
        <StatCard 
          title="Reports Submitted" 
          value={stats.reportsSubmitted} 
          icon={<MdOutlineReportProblem />}
          color="#4caf50"
          link="/reports"
        />
        <StatCard 
          title="Ecosystems Protected" 
          value={stats.ecosystemsProtected} 
          icon={<MdOutlineEco />}
          color="#ff9800"
          link="/education"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded shadow p-5">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-border">
            <h2 className="text-lg font-medium">Recent Alerts</h2>
            <Link to="/alerts" className="text-sm text-primary hover:underline">View All</Link>
          </div>
          <AlertSummary />
        </div>

        <div className="bg-white rounded shadow p-5">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-border">
            <h2 className="text-lg font-medium">Recent Reports</h2>
            <Link to="/reports" className="text-sm text-primary hover:underline">View All</Link>
          </div>
          <RecentReports />
        </div>
      </div>

      <div className="bg-white rounded shadow p-5 mb-6">
        <h2 className="text-lg font-medium mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/reports" className="flex flex-col items-center justify-center p-4 bg-background rounded hover:bg-primary/10 transition-colors no-underline text-text">
            <MdOutlineReportProblem className="text-2xl mb-2" />
            <span className="font-medium">Report Threat</span>
          </Link>
          <Link to="/map" className="flex flex-col items-center justify-center p-4 bg-background rounded hover:bg-primary/10 transition-colors no-underline text-text">
            <MdSearch className="text-2xl mb-2" />
            <span className="font-medium">Explore Map</span>
          </Link>
          <Link to="/alerts" className="flex flex-col items-center justify-center p-4 bg-background rounded hover:bg-primary/10 transition-colors no-underline text-text">
            <MdNotifications className="text-2xl mb-2" />
            <span className="font-medium">Manage Alerts</span>
          </Link>
          <Link to="/education" className="flex flex-col items-center justify-center p-4 bg-background rounded hover:bg-primary/10 transition-colors no-underline text-text">
            <MdMenuBook className="text-2xl mb-2" />
            <span className="font-medium">Learn More</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 