import React, { useState, useEffect } from 'react';
import { 
  MdWarning, 
  MdNotifications, 
  MdLocationOn, 
  MdAccessTime, 
  MdFilterAlt,
  MdLocalFireDepartment,
  MdOutlineForest,
  MdWater,
  MdPets,
  MdSearch,
  MdCheckCircle,
  MdInfo,
  MdNotificationsActive,
  MdShare,
  MdEdit,
  MdDelete,
  MdClose,
  MdRefresh,
  MdOutlineCheckCircleOutline,
  MdOutlineHourglassEmpty,
  MdCancel,
  MdAdd
} from 'react-icons/md';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    type: '',
    severity: '',
    description: '',
    location: { name: '', lat: 0, lng: 0 },
    status: '',
    source: ''
  });

  useEffect(() => {
    // Fetch alerts data
    const fetchAlerts = async () => {
      try {
        // In a real app, this would be an API call
        // const response = await axios.get('/api/alerts');
        
        // For demo, we'll use mock data
        setTimeout(() => {
          const mockAlerts = [
            {
              id: 1,
              type: 'fire',
              severity: 'high',
              description: 'Active forest fire detected via satellite',
              timestamp: new Date().toISOString(),
              location: { 
                name: 'Northern Virunga Forest',
                lat: -1.6834, 
                lng: 29.2486 
              },
              status: 'active',
              source: 'NASA FIRMS'
            },
            {
              id: 2,
              type: 'deforestation',
              severity: 'medium',
              description: 'Deforestation activity detected over 5 hectares',
              timestamp: new Date(Date.now() - 86400000).toISOString(),
              location: { 
                name: 'Western Forest Border',
                lat: -1.6634, 
                lng: 29.2286 
              },
              status: 'active',
              source: 'Global Forest Watch'
            },
            {
              id: 3,
              type: 'pollution',
              severity: 'medium',
              description: 'Water pollution detected in river system',
              timestamp: new Date(Date.now() - 172800000).toISOString(),
              location: { 
                name: 'Eastern River Basin',
                lat: -1.6934, 
                lng: 29.2586 
              },
              status: 'investigating',
              source: 'Community Report'
            },
            {
              id: 4,
              type: 'poaching',
              severity: 'high',
              description: 'Suspected poaching activity in protected area',
              timestamp: new Date(Date.now() - 259200000).toISOString(),
              location: { 
                name: 'Southern Wildlife Corridor',
                lat: -1.6534, 
                lng: 29.2186 
              },
              status: 'verified',
              source: 'Park Rangers'
            },
            {
              id: 5,
              type: 'fire',
              severity: 'low',
              description: 'Small controlled burn for agricultural purposes',
              timestamp: new Date(Date.now() - 345600000).toISOString(),
              location: { 
                name: 'Buffer Zone Southeast',
                lat: -1.7034, 
                lng: 29.2686 
              },
              status: 'resolved',
              source: 'Local Authority'
            },
          ];
          
          setAlerts(mockAlerts);
          setLoading(false);
        }, 800);
      } catch (err) {
        console.error('Error fetching alerts:', err);
        setError('Failed to load environmental alerts');
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  // Filter and search alerts
  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = searchTerm === '' || 
      alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.location.name.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesFilter = filter === 'all' || 
      alert.type === filter || 
      alert.severity === filter || 
      alert.status === filter;
    
    return matchesSearch && matchesFilter;
  });

  const getAlertTypeIcon = (type, size = 'normal') => {
    const className = size === 'large' ? 'text-2xl' : '';
    switch(type) {
      case 'fire':
        return <MdLocalFireDepartment className={`text-error ${className}`} />;
      case 'deforestation':
        return <MdOutlineForest className={`text-warning ${className}`} />;
      case 'pollution':
        return <MdWater className={`text-info ${className}`} />;
      case 'poaching':
        return <MdPets className={`text-secondary ${className}`} />;
      default:
        return <MdWarning className={`text-warning ${className}`} />;
    }
  };
  
  const getStatusBadge = (status) => {
    switch(status) {
      case 'active':
        return (
          <span className="px-2 py-1 bg-error/10 text-error text-xs font-medium rounded-full flex items-center">
            <MdNotificationsActive className="mr-1" /> Active
          </span>
        );
      case 'investigating':
        return (
          <span className="px-2 py-1 bg-warning/10 text-warning text-xs font-medium rounded-full flex items-center">
            <MdInfo className="mr-1" /> Investigating
          </span>
        );
      case 'verified':
        return (
          <span className="px-2 py-1 bg-info/10 text-info text-xs font-medium rounded-full flex items-center">
            <MdCheckCircle className="mr-1" /> Verified
          </span>
        );
      case 'resolved':
        return (
          <span className="px-2 py-1 bg-text-light/10 text-text-light text-xs font-medium rounded-full flex items-center">
            <MdCheckCircle className="mr-1" /> Resolved
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 bg-text-light/10 text-text-light text-xs font-medium rounded-full">
            Unknown
          </span>
        );
    }
  };

  const getSeverityClass = (severity) => {
    switch(severity) {
      case 'high':
        return 'border-l-4 border-error';
      case 'medium':
        return 'border-l-4 border-warning';
      case 'low':
        return 'border-l-4 border-info';
      default:
        return '';
    }
  };

//   const resetFilters = () => {
//     setSearchTerm('');
//     setFilter('all');
//     setEcosystemTypes(prev => prev.map(eco => ({ ...eco, active: true })));
//   };
  
  // Functions for alert editing
  const handleEditAlert = (alert) => {
    setEditFormData({
      id: alert.id,
      type: alert.type,
      severity: alert.severity,
      description: alert.description,
      location: { ...alert.location },
      status: alert.status,
      source: alert.source
    });
    setIsEditModalOpen(true);
  };
  
  const handleCloseModal = () => {
    setIsEditModalOpen(false);
    setEditFormData({
      type: '',
      severity: '',
      description: '',
      location: { name: '', lat: 0, lng: 0 },
      status: '',
      source: ''
    });
  };
  
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('location.')) {
      const locationField = name.split('.')[1];
      setEditFormData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          [locationField]: locationField === 'lat' || locationField === 'lng' 
            ? parseFloat(value) || 0 
            : value
        }
      }));
    } else {
      setEditFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };
  
  const handleSaveAlert = () => {
    // Update the alert in the state
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === editFormData.id ? { ...editFormData } : alert
      )
    );
    
    // In a real app, this would send the update to the API
    // Example: await axios.put(`/api/alerts/${editFormData.id}`, editFormData);
    
    // Close the modal
    handleCloseModal();
  };
  
  const handleDeleteAlert = (id) => {
    // Remove the alert from the state
    setAlerts(prev => prev.filter(alert => alert.id !== id));
    
    // In a real app, this would send the delete request to the API
    // Example: await axios.delete(`/api/alerts/${id}`);
  };
  
  const handleStatusChange = (id, newStatus) => {
    // Update the status of the alert
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === id ? { ...alert, status: newStatus } : alert
      )
    );
    
    // In a real app, this would send the update to the API
    // Example: await axios.patch(`/api/alerts/${id}`, { status: newStatus });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        <span className="ml-3 text-lg text-text-light">Loading alerts...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64 text-lg text-error">
        <MdWarning className="text-2xl mr-2" />
        {error}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-1">Environmental Alerts</h1>
        <p className="text-text-light">Monitor and manage environmental threats in real-time</p>
      </div>

      {/* Alert Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center mb-2">
            <div className="bg-error/10 p-2 rounded-full mr-3">
              <MdLocalFireDepartment className="text-error text-xl" />
            </div>
            <h3 className="font-medium">Fire Alerts</h3>
          </div>
          <p className="text-3xl font-semibold mb-1">
            {alerts.filter(a => a.type === 'fire' && a.status !== 'resolved').length}
          </p>
          <p className="text-text-light text-sm">
            {alerts.filter(a => a.type === 'fire' && a.status === 'active').length} active
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center mb-2">
            <div className="bg-warning/10 p-2 rounded-full mr-3">
              <MdOutlineForest className="text-warning text-xl" />
            </div>
            <h3 className="font-medium">Deforestation</h3>
          </div>
          <p className="text-3xl font-semibold mb-1">
            {alerts.filter(a => a.type === 'deforestation' && a.status !== 'resolved').length}
          </p>
          <p className="text-text-light text-sm">
            {alerts.filter(a => a.type === 'deforestation' && a.status === 'active').length} active
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center mb-2">
            <div className="bg-info/10 p-2 rounded-full mr-3">
              <MdWater className="text-info text-xl" />
            </div>
            <h3 className="font-medium">Pollution Events</h3>
          </div>
          <p className="text-3xl font-semibold mb-1">
            {alerts.filter(a => a.type === 'pollution' && a.status !== 'resolved').length}
          </p>
          <p className="text-text-light text-sm">
            {alerts.filter(a => a.type === 'pollution' && a.status === 'active').length} active
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center mb-2">
            <div className="bg-secondary/10 p-2 rounded-full mr-3">
              <MdPets className="text-secondary text-xl" />
            </div>
            <h3 className="font-medium">Poaching Reports</h3>
          </div>
          <p className="text-3xl font-semibold mb-1">
            {alerts.filter(a => a.type === 'poaching' && a.status !== 'resolved').length}
          </p>
          <p className="text-text-light text-sm">
            {alerts.filter(a => a.type === 'poaching' && a.status === 'active').length} active
          </p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search alerts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-border rounded w-full focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <MdSearch className="absolute left-3 top-2.5 text-text-light text-xl" />
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <MdFilterAlt className="text-text-light mr-2" />
              <select 
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="p-2 border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="all">All Alerts</option>
                <option value="fire">Fires</option>
                <option value="deforestation">Deforestation</option>
                <option value="pollution">Pollution</option>
                <option value="poaching">Poaching</option>
                <option value="high">High Severity</option>
                <option value="medium">Medium Severity</option>
                <option value="low">Low Severity</option>
                <option value="active">Active</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
            
            <div className="flex border rounded overflow-hidden">
              <button 
                className={`p-2 ${viewMode === 'grid' ? 'bg-primary text-white' : 'bg-background'}`}
                onClick={() => setViewMode('grid')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button 
                className={`p-2 ${viewMode === 'list' ? 'bg-primary text-white' : 'bg-background'}`}
                onClick={() => setViewMode('list')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Alert Results */}
      {filteredAlerts.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <MdInfo className="text-5xl mx-auto mb-2 text-text-light" />
          <h3 className="text-lg font-medium mb-2">No Alerts Found</h3>
          <p className="text-text-light mb-4">No alerts match your current search criteria.</p>
          <button 
            onClick={() => { setSearchTerm(''); setFilter('all'); }}
            className="text-primary hover:underline"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {filteredAlerts.map(alert => (
            <div 
              key={alert.id} 
              className={`bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow ${getSeverityClass(alert.severity)}`}
            >
              <div className="p-4 border-b border-border flex justify-between items-center">
                <div className="flex items-center">
                  {getAlertTypeIcon(alert.type, 'large')}
                  <h3 className="font-medium ml-2">
                    {alert.type.charAt(0).toUpperCase() + alert.type.slice(1)} Alert
                  </h3>
                </div>
                {getStatusBadge(alert.status)}
              </div>
              
              <div className="p-4">
                <p className="text-text mb-4">{alert.description}</p>
                
                <div className="text-sm space-y-2">
                  <div className="flex items-center text-text-light">
                    <MdLocationOn className="mr-1 text-primary" />
                    {alert.location.name}
                  </div>
                  <div className="flex items-center text-text-light">
                    <MdAccessTime className="mr-1" />
                    {new Date(alert.timestamp).toLocaleString()}
                  </div>
                  <div className="flex items-center text-text-light">
                    <MdInfo className="mr-1" />
                    Source: {alert.source}
                  </div>
                </div>
                
                <div className="mt-4 flex justify-between items-center">
                  <div>
                    <span className={`text-xs font-medium ${
                      alert.severity === 'high' ? 'text-error' : 
                      alert.severity === 'medium' ? 'text-warning' : 'text-info'
                    }`}>
                      {alert.severity.toUpperCase()} SEVERITY
                    </span>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => handleEditAlert(alert)}
                      className="text-primary hover:bg-primary/10 p-1.5 rounded-full transition-colors"
                      title="Edit Alert"
                    >
                      <MdEdit />
                    </button>
                    <button 
                      onClick={() => handleDeleteAlert(alert.id)}
                      className="text-error hover:bg-error/10 p-1.5 rounded-full transition-colors"
                      title="Delete Alert"
                    >
                      <MdDelete />
                    </button>
                  </div>
                </div>
                
                {/* Action buttons based on status */}
                <div className="mt-3 pt-3 border-t border-border grid grid-cols-2 gap-2">
                  {alert.status === 'active' && (
                    <>
                      <button 
                        onClick={() => handleStatusChange(alert.id, 'investigating')}
                        className="bg-warning/10 text-warning text-xs py-1.5 px-2 rounded flex items-center justify-center hover:bg-warning/20 transition-colors"
                      >
                        <MdOutlineHourglassEmpty className="mr-1" /> Mark Investigating
                      </button>
                      <button 
                        onClick={() => handleStatusChange(alert.id, 'resolved')}
                        className="bg-success/10 text-success text-xs py-1.5 px-2 rounded flex items-center justify-center hover:bg-success/20 transition-colors"
                      >
                        <MdOutlineCheckCircleOutline className="mr-1" /> Mark Resolved
                      </button>
                    </>
                  )}
                  
                  {alert.status === 'investigating' && (
                    <>
                      <button 
                        onClick={() => handleStatusChange(alert.id, 'verified')}
                        className="bg-info/10 text-info text-xs py-1.5 px-2 rounded flex items-center justify-center hover:bg-info/20 transition-colors"
                      >
                        <MdCheckCircle className="mr-1" /> Mark Verified
                      </button>
                      <button 
                        onClick={() => handleStatusChange(alert.id, 'resolved')}
                        className="bg-success/10 text-success text-xs py-1.5 px-2 rounded flex items-center justify-center hover:bg-success/20 transition-colors"
                      >
                        <MdOutlineCheckCircleOutline className="mr-1" /> Mark Resolved
                      </button>
                    </>
                  )}
                  
                  {alert.status === 'verified' && (
                    <button 
                      onClick={() => handleStatusChange(alert.id, 'resolved')}
                      className="col-span-2 bg-success/10 text-success text-xs py-1.5 px-2 rounded flex items-center justify-center hover:bg-success/20 transition-colors"
                    >
                      <MdOutlineCheckCircleOutline className="mr-1" /> Mark Resolved
                    </button>
                  )}
                  
                  {alert.status === 'resolved' && (
                    <button 
                      onClick={() => handleStatusChange(alert.id, 'active')}
                      className="col-span-2 bg-error/10 text-error text-xs py-1.5 px-2 rounded flex items-center justify-center hover:bg-error/20 transition-colors"
                    >
                      <MdRefresh className="mr-1" /> Reopen Alert
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-background">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-text-light uppercase tracking-wider">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text-light uppercase tracking-wider">Severity</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text-light uppercase tracking-wider">Description</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text-light uppercase tracking-wider">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text-light uppercase tracking-wider">Date/Time</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text-light uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text-light uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-border">
              {filteredAlerts.map(alert => (
                <tr key={alert.id} className="hover:bg-background transition-colors">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getAlertTypeIcon(alert.type)}
                      <span className="ml-2">{alert.type.charAt(0).toUpperCase() + alert.type.slice(1)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      alert.severity === 'high'
                        ? 'bg-error/10 text-error'
                        : alert.severity === 'medium'
                          ? 'bg-warning/10 text-warning'
                          : 'bg-info/10 text-info'
                    }`}>
                      {alert.severity.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm text-text max-w-xs truncate">{alert.description}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm flex items-center">
                      <MdLocationOn className="mr-1 text-primary" />
                      {alert.location.name}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-text-light">
                    {new Date(alert.timestamp).toLocaleString()}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    {getStatusBadge(alert.status)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-text-light">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleEditAlert(alert)}
                        className="text-primary hover:bg-primary/10 p-1.5 rounded-full transition-colors"
                        title="Edit Alert"
                      >
                        <MdEdit />
                      </button>
                      <button 
                        onClick={() => handleDeleteAlert(alert.id)}
                        className="text-error hover:bg-error/10 p-1.5 rounded-full transition-colors"
                        title="Delete Alert"
                      >
                        <MdDelete />
                      </button>
                      {alert.status !== 'resolved' && (
                        <button 
                          onClick={() => handleStatusChange(alert.id, 'resolved')}
                          className="text-success hover:bg-success/10 p-1.5 rounded-full transition-colors"
                          title="Mark Resolved"
                        >
                          <MdOutlineCheckCircleOutline />
                        </button>
                      )}
                      {alert.status === 'resolved' && (
                        <button 
                          onClick={() => handleStatusChange(alert.id, 'active')}
                          className="text-warning hover:bg-warning/10 p-1.5 rounded-full transition-colors"
                          title="Reopen Alert"
                        >
                          <MdRefresh />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      <div className="bg-primary/10 rounded-lg p-4 flex">
        <MdNotifications className="text-primary text-xl mr-3 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-medium text-primary">About Environmental Alerts</p>
          <p className="text-sm mt-1 text-text">
            Environmental alerts are sourced from satellite monitoring, community reports, and trusted partners.
            Alerts are verified by our team and updated regularly.
          </p>
          <p className="text-sm mt-2 text-text">
            You can set up email or SMS notifications for specific alert types or regions through your profile settings.
          </p>
        </div>
      </div>
      
      {/* Floating Action Button for creating new alerts */}
      <div className="fixed bottom-6 right-6">
        <button
          onClick={() => {
            setEditFormData({
              id: alerts.length > 0 ? Math.max(...alerts.map(a => a.id)) + 1 : 1,
              type: 'fire',
              severity: 'medium',
              description: '',
              location: { name: '', lat: -1.6734, lng: 29.2386 },
              status: 'active',
              source: 'Manual Entry',
              timestamp: new Date().toISOString()
            });
            setIsEditModalOpen(true);
          }}
          className="bg-primary hover:bg-primary-dark text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all flex items-center justify-center"
          title="Create New Alert"
        >
          <MdAdd className="text-2xl" />
        </button>
      </div>
      
      {/* Edit/Create Alert Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border flex justify-between items-center">
              <h2 className="text-xl font-semibold">
                {editFormData.id ? 'Edit Alert' : 'Create New Alert'}
              </h2>
              <button 
                onClick={handleCloseModal}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <MdClose className="text-xl" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-text-light mb-1">Alert Type</label>
                  <select
                    name="type"
                    value={editFormData.type}
                    onChange={handleFormChange}
                    className="w-full p-2 border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="fire">Fire</option>
                    <option value="deforestation">Deforestation</option>
                    <option value="pollution">Pollution</option>
                    <option value="poaching">Poaching</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-text-light mb-1">Severity</label>
                  <select
                    name="severity"
                    value={editFormData.severity}
                    onChange={handleFormChange}
                    className="w-full p-2 border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-text-light mb-1">Description</label>
                  <textarea
                    name="description"
                    value={editFormData.description}
                    onChange={handleFormChange}
                    rows="3"
                    className="w-full p-2 border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Describe the environmental alert..."
                  ></textarea>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-text-light mb-1">Location Name</label>
                  <input
                    type="text"
                    name="location.name"
                    value={editFormData.location.name}
                    onChange={handleFormChange}
                    className="w-full p-2 border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="e.g. Northern Virunga Forest"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-text-light mb-1">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    name="location.lat"
                    value={editFormData.location.lat}
                    onChange={handleFormChange}
                    className="w-full p-2 border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-text-light mb-1">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    name="location.lng"
                    value={editFormData.location.lng}
                    onChange={handleFormChange}
                    className="w-full p-2 border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-text-light mb-1">Status</label>
                  <select
                    name="status"
                    value={editFormData.status}
                    onChange={handleFormChange}
                    className="w-full p-2 border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="active">Active</option>
                    <option value="investigating">Investigating</option>
                    <option value="verified">Verified</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-text-light mb-1">Source</label>
                  <input
                    type="text"
                    name="source"
                    value={editFormData.source}
                    onChange={handleFormChange}
                    className="w-full p-2 border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="e.g. Satellite Imagery, Community Report"
                  />
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-background border-t border-border flex justify-end space-x-3">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 border border-border rounded hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAlert}
                className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark transition-colors"
              >
                {editFormData.id ? 'Update Alert' : 'Create Alert'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Alerts; 