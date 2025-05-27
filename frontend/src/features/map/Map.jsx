import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, LayersControl, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  MdLayers, 
  MdForest, 
  MdWarning, 
  MdWater, 
  MdOutlineWaterDrop, 
  MdLocalFireDepartment, 
  MdInfo,
  MdZoomOutMap,
  MdSearch,
  MdFilterAlt,
  MdCalendarToday,
  MdLocationOn,
  MdClose,
  MdDiversity3,
  MdOutlineMyLocation,
  MdMoreVert,
  MdOutlineShare,
  MdDownload,
  MdOutlineAnalytics,
  MdOutlineSettings,
  MdArrowDropDown,
  MdChevronRight,
  MdChevronLeft,
  MdAdd,
  MdRemove,
  MdOutlineRefresh,
  MdInfoOutline,
  MdOutlineSaveAlt,
  MdOutlineHelp,
  MdSatelliteAlt,
  MdTerrain,
  MdMap as MdMapIcon
} from 'react-icons/md';
import { FaTree, FaLeaf, FaWater, FaSkull, FaTractor, FaFlask } from 'react-icons/fa';

// Fix for default marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Custom icons for different alert types
const alertIcons = {
  fire: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  }),
  deforestation: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  }),
  pollution: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-yellow.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  }),
  poaching: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-violet.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  })
};

// Component to locate user's position
function LocateControl() {
  const map = useMap();
  
  const handleLocate = () => {
    map.locate({ setView: true, maxZoom: 16 });
  };
  
  return (
    <div className="leaflet-bottom leaflet-right" style={{ zIndex: 999 }}>
      <div className="leaflet-control leaflet-bar">
        <button 
          className="bg-white p-2 rounded-full shadow-md hover:bg-gray-100 transition-colors"
          onClick={handleLocate}
          title="Locate me"
        >
          <MdOutlineMyLocation className="text-primary text-xl" />
        </button>
      </div>
    </div>
  );
}

