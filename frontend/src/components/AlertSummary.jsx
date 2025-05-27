import React, { useState, useEffect } from 'react';
import { 
  MdWarning, 
  MdLocalFireDepartment, 
  MdOutlineForest, 
  MdWater, 
  MdPets,
  MdOutlineCalendarToday,
  MdNavigateNext
} from 'react-icons/md';

const AlertSummary = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Mock data instead of API call
    const mockAlerts = [
      {
        id: 1,
        type: 'fire',
        description: 'Active forest fire detected via satellite imagery',
        severity: 'high',
        location: 'Amazon Rainforest, Brazil',
        timestamp: new Date().toISOString()
      },
      {
        id: 2,
        type: 'deforestation',
        description: 'Illegal logging activity detected in protected area',
        severity: 'medium',
        location: 'Congo Basin, Central Africa',
        timestamp: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 3,
        type: 'pollution',
        description: 'Water contamination reported in eastern river system',
        severity: 'high',
        location: 'Mekong River, Southeast Asia',
        timestamp: new Date(Date.now() - 172800000).toISOString()
      }
    ];
    
    // Simulate API delay
    setTimeout(() => {
      setAlerts(mockAlerts);
      setLoading(false);
    }, 500);
  }, []);

  const getSeverityClass = (severity) => {
    switch (severity) {
      case 'high': return 'text-error bg-error/10';
      case 'medium': return 'text-warning bg-warning/10';
      case 'low': return 'text-info bg-info/10';
      default: return 'text-text-light bg-gray-100';
    }
  };

  const getAlertTypeIcon = (type) => {
    switch(type) {
      case 'fire':
        return <MdLocalFireDepartment className="text-2xl text-error" />;
      case 'deforestation':
        return <MdOutlineForest className="text-2xl text-warning" />;
      case 'pollution':
        return <MdWater className="text-2xl text-info" />;
      case 'poaching':
        return <MdPets className="text-2xl text-secondary" />;
      default:
        return <MdWarning className="text-2xl text-warning" />;
    }
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'fire': return 'from-error/80 to-error';
      case 'deforestation': return 'from-warning/80 to-warning';
      case 'pollution': return 'from-info/80 to-info';
      case 'poaching': return 'from-secondary/80 to-secondary';
      default: return 'from-warning/80 to-warning';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40 text-text-light">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 rounded-full bg-gray-200 mb-3"></div>
          <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
          <div className="h-3 w-24 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-40 text-error">
        <MdWarning className="text-3xl mb-2" />
        <p>{error}</p>
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center h-40 text-text-light">
        <MdWarning className="text-3xl mb-2 opacity-30" />
        <p>No recent alerts</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {alerts.map((alert) => (
        <div key={alert.id} className="bg-white border border-border rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 relative overflow-hidden group">
          {/* Decorative accent line */}
          <div 
            className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${getTypeColor(alert.type)}`}
          ></div>
          
          <div className="flex ml-2">
            <div className="flex-shrink-0">
              <div className="p-2 rounded-lg bg-gray-50 mr-4">
                {getAlertTypeIcon(alert.type)}
              </div>
            </div>
            
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium text-base capitalize">
                    {alert.type} Alert
                  </h4>
                  <p className="text-text-light text-sm mt-1">{alert.description}</p>
                </div>
                
                <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${getSeverityClass(alert.severity)}`}>
                  {alert.severity}
                </span>
              </div>
              
              <div className="flex items-center mt-3 text-xs text-text-light">
                <div className="mr-4 flex items-center">
                  <MdOutlineCalendarToday className="mr-1" />
                  {new Date(alert.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
                {alert.location && (
                  <div className="flex-1">{alert.location}</div>
                )}
                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity text-primary text-xs font-medium">
                  View details
                  <MdNavigateNext className="ml-1" />
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AlertSummary; 