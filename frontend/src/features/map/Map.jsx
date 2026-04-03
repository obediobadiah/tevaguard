import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, WMSTileLayer, Marker, Popup, GeoJSON, useMap, Circle, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MdLayers,
  MdWarning,
  MdWater,
  MdLocalFireDepartment,
  MdZoomOutMap,
  MdSearch,
  MdClose,
  MdOutlineMyLocation,
  MdOutlineShare,
  MdDownload,
  MdOutlineAnalytics,
  MdOutlineSettings,
  MdChevronRight,
  MdChevronLeft,
  MdAdd,
  MdRemove,
  MdOutlineRefresh,
  MdInfoOutline,
  MdSatelliteAlt,
  MdTerrain,
  MdMap as MdMapIcon,
  MdOutlineForest,
  MdSailing,
  MdConstruction,
  MdCheckCircle,
  MdAccessTime,
  MdShare,
  MdOutlineDirectionsCar,
  MdPublic,
  MdAnchor,
  MdPets
} from 'react-icons/md';
import { alertAPI, protectedAreaAPI, mapAPI, geographyAPI } from '../../utils/api';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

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
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  }),
  deforestation: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  }),
  pollution: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  }),
  mining: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-violet.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  }),
  fishing: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  }),
  inland_fishing_risk: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  })
};

function LocateControl() {
  const map = useMap();
  const handleLocate = () => map.locate({ setView: true, maxZoom: 16 });
  return (
    <div className="leaflet-bottom leaflet-right mb-8 mr-4 md:mr-8" style={{ zIndex: 999 }}>
      <button
        className="w-14 h-14 bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl flex items-center justify-center hover:bg-white hover:scale-110 active:scale-95 transition-all text-primary border border-white/50"
        onClick={handleLocate}
        title="Locate me"
      >
        <MdOutlineMyLocation className="text-3xl" />
      </button>
    </div>
  );
}

// Fix for Leaflet size issues in flex/dynamic containers
function MapInvalidator() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 500);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