const Map = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('layers');
  const [showFilters, setShowFilters] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [mapType, setMapType] = useState('streets');
  const mapRef = useRef(null);
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });
  const [filteredAlerts, setFilteredAlerts] = useState([]);
  const [ecosystemTypes, setEcosystemTypes] = useState([
    { id: 'forest', name: 'Forest', active: true, icon: <FaTree className="text-green-600" /> },
    { id: 'wetland', name: 'Wetland', active: true, icon: <FaWater className="text-blue-500" /> },
    { id: 'grassland', name: 'Grassland', active: true, icon: <FaLeaf className="text-green-400" /> },
    { id: 'marine', name: 'Marine', active: true, icon: <MdWater className="text-blue-600" /> }
  ]);
  
  const alertTypes = [
    { id: 'all', name: 'All Alerts', icon: <MdWarning className="text-yellow-500" /> },
    { id: 'fire', name: 'Fires', icon: <MdLocalFireDepartment className="text-red-500" /> },
    { id: 'deforestation', name: 'Deforestation', icon: <FaTree className="text-orange-500" /> },
    { id: 'pollution', name: 'Pollution', icon: <FaFlask className="text-purple-500" /> },
    { id: 'poaching', name: 'Poaching', icon: <FaSkull className="text-red-800" /> }
  ];

  // Center on Goma, DRC
  const mapCenter = [-1.6734, 29.2386];

  useEffect(() => {
    // Fetch alerts from the API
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
              description: 'Forest fire detected in eastern sector',
              timestamp: new Date().toISOString(),
              location: { lat: -1.6834, lng: 29.2486 },
              ecosystemType: 'forest',
              region: 'Eastern Virunga',
              status: 'active',
              dateReported: '2023-06-15',
              affectedArea: '12.5 hectares',
              images: ['/images/map/fire-1.jpg'],
              threatLevel: 9
            },
            {
              id: 2,
              type: 'deforestation',
              severity: 'medium',
              description: 'Illegal logging activity spotted',
              timestamp: new Date(Date.now() - 86400000).toISOString(),
              location: { lat: -1.6634, lng: 29.2286 },
              ecosystemType: 'forest',
              region: 'Western Virunga',
              status: 'investigating',
              dateReported: '2023-06-14',
              affectedArea: '3.8 hectares',
              images: ['/images/map/logging-1.jpg'],
              threatLevel: 6
            },
            {
              id: 3,
              type: 'pollution',
              severity: 'medium',
              description: 'Chemical runoff detected in river',
              timestamp: new Date(Date.now() - 172800000).toISOString(),
              location: { lat: -1.6934, lng: 29.2586 },
              ecosystemType: 'wetland',
              region: 'Southern Virunga',
              status: 'confirmed',
              dateReported: '2023-06-13',
              affectedArea: '2.3 km stretch',
              images: ['/images/map/pollution-1.jpg'],
              threatLevel: 7
            },
            {
              id: 4,
              type: 'poaching',
              severity: 'high',
              description: 'Evidence of wildlife poaching',
              timestamp: new Date(Date.now() - 259200000).toISOString(),
              location: { lat: -1.6534, lng: 29.2186 },
              ecosystemType: 'grassland',
              region: 'Northern Virunga',
              status: 'resolved',
              dateReported: '2023-06-12',
              affectedArea: 'Unknown',
              images: ['/images/map/poaching-1.jpg'],
              threatLevel: 8
            },
            {
              id: 5,
              type: 'fire',
              severity: 'low',
              description: 'Small fire detected, likely controlled burning',
              timestamp: new Date(Date.now() - 345600000).toISOString(),
              location: { lat: -1.7034, lng: 29.2786 },
              ecosystemType: 'grassland',
              region: 'Central Virunga',
              status: 'monitoring',
              dateReported: '2023-06-10',
              affectedArea: '1.2 hectares',
              images: ['/images/map/fire-2.jpg'],
              threatLevel: 3
            },
            {
              id: 6,
              type: 'pollution',
              severity: 'high',
              description: 'Industrial waste dumping in protected area',
              timestamp: new Date(Date.now() - 432000000).toISOString(),
              location: { lat: -1.6434, lng: 29.2086 },
              ecosystemType: 'marine',
              region: 'Lake Kivu Shoreline',
              status: 'active',
              dateReported: '2023-06-08',
              affectedArea: '5.7 hectares',
              images: ['/images/map/pollution-2.jpg'],
              threatLevel: 9
            }
          ];
          setAlerts(mockAlerts);
          setFilteredAlerts(mockAlerts);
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

  useEffect(() => {
    // Apply filters to alerts
    const applyFilters = () => {
      let filtered = [...alerts];

      // Filter by search term (region or description)
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(alert => 
          alert.region.toLowerCase().includes(term) || 
          alert.description.toLowerCase().includes(term)
        );
      }

      // Filter by alert type
      if (filterType !== 'all') {
        filtered = filtered.filter(alert => alert.type === filterType);
      }

      // Filter by date range
      if (dateRange.start) {
        const startDate = new Date(dateRange.start);
        filtered = filtered.filter(alert => new Date(alert.timestamp) >= startDate);
      }
      if (dateRange.end) {
        const endDate = new Date(dateRange.end);
        endDate.setHours(23, 59, 59);
        filtered = filtered.filter(alert => new Date(alert.timestamp) <= endDate);
      }

      // Filter by ecosystem type
      const activeEcosystems = ecosystemTypes
        .filter(eco => eco.active)
        .map(eco => eco.id);
      
      filtered = filtered.filter(alert => 
        activeEcosystems.includes(alert.ecosystemType)
      );

      setFilteredAlerts(filtered);
    };

    applyFilters();
  }, [alerts, searchTerm, filterType, dateRange, ecosystemTypes]);

  // Mock protected area GeoJSON
  const protectedArea = {
    type: "Feature",
    properties: {
      name: "Virunga National Park",
      description: "Africa's oldest national park and a UNESCO World Heritage Site",
      established: 1925,
      area: "7,800 km²",
      biodiversity: "High",
      status: "Endangered"
    },
    geometry: {
      type: "Polygon",
      coordinates: [[
        [29.1386, -1.5734],
        [29.3386, -1.5734],
        [29.3386, -1.7734],
        [29.1386, -1.7734],
        [29.1386, -1.5734]
      ]]
    }
  };

  const protectedAreaStyle = {
    fillColor: '#4a822a',
    weight: 2,
    opacity: 1,
    color: '#235407',
    fillOpacity: 0.3
  };

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col justify-center items-center bg-gray-50 rounded-lg p-6">
        <div className="w-16 h-16 relative">
          <div className="absolute top-0 left-0 w-full h-full border-4 border-primary/30 rounded-full animate-ping"></div>
          <div className="absolute top-0 left-0 w-full h-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        </div>
        <p className="mt-4 text-gray-600 text-lg font-medium">Loading Ecosystem Map...</p>
        <p className="text-gray-500 mt-2">Retrieving environmental data and alerts</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-full bg-red-50 p-8 rounded-lg">
        <div className="bg-red-100 p-4 rounded-full">
          <MdWarning className="text-4xl text-red-500" />
        </div>
        <h3 className="text-xl font-bold text-red-700 mt-4">{error}</h3>
        <p className="text-red-600 mt-2">Unable to load map data. Please try again later.</p>
        <button className="mt-6 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors flex items-center">
          <MdOutlineRefresh className="mr-2" /> Retry
        </button>
      </div>
    );
  }

  const getAlertIcon = (type) => {
    return alertIcons[type] || alertIcons.fire;
  };

  const getAlertTypeIcon = (type) => {
    switch(type) {
      case 'fire':
        return <MdLocalFireDepartment className="text-red-500 text-xl" />;
      case 'deforestation':
        return <FaTree className="text-orange-500 text-lg" />;
      case 'pollution':
        return <FaFlask className="text-purple-500 text-lg" />;
      case 'poaching':
        return <FaSkull className="text-red-800 text-lg" />;
      default:
        return <MdWarning className="text-yellow-500 text-xl" />;
    }
  };

  const getAlertTypeColor = (type) => {
    switch(type) {
      case 'fire':
        return 'bg-red-500';
      case 'deforestation':
        return 'bg-orange-500';
      case 'pollution':
        return 'bg-purple-500';
      case 'poaching':
        return 'bg-red-800';
      default:
        return 'bg-yellow-500';
    }
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-orange-400';
      case 'low':
        return 'bg-yellow-400';
      default:
        return 'bg-blue-400';
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'active':
        return <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded">Active</span>;
      case 'investigating':
        return <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">Investigating</span>;
      case 'confirmed':
        return <span className="bg-purple-100 text-purple-800 text-xs font-medium px-2.5 py-0.5 rounded">Confirmed</span>;
      case 'resolved':
        return <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded">Resolved</span>;
      case 'monitoring':
        return <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded">Monitoring</span>;
      default:
        return <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded">{status}</span>;
    }
  };

  const toggleEcosystemType = (id) => {
    setEcosystemTypes(prev => 
      prev.map(eco => 
        eco.id === id ? { ...eco, active: !eco.active } : eco
      )
    );
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilterType('all');
    setDateRange({ start: '', end: '' });
    setEcosystemTypes(prev => prev.map(eco => ({ ...eco, active: true })));
  };

  return (
    <div className="h-screen flex overflow-hidden bg-white rounded-xl shadow-lg border border-gray-200">
      {/* Sidebar */}
      <div className={`bg-white border-r border-gray-200 overflow-hidden transition-all duration-300 flex flex-col ${showSidebar ? 'w-80' : 'w-0'}`}>
        {showSidebar && (
          <>
            {/* Sidebar header */}
            <div className="bg-primary text-white p-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold flex items-center">
                <MdMapIcon className="mr-2 text-2xl" /> Ecosystem Explorer
              </h2>
              <button 
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
                onClick={() => setShowSidebar(false)}
                title="Hide sidebar"
              >
                <MdChevronLeft className="text-xl" />
              </button>
            </div>
            
            {/* Search bar */}
            <div className="p-4 border-b border-gray-200">
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search regions or descriptions..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <MdSearch className="absolute left-3 top-2.5 text-xl text-gray-400" />
              </div>
            </div>
            
            {/* Tabs */}
            <div className="border-b border-gray-200">
              <div className="flex">
                <button 
                  className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${activeTab === 'layers' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'}`}
                  onClick={() => setActiveTab('layers')}
                >
                  <div className="flex items-center justify-center">
                    <MdLayers className="mr-2" /> Layers
                  </div>
                </button>
                <button 
                  className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${activeTab === 'alerts' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'}`}
                  onClick={() => setActiveTab('alerts')}
                >
                  <div className="flex items-center justify-center">
                    <MdWarning className="mr-2" /> Alerts <span className="ml-1 bg-primary/10 text-primary text-xs rounded-full px-2">{filteredAlerts.length}</span>
                  </div>
                </button>
              </div>
            </div>
            
            {/* Tab content */}
            <div className="flex-1 overflow-y-auto">
              {activeTab === 'layers' ? (
                <div className="p-4">
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">MAP TYPE</h3>
                    <div className="grid grid-cols-3 gap-2">
                      <button 
                        className={`p-3 rounded-lg text-center text-xs flex flex-col items-center transition-colors ${mapType === 'streets' ? 'bg-primary/10 text-primary font-medium' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
                        onClick={() => setMapType('streets')}
                      >
                        <MdMapIcon className="text-xl mb-1" />
                        Streets
                      </button>
                      <button 
                        className={`p-3 rounded-lg text-center text-xs flex flex-col items-center transition-colors ${mapType === 'satellite' ? 'bg-primary/10 text-primary font-medium' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
                        onClick={() => setMapType('satellite')}
                      >
                        <MdSatelliteAlt className="text-xl mb-1" />
                        Satellite
                      </button>
                      <button 
                        className={`p-3 rounded-lg text-center text-xs flex flex-col items-center transition-colors ${mapType === 'terrain' ? 'bg-primary/10 text-primary font-medium' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
                        onClick={() => setMapType('terrain')}
                      >
                        <MdTerrain className="text-xl mb-1" />
                        Terrain
                      </button>
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-sm font-medium text-gray-500">ECOSYSTEM TYPES</h3>
                      <button 
                        className="text-xs text-primary hover:text-primary-dark transition-colors"
                        onClick={() => setEcosystemTypes(prev => prev.map(eco => ({ ...eco, active: true })))}
                      >
                        Show All
                      </button>
                    </div>
                    <div className="space-y-2">
                      {ecosystemTypes.map(eco => (
                        <div key={eco.id} className="flex items-center">
                          <button
                            className={`flex-1 flex items-center p-2 rounded-lg transition-colors ${eco.active ? 'bg-green-50 text-green-800' : 'bg-gray-100 text-gray-600'}`}
                            onClick={() => toggleEcosystemType(eco.id)}
                          >
                            <span className={`p-1.5 rounded-md mr-3 ${eco.active ? 'bg-green-100' : 'bg-gray-200'}`}>
                              {eco.icon}
                            </span>
                            <span className="font-medium">{eco.name}</span>
                          </button>
                          <div className="ml-2 w-6 h-6 flex items-center justify-center">
                            <input
                              type="checkbox"
                              checked={eco.active}
                              onChange={() => toggleEcosystemType(eco.id)}
                              className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">PROTECTED AREAS</h3>
                    <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                      <div className="flex items-center">
                        <div className="h-4 w-4 rounded-sm bg-green-600/30 border border-green-700/50 mr-3"></div>
                        <span className="font-medium text-sm">Virunga National Park</span>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-gray-600">
                        <div>
                          <span className="text-gray-500">Established:</span> 1925
                        </div>
                        <div>
                          <span className="text-gray-500">Area:</span> 7,800 km²
                        </div>
                        <div>
                          <span className="text-gray-500">Status:</span> 
                          <span className="text-amber-600 font-medium"> Endangered</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Biodiversity:</span> High
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  {/* Filter options */}
                  <div className="p-4 bg-gray-50 border-b border-gray-200">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-sm font-medium text-gray-700">Filter Alerts</h3>
                      <button 
                        className="text-xs text-primary hover:underline flex items-center"
                        onClick={resetFilters}
                      >
                        <MdOutlineRefresh className="mr-1" /> Reset
                      </button>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
                        {alertTypes.map(type => (
                          <button
                            key={type.id}
                            className={`flex items-center py-1.5 px-3 rounded-full whitespace-nowrap text-xs font-medium transition-colors ${filterType === type.id ? 'bg-primary text-white' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'}`}
                            onClick={() => setFilterType(type.id)}
                          >
                            <span className="mr-1.5">{type.icon}</span>
                            {type.name}
                          </button>
                        ))}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-gray-500 block mb-1">Start Date</label>
                          <input
                            type="date"
                            value={dateRange.start}
                            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                            className="w-full border border-gray-300 rounded-md text-sm p-1.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 block mb-1">End Date</label>
                          <input
                            type="date"
                            value={dateRange.end}
                            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                            className="w-full border border-gray-300 rounded-md text-sm p-1.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Alert list */}
                  <div className="divide-y divide-gray-200">
                    {filteredAlerts.length === 0 ? (
                      <div className="p-8 text-center">
                        <div className="inline-flex items-center justify-center p-3 bg-yellow-100 rounded-full text-yellow-600 mb-4">
                          <MdInfoOutline className="text-2xl" />
                        </div>
                        <h3 className="text-gray-700 font-medium mb-1">No alerts found</h3>
                        <p className="text-gray-500 text-sm">Try adjusting your filters</p>
                      </div>
                    ) : (
                      filteredAlerts.map(alert => (
                        <div 
                          key={alert.id} 
                          className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${selectedAlert?.id === alert.id ? 'bg-primary/5 border-l-4 border-primary' : ''}`}
                          onClick={() => setSelectedAlert(alert)}
                        >
                          <div className="flex items-start">
                            <div className={`p-2 rounded-full ${getAlertTypeColor(alert.type)} bg-opacity-10 mr-3`}>
                              {getAlertTypeIcon(alert.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <h4 className="text-sm font-medium text-gray-900 truncate">{alert.region}</h4>
                                {getStatusBadge(alert.status)}
                              </div>
                              <p className="text-xs text-gray-600 mb-1 line-clamp-2">{alert.description}</p>
                              <div className="flex items-center text-xs text-gray-500">
                                <div className="flex items-center mr-3">
                                  <MdCalendarToday className="mr-1" />
                                  {new Date(alert.timestamp).toLocaleDateString()}
                                </div>
                                <div className={`w-2 h-2 rounded-full ${getSeverityColor(alert.severity)} mr-1`}></div>
                                <span className="capitalize text-gray-700">{alert.severity}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      
      {/* Map and details container */}
      <div className="flex-1 flex flex-col relative">
        {/* Map toolbar */}
        <div className="bg-white p-2 border-b border-gray-200 flex items-center">
          {!showSidebar && (
            <button 
              className="p-2 hover:bg-gray-100 rounded-lg mr-2 transition-colors"
              onClick={() => setShowSidebar(true)}
              title="Show sidebar"
            >
              <MdChevronRight className="text-xl text-gray-700" />
            </button>
          )}
          
          <div className="flex-1 text-sm font-medium text-gray-700 ml-2">
            Virunga National Park Region
          </div>
          
          <div className="flex items-center">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-700 mr-1" title="Download map data">
              <MdOutlineSaveAlt />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-700 mr-1" title="Share this view">
              <MdOutlineShare />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-700 mr-1" title="Analytics">
              <MdOutlineAnalytics />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-700" title="Settings">
              <MdOutlineSettings />
            </button>
          </div>
        </div>
        
        {/* Map container */}
        <div className="flex-1 relative">
          <MapContainer 
            center={mapCenter} 
            zoom={12} 
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
            ref={mapRef}
          >
            {mapType === 'streets' && (
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
            )}
            {mapType === 'satellite' && (
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                attribution='&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
              />
            )}
            {mapType === 'terrain' && (
              <TileLayer
                url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
                attribution='Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
              />
            )}
            
            <GeoJSON data={protectedArea} style={protectedAreaStyle} />
            
            {filteredAlerts.map((alert) => (
              <Marker 
                key={alert.id} 
                position={[alert.location.lat, alert.location.lng]} 
                icon={getAlertIcon(alert.type)}
                eventHandlers={{
                  click: () => {
                    setSelectedAlert(alert);
                  }
                }}
              >
                <Popup>
                  <div className="text-sm">
                    <div className="font-semibold">{alert.region}</div>
                    <div className="text-gray-700">{alert.description}</div>
                  </div>
                </Popup>
              </Marker>
            ))}
            
            <LocateControl />
            
            <div className="leaflet-top leaflet-left" style={{ zIndex: 999, marginTop: '10px' }}>
              <div className="leaflet-control leaflet-bar shadow-none">
                <div className="bg-white rounded-md shadow p-1">
                  <button 
                    className="flex items-center justify-center w-8 h-8 rounded hover:bg-gray-100 transition-colors"
                    onClick={() => mapRef.current?.zoomIn()}
                    title="Zoom in"
                  >
                    <MdAdd className="text-gray-700" />
                  </button>
                  <button 
                    className="flex items-center justify-center w-8 h-8 rounded hover:bg-gray-100 transition-colors"
                    onClick={() => mapRef.current?.zoomOut()}
                    title="Zoom out"
                  >
                    <MdRemove className="text-gray-700" />
                  </button>
                </div>
              </div>
            </div>
          </MapContainer>
          
          {/* Alert detail panel (conditionally rendered) */}
          {selectedAlert && (
            <div className="absolute top-4 right-4 w-80 bg-white rounded-lg shadow-lg overflow-hidden max-h-[calc(100%-2rem)] flex flex-col">
              <div className={`${getAlertTypeColor(selectedAlert.type)} p-4 text-white`}>
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold">{selectedAlert.region}</h3>
                  <button 
                    className="p-1 hover:bg-white/10 rounded-full transition-colors"
                    onClick={() => setSelectedAlert(null)}
                  >
                    <MdClose />
                  </button>
                </div>
                <p className="text-sm text-white/90 mt-1">{selectedAlert.description}</p>
              </div>
              
              <div className="p-4 overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  {getStatusBadge(selectedAlert.status)}
                  <div className="flex items-center text-xs">
                    <div className={`w-2 h-2 rounded-full ${getSeverityColor(selectedAlert.severity)} mr-1`}></div>
                    <span className="capitalize text-gray-700">{selectedAlert.severity} severity</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-4">
                  <div>
                    <span className="text-gray-500 block text-xs">Date Reported</span>
                    <span className="font-medium">{selectedAlert.dateReported}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-xs">Affected Area</span>
                    <span className="font-medium">{selectedAlert.affectedArea}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-xs">Ecosystem</span>
                    <span className="font-medium capitalize">{selectedAlert.ecosystemType}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-xs">Threat Level</span>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className={`h-2 rounded-full ${getSeverityColor(selectedAlert.severity)}`} 
                        style={{ width: `${(selectedAlert.threatLevel / 10) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                
                {selectedAlert.images && selectedAlert.images.length > 0 && (
                  <div className="mb-4">
                    <span className="text-gray-500 block text-xs mb-1">Imagery</span>
                    <div className="rounded-lg overflow-hidden border border-gray-200">
                      <img 
                        src={selectedAlert.images[0]} 
                        alt={selectedAlert.type} 
                        className="w-full h-32 object-cover"
                      />
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <button className="text-xs bg-primary text-white rounded-md px-3 py-1.5 flex items-center">
                    <MdInfoOutline className="mr-1" /> Details
                  </button>
                  <button className="text-xs bg-gray-100 text-gray-700 rounded-md px-3 py-1.5 flex items-center">
                    <MdOutlineShare className="mr-1" /> Share
                  </button>
                  <button className="text-xs bg-gray-100 text-gray-700 rounded-md px-3 py-1.5 flex items-center">
                    <MdOutlineHelp className="mr-1" /> Report
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Map; 