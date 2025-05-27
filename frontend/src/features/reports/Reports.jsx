import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  MdAdd, 
  MdSearch, 
  MdFilterAlt, 
  MdLocalFireDepartment, 
  MdOutlineForest, 
  MdWater, 
  MdPets,
  MdLocationOn,
  MdAccessTime,
  MdPerson,
  MdVerified,
  MdWarning,
  MdInfo
} from 'react-icons/md';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    // Fetch reports data
    const fetchReports = async () => {
      try {
        // In a real app, this would be an API call
        // const response = await axios.get('/api/reports');
        
        // For demo, we'll use mock data
        setTimeout(() => {
          const mockReports = [
            {
              id: 1,
              type: 'fire',
              description: 'Wildfire spotted in the northern section of the reserve. Approximately 2 hectares affected.',
              location: {
                name: 'Northern Virunga Reserve',
                lat: -1.6834,
                lng: 29.2486
              },
              status: 'verified',
              severity: 'high',
              timestamp: new Date(Date.now() - 1800000).toISOString(), // 30 minutes ago
              reporter: 'Park Ranger'
            },
            {
              id: 2,
              type: 'deforestation',
              description: 'Illegal logging operation with heavy machinery. Multiple large trees have been cut down.',
              location: {
                name: 'Western Forest Edge',
                lat: -1.6634,
                lng: 29.2286
              },
              status: 'under_investigation',
              severity: 'medium',
              timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
              reporter: 'Local Community Member'
            },
            {
              id: 3,
              type: 'pollution',
              description: 'Chemical runoff from nearby factory flowing into the river. Water has unusual coloration and odor.',
              location: {
                name: 'Eastern River Basin',
                lat: -1.6934,
                lng: 29.2586
              },
              status: 'pending',
              severity: 'high',
              timestamp: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
              reporter: 'Environmental Researcher'
            },
            {
              id: 4,
              type: 'poaching',
              description: 'Evidence of snares and traps found in protected wildlife corridor. No animals found captured.',
              location: {
                name: 'Southern Wildlife Path',
                lat: -1.6534,
                lng: 29.2186
              },
              status: 'verified',
              severity: 'medium',
              timestamp: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
              reporter: 'Conservation Volunteer'
            },
            {
              id: 5,
              type: 'fire',
              description: 'Small campfire left unattended. Contained to a small area but risk of spreading.',
              location: {
                name: 'Central Visitor Area',
                lat: -1.6734,
                lng: 29.2386
              },
              status: 'resolved',
              severity: 'low',
              timestamp: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
              reporter: 'Park Visitor'
            },
          ];
          
          setReports(mockReports);
          setLoading(false);
        }, 800);
      } catch (err) {
        console.error('Error fetching reports:', err);
        setError('Failed to load environmental incident reports');
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  // Filter and search reports
  const filteredReports = reports.filter(report => {
    const matchesSearch = searchTerm === '' || 
      report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.location.name.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesFilter = filter === 'all' || report.type === filter || report.status === filter;
    
    return matchesSearch && matchesFilter;
  });

  const getReportTypeIcon = (type) => {
    switch(type) {
      case 'fire':
        return <MdLocalFireDepartment className="text-error" />;
      case 'deforestation':
        return <MdOutlineForest className="text-warning" />;
      case 'pollution':
        return <MdWater className="text-info" />;
      case 'poaching':
        return <MdPets className="text-secondary" />;
      default:
        return <MdWarning />;
    }
  };
  
  const getStatusBadge = (status) => {
    switch(status) {
      case 'verified':
        return (
          <span className="px-2 py-1 bg-success/10 text-success text-xs font-medium rounded-full flex items-center">
            <MdVerified className="mr-1" /> Verified
          </span>
        );
      case 'under_investigation':
        return (
          <span className="px-2 py-1 bg-warning/10 text-warning text-xs font-medium rounded-full flex items-center">
            <MdInfo className="mr-1" /> Investigating
          </span>
        );
      case 'pending':
        return (
          <span className="px-2 py-1 bg-info/10 text-info text-xs font-medium rounded-full flex items-center">
            <MdAccessTime className="mr-1" /> Pending
          </span>
        );
      case 'resolved':
        return (
          <span className="px-2 py-1 bg-text-light/10 text-text-light text-xs font-medium rounded-full flex items-center">
            <MdVerified className="mr-1" /> Resolved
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

  const getSeverityLabel = (severity) => {
    switch(severity) {
      case 'high':
        return (
          <span className="text-error font-medium">High</span>
        );
      case 'medium':
        return (
          <span className="text-warning font-medium">Medium</span>
        );
      case 'low':
        return (
          <span className="text-info font-medium">Low</span>
        );
      default:
        return (
          <span className="text-text-light">Unknown</span>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        <span className="ml-3 text-lg text-text-light">Loading reports...</span>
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold mb-1">Environmental Incident Reports</h1>
          <p className="text-text-light">Track and manage environmental threats in protected areas</p>
        </div>
        <Link 
          to="/reports/new" 
          className="mt-4 md:mt-0 bg-primary hover:bg-primary-dark text-white py-2 px-4 rounded-md transition-colors flex items-center"
        >
          <MdAdd className="mr-1" />
          Submit New Report
        </Link>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-border rounded w-full focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <MdSearch className="absolute left-3 top-2.5 text-text-light text-xl" />
          </div>
          
          <div className="flex items-center">
            <MdFilterAlt className="text-text-light mr-2" />
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="p-2 border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">All Reports</option>
              <option value="fire">Fire</option>
              <option value="deforestation">Deforestation</option>
              <option value="pollution">Pollution</option>
              <option value="poaching">Poaching</option>
              <option value="verified">Verified</option>
              <option value="under_investigation">Under Investigation</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reports List */}
      {filteredReports.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <MdInfo className="text-5xl mx-auto mb-2 text-text-light" />
          <h3 className="text-lg font-medium mb-2">No Reports Found</h3>
          <p className="text-text-light mb-4">No reports match your current search criteria.</p>
          <button 
            onClick={() => { setSearchTerm(''); setFilter('all'); }}
            className="text-primary hover:underline"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {filteredReports.map(report => (
            <div key={report.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-4 border-b border-border flex justify-between items-start">
                <div className="flex items-start">
                  <div className="p-2 rounded-lg bg-background mr-3">
                    {getReportTypeIcon(report.type)}
                  </div>
                  <div>
                    <h3 className="font-medium">{report.type.charAt(0).toUpperCase() + report.type.slice(1)} Incident</h3>
                    <p className="text-sm text-text-light flex items-center mt-1">
                      <MdLocationOn className="mr-1 text-primary" />
                      {report.location.name}
                    </p>
                  </div>
                </div>
                {getStatusBadge(report.status)}
              </div>
              
              <div className="p-4">
                <p className="text-text mb-4">{report.description}</p>
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center text-text-light">
                    <MdAccessTime className="mr-1" />
                    {new Date(report.timestamp).toLocaleString()}
                  </div>
                  <div className="flex items-center text-text-light">
                    <MdPerson className="mr-1" />
                    {report.reporter}
                  </div>
                  <div className="flex items-center">
                    Severity: {getSeverityLabel(report.severity)}
                  </div>
                  <div className="flex items-center text-text-light">
                    ID: #{report.id.toString().padStart(4, '0')}
                  </div>
                </div>
                
                <div className="mt-4 flex justify-end">
                  <Link 
                    to={`/reports/${report.id}`} 
                    className="text-primary hover:underline text-sm"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="bg-info/10 rounded-lg p-4 text-info flex">
        <MdInfo className="text-xl mr-3 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-medium">About Environmental Reporting</p>
          <p className="text-sm mt-1">
            All submitted reports are reviewed by our team before being added to the public map. 
            Verified reports are used to coordinate protection efforts and track environmental trends.
          </p>
          <p className="text-sm mt-2">
            Thank you for contributing to ecosystem protection through open data and community monitoring.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Reports; 