const Map = () => {
  const { currentUser, userCountry } = useAuth();
  const { showToast } = useToast();
  const role = currentUser?.role || 'observer';
  const isAdmin = role === 'admin';
  const isObserver = role === 'observer';

  const [activeCountry, setActiveCountry] = useState(null);
  const [availableProvinces, setAvailableProvinces] = useState([]);
  const [countryGeoJSON, setCountryGeoJSON] = useState(null);
  const [selectedProvinceObj, setSelectedProvinceObj] = useState(null);

  const [showAreaModal, setShowAreaModal] = useState(false);
  const [editingArea, setEditingArea] = useState(null);
  const [areaFormData, setAreaFormData] = useState({
    name: '', description: '', status: 'Stable', biodiversity_level: 'Medium',
    ecosystem_types: '', area_size: 0, area_unit: 'km²', established_year: new Date().getFullYear(),
    boundaries: ''
  });

  const handleEditArea = (area) => {
    setEditingArea(area);
    setAreaFormData({
      name: area.properties.name || '',
      description: area.properties.description || '',
      status: area.properties.status || 'Stable',
      biodiversity_level: area.properties.biodiversity_level || 'Medium',
      ecosystem_types: area.properties.ecosystem_types || '',
      area_size: area.properties.area || 0,
      area_unit: area.properties.area_unit || 'km²',
      established_year: area.properties.establishment_year || new Date().getFullYear(),
      boundaries: JSON.stringify(area.geometry, null, 2)
    });
    setShowAreaModal(true);
  };

  const handleDeleteArea = async (id) => {
    if (!window.confirm("Delete this protected area? This action cannot be reversed.")) return;
    try {
      await protectedAreaAPI.deleteProtectedArea(id);
      setSelectedArea(null);
      const geoJSONResponse = await protectedAreaAPI.getGeoJSON();
      setProtectedAreasGeoJSON(geoJSONResponse.data);
      showToast("Protected area removed successfully.", "success");
    } catch (err) {
      console.error(err);
      showToast("Could not remove area.", "error");
    }
  };

  const handleSaveArea = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...areaFormData };
      if (payload.boundaries) payload.boundaries = JSON.parse(payload.boundaries);
      else payload.boundaries = null;

      if (editingArea) {
        await protectedAreaAPI.updateProtectedArea(editingArea.properties.id, payload);
        showToast("Protected area updated.", "success");
      } else {
        await protectedAreaAPI.createProtectedArea(payload);
        showToast("New protected area created.", "success");
      }
      setShowAreaModal(false);
      setEditingArea(null);
      const geoJSONResponse = await protectedAreaAPI.getGeoJSON();
      setProtectedAreasGeoJSON(geoJSONResponse.data);
    } catch (err) {
      console.error(err);
      showToast("Update failed: Please check the area coordinates.", "error");
    }
  };

  // Indicator Component for alerting
  const SelectedPulse = ({ alert }) => {
    const pulseColors = {
      high: '#ef4444', // Red-500
      medium: '#f59e0b', // Amber-500
      low: '#3b82f6' // Blue-500
    };

    return (
      <>
        <Circle
          center={[alert.latitude, alert.longitude]}
          pathOptions={{
            fillColor: pulseColors[alert.severity] || '#ffffff',
            fillOpacity: 0.9,
            color: 'white',
            weight: 2
          }}
          radius={50}
        />
        <Circle
          center={[alert.location.lat, alert.location.lng]}
          pathOptions={{
            fillColor: pulseColors[alert.severity] || '#ffffff',
            fillOpacity: 0.2,
            color: pulseColors[alert.severity] || '#ffffff',
            weight: 1,
            className: 'animate-pulse'
          }}
          radius={500}
        />
      </>
    );
  };

  const [alerts, setAlerts] = useState([]);
  const [protectedAreasGeoJSON, setProtectedAreasGeoJSON] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('layers');
  const [showSidebar, setShowSidebar] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [selectedArea, setSelectedArea] = useState(null);
  const [mapType, setMapType] = useState('streets');
  const mapRef = useRef(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });

  const handleStartDrag = (e) => {
    if (e.target.closest('button')) return;
    const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;

    setIsDragging(true);
    dragStartPos.current = {
      x: clientX - dragOffset.x,
      y: clientY - dragOffset.y
    };
  };

  useEffect(() => {
    const handleDragMove = (e) => {
      if (!isDragging) return;
      if (e.type === 'touchmove') e.preventDefault();

      const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
      const clientY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;

      setDragOffset({
        x: clientX - dragStartPos.current.x,
        y: clientY - dragStartPos.current.y
      });
    };
    const handleDragUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragUp);
      window.addEventListener('touchmove', handleDragMove, { passive: false });
      window.addEventListener('touchend', handleDragUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragUp);
      window.removeEventListener('touchmove', handleDragMove);
      window.removeEventListener('touchend', handleDragUp);
    };
  }, [isDragging]);

  useEffect(() => {
    if (!selectedAlert && !selectedArea) {
      setDragOffset({ x: 0, y: 0 });
    }
  }, [selectedAlert, selectedArea]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterArea, setFilterArea] = useState('all');
  const [filterProvince, setFilterProvince] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [filterTime, setFilterTime] = useState('');
  const [filteredAlerts, setFilteredAlerts] = useState([]);
  const [provincesGeoJSON, setProvincesGeoJSON] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [alertIntelligenceTypes, setAlertIntelligenceTypes] = useState([
    { id: 'fire', name: 'Fires', active: true, icon: <MdLocalFireDepartment className="text-error" /> },
    { id: 'deforestation', name: 'Forest Loss', active: true, icon: <MdOutlineForest className="text-warning" /> },
    { id: 'pollution', name: 'Pollution', active: true, icon: <MdWater className="text-info" /> },
    { id: 'mining', name: 'Mining', active: true, icon: <MdConstruction className="text-secondary" /> },
    { id: 'inland_fishing_risk', name: 'Inland Fishing', active: true, icon: <MdAnchor className="text-purple-500" /> },
    { id: 'fishing', name: 'Coastal Fishing', active: true, icon: <MdAnchor className="text-sky-500" /> },
  ]);

  const alertStatuses = [
    { id: 'all', label: 'All Status' },
    { id: 'active', label: 'Active' },
    { id: 'investigating', label: 'Checking' },
    { id: 'confirmed', label: 'Verified' },
    { id: 'resolved', label: 'Resolved' }
  ];

  // Default fallback center (Africa central)
  const fallbackCenter = [1.6508, 11.5571];
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (alerts.length > 0) setIsRefreshing(true);
        else setLoading(true);
        
        const params = { limit: 200 };
        // Pass user's country automatically
        if (userCountry?.id) params.country_id = userCountry.id;

        // Fetch alerts, internal protected areas
        const [alertsResponse, geoJSONResponse, provincesListResponse] = await Promise.all([
          alertAPI.getAlerts(params),
          protectedAreaAPI.getGeoJSON({ country_id: userCountry?.id }),
          geographyAPI.getProvinces(userCountry?.id)
        ]);

        // If user has a country, try to find it in the global list to get its coords and ISO code
        if (userCountry?.id) {
          try {
            const countryDetails = await geographyAPI.getCountry(userCountry.id);
            const countryData = countryDetails.data;
            setActiveCountry(countryData);

            if (mapRef.current && countryData) {
              mapRef.current.setView([countryData.latitude, countryData.longitude], 6);
            }

            // Fetch national boundary GeoJSON if ISO code is available
            if (countryData.iso_code) {
              const iso = countryData.iso_code.toUpperCase();

              // ADM0: National Boundary
              fetch(`https://raw.githubusercontent.com/johan/world.geo.json/master/countries/${iso}.geo.json`)
                .then(res => res.ok ? res.json() : null)
                .then(data => setCountryGeoJSON(data))
                .catch(() => setCountryGeoJSON(null));

              // ADM1: Provincial Boundaries (geoBoundaries)
              fetch(`https://raw.githubusercontent.com/wmgeolab/geoBoundaries/main/releaseData/gbOpen/${iso}/ADM1/geoBoundaries-${iso}-ADM1.geojson`)
                .then(res => res.ok ? res.json() : null)
                .then(data => setProvincesGeoJSON(data))
                .catch(() => setProvincesGeoJSON(null));
            } else {
              setCountryGeoJSON(null);
              setProvincesGeoJSON(null);
            }
          } catch (e) { /* ignore */ }
        }

        // Handle Provinces list for filtering
        setAvailableProvinces(provincesListResponse.data || []);

        const sortedAlerts = (alertsResponse.data || [])
          .map(alert => ({
            ...alert,
            location: {
              lat: alert.latitude || 0,
              lng: alert.longitude || 0
            }
          }))
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        setAlerts(sortedAlerts);
        setFilteredAlerts(sortedAlerts);

        const dbGeoJSON = geoJSONResponse.data || { type: "FeatureCollection", features: [] };
        setProtectedAreasGeoJSON(dbGeoJSON);
        setLoading(false);
        setIsRefreshing(false);
      } catch (err) {
        console.error('Error fetching map data:', err);
        setError('Failed to load data from the network');
        setLoading(false);
        setIsRefreshing(false);
      }
    };
    fetchData();
  }, [userCountry?.id]);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const activeIssues = alertIntelligenceTypes.filter(t => t.active).map(t => t.id);
    const filtered = alerts.filter(alert => {
      const regionMatch = (alert.region || alert.location_name || '').toLowerCase().includes(term);
      const descriptionMatch = (alert.description || '').toLowerCase().includes(term);
      const typeMatch = (filterType === 'all' || alert.type === filterType) && activeIssues.includes(alert.type);
      const statusMatch = filterStatus === 'all' || alert.status === filterStatus;
      const severityMatch = filterSeverity === 'all' || alert.severity === filterSeverity;
      const areaMatch = filterArea === 'all' || (alert.region || alert.location_name || '').toLowerCase().includes(filterArea.toLowerCase());
      const provinceMatch = filterProvince === 'all' ||
        (alert.region && alert.region.toLowerCase().includes(filterProvince.toLowerCase())) ||
        (!alert.region && (alert.location_name || '').toLowerCase().includes(filterProvince.toLowerCase()));

      // Handle array or single string for ecosystem types
      let ecoMatch = true;
      if (alert.ecosystem_type) {
        ecoMatch = activeIssues.includes(alert.ecosystem_type.toLowerCase());
      } else if (alert.ecosystem_types) {
        const types = alert.ecosystem_types.split(',').map(t => t.trim().toLowerCase());
        ecoMatch = types.some(t => activeIssues.includes(t));
      }

      let matchesDateTime = true;
      if (filterDate || filterTime) {
        const alertDateObj = new Date(alert.timestamp);
        if (filterDate && filterTime) {
          const threshold = new Date(`${filterDate}T${filterTime}`);
          matchesDateTime = alertDateObj >= threshold;
        } else if (filterDate) {
          const threshold = new Date(`${filterDate}T00:00:00`);
          matchesDateTime = alertDateObj >= threshold;
        } else if (filterTime) {
          const hours = String(alertDateObj.getHours()).padStart(2, '0');
          const minutes = String(alertDateObj.getMinutes()).padStart(2, '0');
          const seconds = String(alertDateObj.getSeconds()).padStart(2, '0');
          const localTimeStr = `${hours}:${minutes}:${seconds}`;
          matchesDateTime = localTimeStr >= filterTime;
        }
      }

      return (regionMatch || descriptionMatch) && typeMatch && statusMatch && severityMatch && areaMatch && provinceMatch && ecoMatch && matchesDateTime;
    });
    setFilteredAlerts(filtered);
  }, [alerts, searchTerm, filterType, filterStatus, filterSeverity, filterArea, filterDate, filterTime, alertIntelligenceTypes]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterStatus, filterSeverity, filterArea, filterProvince, filterDate, filterTime]);

  const totalPages = Math.ceil(filteredAlerts.length / itemsPerPage);
  const paginatedAlerts = filteredAlerts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const filteredGeoJSON = useMemo(() => {
    if (!protectedAreasGeoJSON) return null;
    return protectedAreasGeoJSON; // We don't filter the country boundary by alert type
  }, [protectedAreasGeoJSON]);

  const protectedAreaStyle = { fillColor: '#10b981', weight: 2, opacity: 1, color: '#059669', fillOpacity: 0.15 };

  const getAlertIcon = (type) => alertIcons[type] || alertIcons.fire;
  const getAlertTypeIcon = (type) => {
    switch (type) {
      case 'fire': return <MdLocalFireDepartment className="text-error" />;
      case 'deforestation': return <MdOutlineForest className="text-warning" />;
      case 'pollution': return <MdWater className="text-info" />;
      case 'fishing':
      case 'inland_fishing_risk': return <MdSailing className="text-sky-500" />;
      case 'mining': return <MdConstruction className="text-secondary" />;
      default: return <MdWarning className="text-primary" />;
    }
  };

  const getAlertTypeColor = (type) => {
    switch (type) {
      case 'fire': return 'bg-error';
      case 'deforestation': return 'bg-warning';
      case 'pollution': return 'bg-info';
      case 'fishing':
      case 'inland_fishing_risk': return 'bg-sky-500';
      case 'mining': return 'bg-secondary';
      default: return 'bg-primary';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'bg-error';
      case 'medium': return 'bg-warning';
      case 'low': return 'bg-info';
      default: return 'bg-muted-foreground';
    }
  };

  const getStatusBadge = (status) => {
    const base = "px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border";
    switch (status) {
      case 'active': return <span className={`${base} bg-error/10 text-error border-error/10`}>Active</span>;
      case 'investigating': return <span className={`${base} bg-warning/10 text-warning border-warning/10`}>Checking</span>;
      case 'confirmed': return <span className={`${base} bg-info/10 text-info border-info/10`}>Verified</span>;
      case 'resolved': return <span className={`${base} bg-success/10 text-success border-success/10`}>Resolved</span>;
      case 'monitoring': return <span className={`${base} bg-muted text-muted-foreground border-border/50`}>Monitoring</span>;
      default: return <span className={`${base} bg-muted text-muted-foreground`}>{status}</span>;
    }
  };

  const getMapIcon = (type, color) => {
    let shapeHtml = '';
    // SVG shapes for instant risk identification 
    switch (type) {
      case 'fire':
        shapeHtml = `<circle cx="10" cy="10" r="7" fill="${color}" stroke="white" stroke-width="2" />`;
        break;
      case 'deforestation':
        shapeHtml = `<path d="M10 2 L18 10 L10 18 L2 10 Z" fill="${color}" stroke="white" stroke-width="2" />`;
        break;
      case 'mining':
        shapeHtml = `<path d="M10 2 L18 6 L18 14 L10 18 L2 14 L2 6 Z" fill="${color}" stroke="white" stroke-width="2" />`;
        break;
      case 'fishing':
      case 'inland_fishing_risk':
        shapeHtml = `<path d="M10 2 L18 10 C18 16 14 18 10 18 C6 18 2 16 2 10 Z" fill="${color}" stroke="white" stroke-width="2" />`;
        break;
      case 'pollution':
        shapeHtml = `<rect x="3" y="3" width="14" height="14" fill="${color}" stroke="white" stroke-width="2" />`;
        break;
      default:
        shapeHtml = `<circle cx="10" cy="10" r="7" fill="${color}" stroke="white" stroke-width="2" />`;
    }

    return L.divIcon({
      className: 'map-icon',
      html: `<svg width="20" height="20" viewBox="0 0 20 20" style="filter: drop-shadow(0 0 3px ${color}88);">${shapeHtml}</svg>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      popupAnchor: [0, -10]
    });
  };

  const toggleAlertIntelligence = (id) => {
    setAlertIntelligenceTypes(prev => prev.map(t => t.id === id ? { ...t, active: !t.active } : t));
  };

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col justify-center items-center rounded-[2.5rem] p-12 relative overflow-hidden">
        {/* <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-[100px] animate-pulse"></div> */}
        {/* <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-[120px] animate-pulse-soft"></div> */}
        <div className="relative z-10 flex flex-col justify-center items-center">
          <div className="w-32 h-32 relative mb-10">
            <div className="absolute inset-0 border-4 border-primary/20 rounded-[2.5rem] animate-ping opacity-20"></div>
            <div className="absolute inset-0 border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent rounded-[2.5rem] animate-spin"></div>
            <div className="absolute inset-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl flex items-center justify-center">
              <img src="/images/tevaguard-logo.svg" alt="TevaGuard" className="w-16 h-16 object-contain animate-pulse-soft" />
            </div>
          </div>
          <div className="text-center group">
            <h3 className="text-3xl font-black font-display text-primary-hover uppercase tracking-[-0.04em] mb-2 scale-110">
              TEVA<span className="text-primary">GUARD</span> <span className="text-primary-hover/30">EXPLORER</span>
            </h3>
            <div className="flex items-center justify-center gap-3">
              <div className="h-0.5 w-6 bg-primary/30 rounded-full"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary-light">Loading Map...</p>
              <div className="h-0.5 w-6 bg-primary/30 rounded-full"></div>
            </div>
          </div>
          <div className="mt-12 flex gap-1.5">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: `${i * 0.2}s` }}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-full bg-error/5 p-12 rounded-[2.5rem] border border-error/10">
        <div className="w-20 h-20 bg-error/10 rounded-3xl flex items-center justify-center text-error mb-6"><MdWarning className="text-5xl" /></div>
        <h3 className="text-2xl font-black font-display text-foreground uppercase tracking-tight">{error}</h3>
        <button onClick={() => window.location.reload()} className="mt-8 btn-premium py-4 px-10 rounded-2xl">
          <MdOutlineRefresh className="text-xl" /> <span className="ml-2 uppercase tracking-widest text-xs font-black">Reload Map</span>
        </button>
      </div>
    );
  }

  return (
    <div className="h-auto md:h-[calc(100vh-2rem)] flex flex-col md:flex-row md:overflow-hidden rounded-[2.5rem] glass-card border-white/20 relative animate-visible">
      {isRefreshing && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[10000] glass px-4 py-2 rounded-2xl border-white/50 flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span className="text-[10px] font-black uppercase tracking-widest text-primary">Updating Feed...</span>
        </div>
      )}
      {/* Sidebar - Block layout on mobile (auto height), side-by-side on desktop */}
      <div className={`glass border-b md:border-b-0 md:border-r border-white/20 overflow-hidden transition-all duration-500 flex flex-col z-[40] shadow-2xl relative ${showSidebar ? 'w-full md:w-96 h-auto md:h-full opacity-100' : 'h-0 md:h-full md:w-0 opacity-0'}`}>
        {showSidebar && (
          <div className="flex flex-col h-full w-full">
            <div className="p-6 lg:p-8 bg-white/5 border-b border-white/10 flex justify-between items-center">
              <div>
                <h2 className="text-xl lg:text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight">Ecosystem <span className="text-primary">Explorer</span></h2>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-1 text-primary/60">Map Connection</p>
              </div>
              <button className="w-10 h-10 rounded-2xl glass flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90" onClick={() => setShowSidebar(false)}>
                <MdClose className="text-2xl md:hidden" />
                <MdChevronLeft className={`text-2xl transition-transform duration-500 hidden md:block ${showSidebar ? '' : 'rotate-180'}`} />
              </button>
            </div>

            <div className="p-6 border-b border-white/10 bg-white/5 space-y-4">
              <div className="relative group">
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search areas..." className="w-full bg-muted/50 border border-border/50 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium text-sm" />
                <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-muted-foreground group-focus-within:text-primary" />
              </div>

              <div className="mt-4">
                <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">{userCountry?.name || 'Country'} Area Filter</label>
                <select
                  className="w-full bg-primary/5 border border-primary/20 rounded-2xl py-3 px-4 text-xs font-black text-primary uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
                  value={filterProvince}
                  onChange={(e) => {
                    setFilterProvince(e.target.value);
                    if (e.target.value !== 'all') {
                      const prov = availableProvinces.find(p => p.name === e.target.value);
                      if (prov) {
                        setSelectedProvinceObj(prov);

                        // Fit to area: Try to find GeoJSON for this province to fit bounds
                        if (provincesGeoJSON) {
                          const feature = provincesGeoJSON.features.find(f =>
                          (f.properties?.shapeName?.toLowerCase() === prov.name.toLowerCase() ||
                            f.properties?.ADM1_EN?.toLowerCase() === prov.name.toLowerCase() ||
                            f.properties?.name?.toLowerCase() === prov.name.toLowerCase() ||
                            f.properties?.PROVINCE?.toLowerCase() === prov.name.toLowerCase() ||
                            f.properties?.PROVINCE_NAME?.toLowerCase() === prov.name.toLowerCase())
                          );

                          if (feature && mapRef.current) {
                            const bounds = L.geoJSON(feature).getBounds();
                            // Fit to area: Increased padding to ensure full province visibility
                            mapRef.current.fitBounds(bounds, { padding: [80, 80], maxZoom: 9, animate: true });
                            return;
                          }
                        }

                        // Fallback to flyTo if no GeoJSON match
                        mapRef.current?.flyTo([prov.latitude, prov.longitude], 10);
                      }
                    } else {
                      setSelectedProvinceObj(null);
                    }
                  }}
                >
                  <option value="all">All Provinces</option>
                  {availableProvinces.map(p => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex p-1.5 gap-2 bg-muted/30 mx-4 lg:mx-6 mt-6 rounded-2xl border border-border/50">
              <button className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'layers' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`} onClick={() => setActiveTab('layers')}><MdLayers className="text-lg" /> Layers</button>
              <button className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'alerts' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`} onClick={() => setActiveTab('alerts')}><MdWarning className="text-lg" /> Alerts <span className="bg-primary/10 px-2 py-0.5 rounded-full text-[9px]">{filteredAlerts.length}</span></button>
            </div>

            <div className="flex-1 max-h-[400px] lg:max-h-full overflow-y-auto custom-scrollbar p-6">
              {activeTab === 'layers' ? (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-[9px] lg:text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 lg:ml-1">Map Style</h3>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 lg:gap-3">
                      {[
                        { id: 'streets', label: 'OpenStreet', icon: <MdMapIcon /> },
                        { id: 'google_streets', label: 'Google Maps', icon: <MdOutlineDirectionsCar /> },
                        { id: 'google_satellite', label: 'Satellite+', icon: <MdPublic className="text-blue-400" /> },
                        { id: 'satellite', label: 'Esri World', icon: <MdSatelliteAlt /> },
                        { id: 'terrain', label: 'Topography', icon: <MdTerrain /> },
                        { id: 'sentinel2', label: 'ESA S2', icon: <MdSatelliteAlt className="text-warning" /> }
                      ].map(type => (
                        <button key={type.id} title={type.id === 'sentinel2' ? "Requires Sentinel Hub Instance ID in .env" : "Map Layer"} className={`p-3 lg:p-4 rounded-[1.5rem] lg:rounded-3xl text-center transition-all flex flex-col items-center gap-2 group border ${mapType === type.id ? 'bg-primary/5 border-primary/20 text-primary shadow-sm' : 'bg-muted/30 border-transparent hover:bg-muted/50 text-muted-foreground'}`} onClick={() => setMapType(type.id)}>
                          <span className="text-xl lg:text-2xl transition-transform group-hover:scale-110">{type.icon}</span>
                          <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest">{type.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-[9px] lg:text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 lg:ml-1">Alert Types</h3>
                    <div className="space-y-2 lg:space-y-3">
                      {alertIntelligenceTypes.map(type => (
                        <button key={type.id} className={`w-full flex items-center p-2 lg:p-3 rounded-2xl transition-all border ${type.active ? 'bg-primary/5 border-primary/20 shadow-sm' : 'bg-muted/30 border-transparent text-muted-foreground opacity-60'}`} onClick={() => toggleAlertIntelligence(type.id)}>
                          <span className={`w-8 h-8 lg:w-10 lg:h-10 rounded-xl flex items-center justify-center text-lg lg:text-xl mr-3 lg:mr-4 ${type.active ? 'bg-white shadow-sm' : 'bg-muted/50'}`}>{type.icon}</span>
                          <span className="font-bold text-xs lg:text-sm flex-1 text-left">{type.name}</span>
                          <div className={`w-4 h-4 lg:w-5 lg:h-5 rounded-full border-2 flex items-center justify-center transition-all ${type.active ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>{type.active && <MdCheckCircle className="text-white text-[8px] lg:text-[10px]" />}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-6 bg-nature-gradient rounded-[2rem] border border-primary/10 relative overflow-hidden group">
                    <div className="relative z-10">
                      <h3 className="text-[11px] lg:text-sm font-black text-foreground uppercase tracking-tight mb-2">Protected Area</h3>
                      <div className="flex items-center gap-2 lg:gap-3 mb-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[11px] lg:text-xs font-bold">{selectedArea ? selectedArea.properties.name : "System Standby"}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground">Status</span>
                          <p className="text-[10px] lg:text-xs font-bold text-primary">{selectedArea?.properties.status || "Active Protection"}</p>
                        </div>
                        <div className="space-y-1 text-right">
                          <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground">Biodiversity</span>
                          <p className="text-[10px] lg:text-xs font-bold">{selectedArea?.properties.biodiversity_level || "Monitoring"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="bg-muted/30 p-4 rounded-[1.5rem] border border-border/50">
                    <h3 className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3 ml-1">Alert Status</h3>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {alertStatuses.map(status => (
                        <button
                          key={status.id}
                          onClick={() => setFilterStatus(status.id)}
                          className={`px-2.5 py-1 rounded-xl text-[8px] lg:text-[9px] font-black uppercase tracking-widest transition-all border ${filterStatus === status.id
                            ? 'bg-primary border-primary text-white shadow-md'
                            : 'bg-white border-border/50 text-muted-foreground hover:bg-muted'
                            }`}
                        >
                          {status.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">Issue Type</label>
                        <select
                          className="w-full bg-white border border-border/50 rounded-xl py-2 px-3 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                          value={filterType}
                          onChange={(e) => setFilterType(e.target.value)}
                        >
                          <option value="all">All Types</option>
                          <option value="fire">Fire</option>
                          <option value="deforestation">Deforestation</option>
                          <option value="pollution">Pollution</option>
                          <option value="mining">Illegal Mining</option>
                          {/* <option value="fishing">Maritime Breach</option> */}
                          <option value="inland_fishing_risk">Illegal Fishing</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        <div>
                          <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">Severity</label>
                          <select
                            className="w-full bg-white border border-border/50 rounded-xl py-2 px-3 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                            value={filterSeverity}
                            onChange={(e) => setFilterSeverity(e.target.value)}
                          >
                            <option value="all">All Levels</option>
                            <option value="high">Critical</option>
                            <option value="medium">Elevated</option>
                            <option value="low">Standard</option>
                          </select>
                        </div>
                        {/* <div>
                          <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">Sector</label>
                          <select
                            className="w-full bg-white border border-border/50 rounded-xl py-2 px-3 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                            value={filterArea}
                            onChange={(e) => setFilterArea(e.target.value)}
                          >
                            <option value="all">All Sectors</option>
                            {protectedAreasGeoJSON?.features.map((f, i) => (
                              <option key={i} value={f.properties.name}>{f.properties.name}</option>
                            ))}
                          </select>
                        </div> */}
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-3">
                        <div>
                          <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">Date Span</label>
                          <input
                            type="date"
                            className="w-full bg-white border border-border/50 rounded-xl py-2 px-3 text-xs font-bold text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                            value={filterDate}
                            onChange={(e) => setFilterDate(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">Time Stamp</label>
                          <input
                            type="time"
                            step="1"
                            className="w-full bg-white border border-border/50 rounded-xl py-2 px-3 text-xs font-bold text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                            value={filterTime}
                            onChange={(e) => setFilterTime(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 mt-3">
                        <button onClick={() => { setSearchTerm(''); setFilterStatus('all'); setFilterType('all'); setFilterSeverity('all'); setFilterArea('all'); setFilterProvince('all'); setFilterDate(''); setFilterTime(''); }}
                          className="text-[9px] py-3 px-3 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white lg:text-[10px] font-black uppercase"
                        >
                          Reset Scan
                        </button>
                      </div>

                    </div>
                  </div>
                  <div className="space-y-3 lg:space-y-4 pt-2">
                    {filteredAlerts.length === 0 ? (
                      <div className="p-8 lg:p-12 text-center bg-muted/20 rounded-3xl border border-dashed border-border/50">
                        <MdInfoOutline className="text-3xl lg:text-4xl text-muted-foreground/30 mx-auto mb-3" />
                        <h3 className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Zero vectors found</h3>
                      </div>
                    ) : paginatedAlerts.map(alert => (
                      <div key={alert.id} className={`p-4 lg:p-5 glass-card !shadow-sm group cursor-pointer border-transparent hover:border-primary/30 ${selectedAlert?.id === alert.id ? 'ring-2 ring-primary ring-inset !bg-primary/[0.03]' : ''}`} onClick={() => { setSelectedAlert(alert); setSelectedArea(null); mapRef.current?.flyTo([alert.location.lat, alert.location.lng], 14); }}>
                        <div className="flex items-start gap-3 lg:gap-4">
                          <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-2xl ${getAlertTypeColor(alert.type)} bg-opacity-10 flex items-center justify-center text-lg lg:text-xl flex-shrink-0 transition-transform group-hover:scale-110 shadow-sm`}>{getAlertTypeIcon(alert.type)}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-2"><h4 className="text-[11px] lg:text-xs font-black uppercase tracking-tight text-foreground truncate">{alert.region || alert.location_name}</h4><div className={`w-1.5 h-1.5 rounded-full ${getSeverityColor(alert.severity)}`}></div></div>
                            <p className="text-[10px] lg:text-[11px] text-muted-foreground font-medium line-clamp-2 mb-3">"{alert.description}"</p>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 font-black">
                              <div className="flex items-center gap-1.5 text-[8px] lg:text-[9px] uppercase tracking-widest text-muted-foreground/60 leading-none">
                                <MdAccessTime />
                                {new Date(alert.timestamp).toLocaleDateString()}
                              </div>
                              <div className="flex items-center">
                                {getStatusBadge(alert.status)}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {activeTab === 'alerts' && filteredAlerts.length > itemsPerPage && (
                    <div className="mt-4 pb-6">
                      <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        compact={true}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col relative bg-muted/10 overflow-hidden min-h-[75vh] md:min-h-0 h-[75vh] md:h-full">
        {/* Responsive Map Header */}
        <div className="absolute top-4 left-4 right-4 lg:top-6 lg:left-6 lg:right-6 z-[9999] flex justify-between items-center pointer-events-none">
          <div className="flex items-center gap-2 lg:gap-3 pointer-events-auto">
            {!showSidebar && (
              <button
                className="group flex items-center bg-primary rounded-xl lg:rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all duration-500 overflow-hidden pr-3 lg:pr-6"
                onClick={() => setShowSidebar(true)}
              >
                <div className="w-10 h-10 lg:w-14 lg:h-14 bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <MdChevronRight className="text-2xl lg:text-3xl text-white" />
                </div>
                <div className="pl-2 lg:pl-4 text-left hidden sm:block">
                  <p className="text-[7px] lg:text-[8px] font-black text-white/50 uppercase tracking-[0.3em] leading-none mb-1">Unlock Data</p>
                  <p className="text-[9px] lg:text-[11px] font-black text-white uppercase tracking-widest leading-none">Open Explorer</p>
                </div>
              </button>
            )}
            <div className="glass px-3 lg:px-6 py-2 lg:py-4 rounded-xl lg:rounded-2xl flex items-center gap-2 lg:gap-4 shadow-2xl border-white/50 backdrop-blur-xl">
              <div className="relative flex h-2 w-2 lg:h-3 lg:w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 lg:h-3 lg:w-3 bg-success shadow-sm"></span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.2em] text-foreground leading-none mb-1">Sector 7 Uplink</span>
                <span className="text-[7px] lg:text-[9px] font-bold text-primary/60 uppercase leading-none hidden sm:block">Live Telemetry Feed</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 lg:gap-3 pointer-events-auto">
            <div className="flex glass p-1 lg:p-1.5 rounded-xl lg:rounded-2xl border-white/50 shadow-xl">
              <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-[0.5rem] lg:rounded-xl hover:bg-white/50 flex items-center justify-center text-muted-foreground hover:text-primary"><MdDownload className="text-lg lg:text-xl" /></button>
              <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-[0.5rem] lg:rounded-xl hover:bg-white/50 flex items-center justify-center text-muted-foreground hover:text-primary hidden md:flex"><MdOutlineShare className="text-lg lg:text-xl" /></button>
              <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-[0.5rem] lg:rounded-xl hover:bg-white/50 flex items-center justify-center text-muted-foreground hover:text-primary"><MdOutlineSettings className="text-lg lg:text-xl" /></button>
              {isAdmin && (
                <button
                  onClick={() => {
                    setEditingArea(null);
                    setAreaFormData({ name: '', description: '', status: 'Stable', biodiversity_level: 'Medium', ecosystem_types: '', area_size: 0, area_unit: 'km²', established_year: new Date().getFullYear(), boundaries: '' });
                    setShowAreaModal(true);
                  }}
                  className="w-8 h-8 lg:w-10 lg:h-10 bg-primary/10 rounded-[0.5rem] lg:rounded-xl hover:bg-primary/20 flex items-center justify-center text-primary transition-colors" title="Create Sector Uplink">
                  <MdAdd className="text-lg lg:text-xl" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 relative h-full w-full">
          <MapContainer
            center={activeCountry ? [activeCountry.latitude, activeCountry.longitude] : fallbackCenter}
            zoom={activeCountry ? 6 : 4}
            style={{ height: '100%', width: '100%', minHeight: '1000px' }}
            zoomControl={false}
            ref={mapRef}
          >
            <MapInvalidator />
            {mapType === 'streets' && <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />}
            {mapType === 'satellite' && <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" attribution='Esri' />}
            {mapType === 'terrain' && <TileLayer url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png" attribution='OpenTopoMap' />}

            {/* Google Maps Premium Layers */}
            {mapType === 'google_streets' && <TileLayer url="https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}" subdomains={['mt0', 'mt1', 'mt2', 'mt3']} attribution='&copy; Google Maps' />}
            {mapType === 'google_satellite' && <TileLayer url="https://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}" subdomains={['mt0', 'mt1', 'mt2', 'mt3']} attribution='&copy; Google Maps Satellite' />}

            {/* Active Country Highlight Layer (Solid) */}
            {countryGeoJSON && (
              <GeoJSON
                data={countryGeoJSON}
                style={{
                  color: '#22c55e',
                  weight: 3,
                  fillColor: 'rgba(34, 197, 94, 0.1)',
                  fillOpacity: 0.1,
                  dashArray: '',
                }}
              />
            )}

            {/* Provincial Boundaries & Highlight (Blue) */}
            {provincesGeoJSON && (
              <GeoJSON
                data={provincesGeoJSON}
                style={(feature) => {
                  const isSelected = filterProvince && filterProvince !== 'all' &&
                    (feature.properties.shapeName?.toLowerCase() === filterProvince.toLowerCase() ||
                      feature.properties.ADM1_EN?.toLowerCase() === filterProvince.toLowerCase() ||
                      feature.properties.name?.toLowerCase() === filterProvince.toLowerCase() ||
                      feature.properties.PROVINCE?.toLowerCase() === filterProvince.toLowerCase() ||
                      feature.properties.PROVINCE_NAME?.toLowerCase() === filterProvince.toLowerCase());

                  return {
                    color: isSelected ? '#3b82f6' : 'rgba(255, 255, 255, 0.1)',
                    weight: isSelected ? 3 : 1,
                    fillColor: isSelected ? '#3b82f6' : 'transparent',
                    fillOpacity: isSelected ? 0.3 : 0,
                    className: isSelected ? 'province-highlight' : ''
                  };
                }}
              />
            )}

            {/* ESA Sentinel-2 Web Map Service (WMS) Hook */}
            {mapType === 'sentinel2' && (
              <WMSTileLayer
                url={`https://services.sentinel-hub.com/ogc/wms/${process.env.REACT_APP_SENTINEL_HUB_INSTANCE_ID}`}
                layers="1_TRUE_COLOR" // Automatically maps to the real optical satellite feed
                format="image/jpeg" // HUGE SPEED BOOST: JPEG compresses strictly 10x faster than PNG for raw satellite imagery pipelines
                transparent={false} // Halts the CPU from generating invisible transparency alpha-channels for solid earth tiles
                version="1.3.0" // CRITICAL FIX: Forces Leaflet to map the axes correctly for Copernicus/ESA EPSG protocols
                maxcc="20" // Limits visual imagery to blocks with under 20% cloud cover to prevent solid white blocks
                minZoom={8} // Stops the map from crashing when attempting to render continental scale 10m resolutions
                maxZoom={16}
                attribution='&copy; Copernicus Sentinel data, processed by Sentinel Hub'
              />
            )}

            {filteredGeoJSON && filteredGeoJSON.features.length > 0 && (
              <GeoJSON
                key={filteredGeoJSON.features.map(f => f.properties.id || f.properties.name).join('-') + '-' + filteredGeoJSON.features.length}
                data={filteredGeoJSON}
                style={protectedAreaStyle}
                onEachFeature={(feature, layer) => {
                  layer.on('click', (e) => {
                    L.DomEvent.stopPropagation(e);
                    setSelectedArea(feature);
                    setSelectedAlert(null);
                  });
                }}
              />
            )}

            {/* Province Highlighting Layer - Solid Blue Tactical Silhouette */}
            {filterProvince !== 'all' && provincesGeoJSON && (
              <GeoJSON
                key={`province-highlight-${filterProvince}`}
                data={provincesGeoJSON.features.filter(f =>
                (f.properties?.shapeName?.toLowerCase() === filterProvince.toLowerCase() ||
                  f.properties?.ADM1_EN?.toLowerCase() === filterProvince.toLowerCase() ||
                  f.properties?.name?.toLowerCase() === filterProvince.toLowerCase() ||
                  f.properties?.PROVINCE?.toLowerCase().includes(filterProvince.toLowerCase()))
                )}
                style={{
                  fillColor: '#3b82f6',
                  weight: 4,
                  opacity: 1,
                  color: '#2563eb', // Solid Deep Blue
                  fillOpacity: 0.35,
                  dashArray: '' // Ensure solid line as requested
                }}
              />
            )}

            {selectedAlert && <SelectedPulse alert={selectedAlert} />}

            {filteredAlerts.map((alert) => {
              const severityColors = {
                high: '#ef4444',
                medium: '#f59e0b',
                low: '#3b82f6'
              };
              const color = severityColors[alert.severity] || '#94a3b8';
              const isSelected = selectedAlert?.id === alert.id;

              return (
                <React.Fragment key={alert.id}>
                  {/* The Sentinel Base: ONLY visible when the intelligence vector is engaged (selected) */}
                  {isSelected && (
                    <CircleMarker
                      center={[alert.latitude, alert.longitude]}
                      radius={16}
                      pathOptions={{
                        fillColor: color,
                        fillOpacity: 0.25,
                        color: color,
                        weight: 2,
                        dashArray: '4, 6'
                      }}
                    />
                  )}

                  {/* The indicator: Permanent shape-coded marker for all threats */}
                  <Marker
                    position={[alert.latitude, alert.longitude]}
                    icon={getMapIcon(alert.type, color)}
                    eventHandlers={{
                      click: (e) => {
                        L.DomEvent.stopPropagation(e);
                        setSelectedAlert(alert);
                        setSelectedArea(null);
                      }
                    }}
                  >
                    <Popup className="premium-popup">
                      <div className="p-1">
                        <div className="font-black font-display uppercase text-[10px] text-primary mb-1">{alert.type} alert</div>
                        <div className="text-xs font-bold text-foreground mb-1">{alert.region || alert.location_name}</div>
                        {alert.severity && <div className="text-[10px] font-bold text-warning mb-1 uppercase tracking-widest">Urgency: {alert.severity}</div>}
                        <div className="text-[10px] text-muted-foreground leading-relaxed italic border-t border-border/30 pt-1 mt-1">"{alert.description}"</div>
                      </div>
                    </Popup>
                  </Marker>
                </React.Fragment>
              );
            })}
            <LocateControl />
            <div className="leaflet-top leaflet-right" style={{ zIndex: 999, marginTop: '80px', marginRight: '12px' }}>
              <div className="leaflet-control leaflet-bar shadow-none border-none bg-transparent">
                <div className="glass p-1 lg:p-1.5 rounded-xl lg:rounded-2xl flex flex-col gap-2 shadow-2xl border-white/50">
                  <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-[0.5rem] lg:rounded-xl hover:bg-white flex items-center justify-center text-foreground transition-all" onClick={() => mapRef.current?.zoomIn()}><MdAdd className="text-xl" /></button>
                  <div className="h-[1px] bg-border/50 mx-2"></div>
                  <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-[0.5rem] lg:rounded-xl hover:bg-white flex items-center justify-center text-foreground transition-all" onClick={() => mapRef.current?.zoomOut()}><MdRemove className="text-xl" /></button>
                </div>
              </div>
            </div>
          </MapContainer>

          {(selectedAlert || selectedArea) && (
            <div
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[90%] md:translate-x-0 md:left-auto md:top-24 md:right-6 md:bottom-auto md:w-96 glass-card shadow-[0_30px_100px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col z-[9999] border-white/40 backdrop-blur-3xl select-none"
              style={{
                transform: (typeof window !== 'undefined' && window.innerWidth < 768)
                  ? `translate(calc(-50% + ${dragOffset.x}px), ${dragOffset.y}px)`
                  : `translate(${dragOffset.x}px, ${dragOffset.y}px)`,
                opacity: 1,
                transition: isDragging ? 'none' : 'transform 0.3s ease-out'
              }}
            >
              <div
                className="relative h-32 md:h-44 overflow-hidden group cursor-grab active:cursor-grabbing touch-none"
                onMouseDown={handleStartDrag}
                onTouchStart={handleStartDrag}
              >
                <div className={`${selectedAlert ? getAlertTypeColor(selectedAlert.type) : 'bg-success'} absolute inset-0 opacity-80 mix-blend-multiply transition-opacity z-0`}></div>
                <img
                  src={selectedAlert && selectedAlert.images && selectedAlert.images.length > 0
                    ? `${API_URL}${selectedAlert.images[0]}`
                    : (selectedAlert ? `https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=400&q=60` : `https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=400&q=60`)}
                  alt={selectedAlert ? selectedAlert.type : selectedArea.properties.name}
                  className="w-full h-full object-cover z-[-1]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
                <div className="absolute inset-0 p-4 lg:p-8 flex flex-col justify-end z-20">
                  <div className="flex justify-between items-start mb-2">
                    <div className={`p-2 lg:p-2.5 rounded-xl lg:rounded-2xl bg-white shadow-xl text-xl lg:text-2xl group-hover:scale-110 transition-transform ${selectedAlert ? getAlertTypeColor(selectedAlert.type).replace('bg-', 'text-') : 'text-success'}`}>
                      {selectedAlert ? getAlertTypeIcon(selectedAlert.type) : <MdCheckCircle />}
                    </div>
                    <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl lg:rounded-2xl glass flex items-center justify-center text-white hover:bg-white hover:text-primary transition-all shadow-xl" onClick={() => { setSelectedAlert(null); setSelectedArea(null); }}>
                      <MdClose className="text-xl" />
                    </button>
                  </div>
                  <p className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.3em] text-white/70 mb-1">{selectedAlert ? `${selectedAlert.type} alert detected` : "Protected Area Info"}</p>
                  <h3 className="text-[8px] lg:text-[15px] font-black font-display text-white m-0 uppercase tracking-tight">{selectedAlert ? (selectedAlert.region || selectedAlert.location_name) : selectedArea.properties.name}</h3>
                </div>
              </div>
              <div className="p-4 lg:p-8 space-y-4 lg:space-y-6 max-h-[40vh] md:max-h-[50vh] overflow-y-auto custom-scrollbar">

                <div className="flex items-center justify-between">
                  {selectedAlert ? getStatusBadge(selectedAlert.status) : <span className="px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border bg-success/10 text-success border-success/10">{selectedArea.properties.status || "Active Protection"}</span>}
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Priority</span>
                    <div className="flex gap-0.5">
                      {selectedAlert ?
                        <div className={`text-[10px] font-bold uppercase tracking-widest ${getSeverityColor(selectedAlert.severity).replace('bg-', 'text-')}`}>
                          {selectedAlert.severity}
                        </div>
                        : <div className="text-[10px] font-bold text-primary">{selectedArea.properties.biodiversity_level || "Critical"}</div>
                      }
                    </div>
                  </div>
                </div>

                <div className="bg-muted/30 p-4 lg:p-5 rounded-2xl lg:rounded-3xl border border-border/50">
                  <p className="text-[11px] lg:text-sm font-medium leading-relaxed m-0 italic text-foreground text-center">
                    "{selectedAlert ? selectedAlert.description : (selectedArea.properties.description || "Real-time monitoring of important biodiversity areas.")}"
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 lg:gap-6 pb-2">
                  <div className="space-y-0.5 lg:space-y-1">
                    <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground block">{selectedAlert ? "Verification" : "Established"}</span>
                    <div className="flex items-center gap-1.5 text-[10px] lg:text-xs font-bold leading-none">
                      <MdAccessTime className="text-primary text-sm shrink-0" />
                      <span className="truncate">{selectedAlert ? new Date(selectedAlert.timestamp).toLocaleTimeString() : (selectedArea.properties.establishment_year || "Unknown")}</span>
                    </div>
                  </div>
                  <div className="space-y-0.5 lg:space-y-1">
                    <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground block text-right md:text-left">Area Size</span>
                    <div className="flex items-center justify-end md:justify-start gap-1.5 text-[10px] lg:text-xs font-bold leading-none">
                      <MdZoomOutMap className="text-primary text-sm shrink-0" />
                      {selectedAlert ? selectedAlert.affected_area : `${selectedArea.properties.area || "?"} ${selectedArea.properties.area_unit || "km²"}`}
                    </div>
                  </div>
                </div>

                {selectedAlert && (
                  <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
                    <h4 className="text-[9px] font-black uppercase tracking-widest text-primary mb-2">Satellite Information</h4>
                    <div className="grid grid-cols-1 gap-2">
                      <div className="flex justify-between text-[10px] font-medium border-b border-primary/5 pb-1">
                        <span className="text-muted-foreground">Latitude</span>
                        <span className="font-mono text-primary">{selectedAlert.latitude?.toFixed(5)}</span>
                      </div>
                      <div className="flex justify-between text-[10px] font-medium border-b border-primary/5 pb-1">
                        <span className="text-muted-foreground">Longitude</span>
                        <span className="font-mono text-primary">{selectedAlert.longitude?.toFixed(5)}</span>
                      </div>
                      <div className="flex justify-between text-[10px] font-medium">
                        <span className="text-muted-foreground">Data Source</span>
                        <span className="text-primary font-bold">ESA SENTINEL-2 (STAC)</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-4 border-t border-border/50">
                  {selectedAlert ? (
                    <button className={`flex-1 btn-premium py-3 rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest ${isObserver ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={isObserver}>
                      {isObserver ? 'View Only' : 'View Details'}
                    </button>
                  ) : isAdmin ? (
                    <>
                      <button onClick={() => handleEditArea(selectedArea)} className="flex-1 btn-premium py-3 rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest">Edit Sector</button>
                      <button onClick={() => handleDeleteArea(selectedArea.properties.id)} className="flex-1 bg-error/10 hover:bg-error/20 text-error py-3 rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest transition-colors font-display">Delete</button>
                    </>
                  ) : (
                    <button className="flex-1 btn-premium py-3 rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest">Area Analysis</button>
                  )}
                  <button className="w-10 h-10 lg:w-12 lg:h-12 glass rounded-2xl flex items-center justify-center text-primary transition-all hover:bg-white shadow-sm"><MdShare className="text-lg lg:text-xl" /></button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showAreaModal && (
        <div className="fixed inset-0 z-[10000] bg-background/80 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col border border-primary/20 shadow-2xl">
            <div className="p-6 border-b border-border/30 flex justify-between items-center bg-white/5">
              <h2 className="text-xl font-black font-display uppercase tracking-tight text-foreground">{editingArea ? 'Update Area' : 'New Protected Area'}</h2>
              <button onClick={() => setShowAreaModal(false)} className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <MdClose />
              </button>
            </div>
            <form onSubmit={handleSaveArea} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Area Name</label>
                  <input required value={areaFormData.name} onChange={e => setAreaFormData({ ...areaFormData, name: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Ecosystem</label>
                  <input value={areaFormData.ecosystem_types} onChange={e => setAreaFormData({ ...areaFormData, ecosystem_types: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" placeholder="forest,wetland" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</label>
                  <select value={areaFormData.status} onChange={e => setAreaFormData({ ...areaFormData, status: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm">
                    <option value="Stable">Stable</option>
                    <option value="Vulnerable">Vulnerable</option>
                    <option value="Endangered">Endangered</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Biodiversity</label>
                  <select value={areaFormData.biodiversity_level} onChange={e => setAreaFormData({ ...areaFormData, biodiversity_level: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm">
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Est. Year</label>
                  <input type="number" value={areaFormData.established_year} onChange={e => setAreaFormData({ ...areaFormData, established_year: parseInt(e.target.value) })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Area Size</label>
                  <input type="number" step="0.01" value={areaFormData.area_size} onChange={e => setAreaFormData({ ...areaFormData, area_size: parseFloat(e.target.value) })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Area Unit</label>
                  <input value={areaFormData.area_unit} onChange={e => setAreaFormData({ ...areaFormData, area_unit: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Description</label>
                <textarea value={areaFormData.description} onChange={e => setAreaFormData({ ...areaFormData, description: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" rows="2"></textarea>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">GeoJSON Boundaries (Coordinates)</label>
                <textarea required value={areaFormData.boundaries} onChange={e => setAreaFormData({ ...areaFormData, boundaries: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm font-mono" rows="5" placeholder='{"type": "Polygon", "coordinates": [...]}'></textarea>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowAreaModal(false)} className="px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-muted/50 hover:bg-muted text-foreground transition-colors">Cancel</button>
                <button type="submit" className="px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest btn-premium">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Map;