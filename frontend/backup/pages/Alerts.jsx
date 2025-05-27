import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  MdLocalFireDepartment, 
  MdOutlineForest, 
  MdWbSunny, 
  MdWater, 
  MdWarning,
  MdNotifications, 
  MdAssessment, 
  MdOutlineReportProblem 
} from 'react-icons/md';
import './pages.css';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Fetch alerts from the API
    const fetchAlerts = async () => {
      try {
        const response = await axios.get('/api/alerts');
        
        // Add more mock alerts for demonstration
        const mockAlerts = [
          ...response.data,
          {
            id: 3,
            type: "drought",
            location: { lat: -1.6234, lng: 29.2986 },
            severity: "medium",
            description: "Prolonged dry period affecting local water sources",
            timestamp: "2023-07-10T08:45:00Z"
          },
          {
            id: 4,
            type: "pollution",
            location: { lat: -1.7034, lng: 29.3186 },
            severity: "high",
            description: "Chemical contamination detected in river system",
            timestamp: "2023-07-13T16:20:00Z"
          },
          {
            id: 5,
            type: "fire",
            location: { lat: -1.6834, lng: 29.2786 },
            severity: "low",
            description: "Small fire detected, possibly controlled burning",
            timestamp: "2023-07-11T11:10:00Z"
          }
        ];
        
        setAlerts(mockAlerts);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching alerts:', err);
        setError('Failed to load environmental alerts');
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  // Filter alerts based on type and search term
  const filteredAlerts = alerts.filter(alert => {
    const matchesFilter = filter === 'all' || alert.type === filter;
    const matchesSearch = searchTerm === '' || 
      alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.type.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  // Sort alerts based on selected sort option
  const sortedAlerts = [...filteredAlerts].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.timestamp) - new Date(a.timestamp);
    } else if (sortBy === 'severity') {
      const severityOrder = { high: 3, medium: 2, low: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    } else if (sortBy === 'type') {
      return a.type.localeCompare(b.type);
    }
    return 0;
  });

  const getSeverityClass = (severity) => {
    switch (severity) {
      case 'high': return 'alert-severity-high';
      case 'medium': return 'alert-severity-medium';
      case 'low': return 'alert-severity-low';
      default: return '';
    }
  };

  const getAlertTypeIcon = (type) => {
    switch (type) {
      case 'fire': 
        return <MdLocalFireDepartment className="text-error text-xl" />;
      case 'deforestation': 
        return <MdOutlineForest className="text-warning text-xl" />;
      case 'drought': 
        return <MdWbSunny className="text-warning text-xl" />;
      case 'pollution': 
        return <MdWater className="text-info text-xl" />;
      default: 
        return <MdWarning className="text-warning text-xl" />;
    }
  };

  if (loading) {
    return <div className="alerts-loading">Loading alerts...</div>;
  }

  if (error) {
    return <div className="alerts-error">{error}</div>;
  }

  return (
    <div className="alerts-page">
      <div className="alerts-header">
        <h1>Environmental Alerts</h1>
        <p>Monitor and manage environmental threats in real-time</p>
      </div>

      <div className="alerts-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search alerts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-controls">
          <div className="filter-group">
            <label>Filter by type:</label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All Types</option>
              <option value="fire">Fires</option>
              <option value="deforestation">Deforestation</option>
              <option value="drought">Drought</option>
              <option value="pollution">Pollution</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="date">Date (Newest)</option>
              <option value="severity">Severity (Highest)</option>
              <option value="type">Type (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="alerts-summary">
        <div className="summary-card">
          <div className="summary-icon" style={{ backgroundColor: '#f44336' }}>
            <MdLocalFireDepartment className="text-white text-2xl" />
          </div>
          <div className="summary-content">
            <h3>Fire Alerts</h3>
            <p className="summary-count">{alerts.filter(a => a.type === 'fire').length}</p>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon" style={{ backgroundColor: '#FF9800' }}>
            <MdOutlineForest className="text-white text-2xl" />
          </div>
          <div className="summary-content">
            <h3>Deforestation</h3>
            <p className="summary-count">{alerts.filter(a => a.type === 'deforestation').length}</p>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon" style={{ backgroundColor: '#FFC107' }}>
            <MdWbSunny className="text-white text-2xl" />
          </div>
          <div className="summary-content">
            <h3>Drought</h3>
            <p className="summary-count">{alerts.filter(a => a.type === 'drought').length}</p>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon" style={{ backgroundColor: '#9C27B0' }}>
            <MdWater className="text-white text-2xl" />
          </div>
          <div className="summary-content">
            <h3>Pollution</h3>
            <p className="summary-count">{alerts.filter(a => a.type === 'pollution').length}</p>
          </div>
        </div>
      </div>

      <div className="alerts-list">
        {sortedAlerts.length === 0 ? (
          <div className="no-alerts">No alerts match your criteria</div>
        ) : (
          sortedAlerts.map(alert => (
            <div key={alert.id} className={`alert-card ${getSeverityClass(alert.severity)}`}>
              <div className="alert-icon">
                {getAlertTypeIcon(alert.type)}
              </div>
              <div className="alert-content">
                <div className="alert-header">
                  <h3>{alert.type.toUpperCase()}</h3>
                  <span className={`alert-severity ${getSeverityClass(alert.severity)}`}>
                    {alert.severity.toUpperCase()}
                  </span>
                </div>
                <p className="alert-description">{alert.description}</p>
                <div className="alert-meta">
                  <span className="alert-time">
                    {new Date(alert.timestamp).toLocaleString()}
                  </span>
                  <Link to={`/map?lat=${alert.location.lat}&lng=${alert.location.lng}`} className="view-on-map">
                    View on Map
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="alerts-actions">
        <button className="action-button">
          <span className="action-icon"><MdNotifications /></span>
          <span>Set Up Notifications</span>
        </button>
        <button className="action-button">
          <span className="action-icon"><MdAssessment /></span>
          <span>Generate Report</span>
        </button>
        <Link to="/reports" className="action-button">
          <span className="action-icon"><MdOutlineReportProblem /></span>
          <span>Report New Threat</span>
        </Link>
      </div>
    </div>
  );
};

export default Alerts; 