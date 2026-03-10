import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, useMap } from 'react-leaflet';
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
  MdPets,
  MdCheckCircle,
  MdAccessTime,
  MdShare
} from 'react-icons/md';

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
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  }),
  deforestation: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  }),
  pollution: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  }),
  poaching: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-violet.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  })
};

function LocateControl() {
  const map = useMap();
  const handleLocate = () => map.locate({ setView: true, maxZoom: 16 });
  return (
    <div className="leaflet-bottom leaflet-right mb-8 mr-8" style={{ zIndex: 999 }}>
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

const Map = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('layers');
  const [showSidebar, setShowSidebar] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [mapType, setMapType] = useState('streets');
  const mapRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filteredAlerts, setFilteredAlerts] = useState([]);
  const [ecosystemTypes, setEcosystemTypes] = useState([
    { id: 'forest', name: 'Forestry', active: true, icon: <MdOutlineForest className="text-emerald-600" /> },
    { id: 'wetland', name: 'Aquifer', active: true, icon: <MdWater className="text-blue-500" /> },
    { id: 'grassland', name: 'Savannah', active: true, icon: <MdTerrain className="text-amber-600" /> },
    { id: 'marine', name: 'Deep Sea', active: true, icon: <MdMapIcon className="text-cyan-600" /> }
  ]);

  const alertStatuses = [
    { id: 'all', label: 'All Status' },
    { id: 'active', label: 'Active' },
    { id: 'investigating', label: 'Processing' },
    { id: 'confirmed', label: 'Verified' },
    { id: 'resolved', label: 'Neutralized' }
  ];

  const mapCenter = [-1.6734, 29.2386];

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setTimeout(() => {
          const mockAlerts = [
            { id: 1, type: 'fire', severity: 'high', description: 'Thermal anomaly detected in eastern sector', timestamp: new Date().toISOString(), location: { lat: -1.6834, lng: 29.2486 }, ecosystemType: 'forest', region: 'Eastern Virunga', status: 'active', affectedArea: '12.5 ha', threatLevel: 9 },
            { id: 2, type: 'deforestation', severity: 'medium', description: 'Unauthorized canopy removal spotted', timestamp: new Date(Date.now() - 86400000).toISOString(), location: { lat: -1.6634, lng: 29.2286 }, ecosystemType: 'forest', region: 'Western Virunga', status: 'investigating', affectedArea: '3.8 ha', threatLevel: 6 },
            { id: 3, type: 'pollution', severity: 'medium', description: 'Liquid contaminant plume in river system', timestamp: new Date(Date.now() - 172800000).toISOString(), location: { lat: -1.6934, lng: 29.2586 }, ecosystemType: 'wetland', region: 'Southern Virunga', status: 'confirmed', affectedArea: '2.3 km', threatLevel: 7 },
            { id: 4, type: 'poaching', severity: 'high', description: 'Acoustic signature of fauna breach detected', timestamp: new Date(Date.now() - 259200000).toISOString(), location: { lat: -1.6534, lng: 29.2186 }, ecosystemType: 'grassland', region: 'Northern Virunga', status: 'resolved', affectedArea: 'Sector-B', threatLevel: 8 },
            { id: 5, type: 'fire', severity: 'low', description: 'Controlled atmospheric burn', timestamp: new Date(Date.now() - 345600000).toISOString(), location: { lat: -1.7034, lng: 29.2786 }, ecosystemType: 'grassland', region: 'Central Virunga', status: 'monitoring', affectedArea: '1.2 ha', threatLevel: 3 },
            { id: 6, type: 'pollution', severity: 'high', description: 'Industrial effluent discharge confirmed', timestamp: new Date(Date.now() - 432000000).toISOString(), location: { lat: -1.6434, lng: 29.2086 }, ecosystemType: 'marine', region: 'Lake Kivu Shore', status: 'active', affectedArea: '5.7 ha', threatLevel: 9 }
          ];
          setAlerts(mockAlerts);
          setFilteredAlerts(mockAlerts);
          setLoading(false);
        }, 800);
      } catch (err) {
        setError('Failed to load environmental alerts');
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const activeEcos = ecosystemTypes.filter(eco => eco.active).map(eco => eco.id);
    const filtered = alerts.filter(alert =>
      (alert.region.toLowerCase().includes(term) || alert.description.toLowerCase().includes(term)) &&
      (filterType === 'all' || alert.type === filterType) &&
      (filterStatus === 'all' || alert.status === filterStatus) &&
      (activeEcos.includes(alert.ecosystemType))
    );
    setFilteredAlerts(filtered);
  }, [alerts, searchTerm, filterType, filterStatus, ecosystemTypes]);

  const protectedArea = {
    type: "Feature",
    properties: { name: "Virunga National Park" },
    geometry: { type: "Polygon", coordinates: [[[29.1386, -1.5734], [29.3386, -1.5734], [29.3386, -1.7734], [29.1386, -1.7734], [29.1386, -1.5734]]] }
  };

  const protectedAreaStyle = { fillColor: '#10b981', weight: 2, opacity: 1, color: '#059669', fillOpacity: 0.15 };

  const getAlertIcon = (type) => alertIcons[type] || alertIcons.fire;
  const getAlertTypeIcon = (type) => {
    switch (type) {
      case 'fire': return <MdLocalFireDepartment className="text-error" />;
      case 'deforestation': return <MdOutlineForest className="text-warning" />;
      case 'pollution': return <MdWater className="text-info" />;
      case 'poaching': return <MdPets className="text-secondary" />;
      default: return <MdWarning className="text-primary" />;
    }
  };

  const getAlertTypeColor = (type) => {
    switch (type) {
      case 'fire': return 'bg-error';
      case 'deforestation': return 'bg-warning';
      case 'pollution': return 'bg-info';
      case 'poaching': return 'bg-secondary';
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
      case 'active': return <span className={`${base} bg-error/10 text-error border-error/10`}>Active Vector</span>;
      case 'investigating': return <span className={`${base} bg-warning/10 text-warning border-warning/10`}>Processing</span>;
      case 'confirmed': return <span className={`${base} bg-info/10 text-info border-info/10`}>Verified Intel</span>;
      case 'resolved': return <span className={`${base} bg-success/10 text-success border-success/10`}>Neutralized</span>;
      case 'monitoring': return <span className={`${base} bg-muted text-muted-foreground border-border/50`}>Surveillance</span>;
      default: return <span className={`${base} bg-muted text-muted-foreground`}>{status}</span>;
    }
  };

  const toggleEcosystemType = (id) => {
    setEcosystemTypes(prev => prev.map(eco => eco.id === id ? { ...eco, active: !eco.active } : eco));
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
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary-light">Initializing Neural Geospatial Uplink</p>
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
          <MdOutlineRefresh className="text-xl" /> <span className="ml-2 uppercase tracking-widest text-xs font-black">Reload Uplink</span>
        </button>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-2rem)] flex overflow-hidden rounded-[2.5rem] glass-card border-white/20 relative animate-visible">
      {/* Sidebar */}
      <div className={`glass border-r border-white/20 overflow-hidden transition-all duration-500 flex flex-col z-[20] shadow-2xl ${showSidebar ? 'w-96' : 'w-0'}`}>
        {showSidebar && (
          <div className="flex flex-col h-full">
            <div className="p-8 bg-white/5 border-b border-white/10 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight">Ecosystem <span className="text-primary">Explorer</span></h2>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-1 text-primary/60">Satellite Geospatial Uplink</p>
              </div>
              <button className="w-10 h-10 rounded-2xl glass flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90" onClick={() => setShowSidebar(false)}><MdChevronLeft className="text-2xl" /></button>
            </div>

            <div className="p-6 border-b border-white/10 bg-white/5">
              <div className="relative group">
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Scan sectors..." className="w-full bg-muted/50 border border-border/50 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium text-sm" />
                <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-muted-foreground group-focus-within:text-primary" />
              </div>
            </div>

            <div className="flex p-2 gap-2 bg-muted/30 mx-6 mt-6 rounded-2xl border border-border/50">
              <button className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'layers' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`} onClick={() => setActiveTab('layers')}><MdLayers className="text-lg" /> Layers</button>
              <button className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'alerts' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`} onClick={() => setActiveTab('alerts')}><MdWarning className="text-lg" /> Alerts <span className="bg-primary/10 px-2 py-0.5 rounded-full text-[10px]">{filteredAlerts.length}</span></button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
              {activeTab === 'layers' ? (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 ml-1">Imaging Mode</h3>
                    <div className="grid grid-cols-3 gap-3">
                      {[{ id: 'streets', label: 'Vector', icon: <MdMapIcon /> }, { id: 'satellite', label: 'Spectral', icon: <MdSatelliteAlt /> }, { id: 'terrain', label: 'Topo', icon: <MdTerrain /> }].map(type => (
                        <button key={type.id} className={`p-4 rounded-3xl text-center transition-all flex flex-col items-center gap-2 group border ${mapType === type.id ? 'bg-primary/5 border-primary/20 text-primary shadow-sm' : 'bg-muted/30 border-transparent hover:bg-muted/50 text-muted-foreground'}`} onClick={() => setMapType(type.id)}>
                          <span className="text-2xl transition-transform group-hover:scale-110">{type.icon}</span>
                          <span className="text-[9px] font-black uppercase tracking-widest">{type.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 ml-1">Biomes</h3>
                    <div className="space-y-3">
                      {ecosystemTypes.map(eco => (
                        <button key={eco.id} className={`w-full flex items-center p-3 rounded-2xl transition-all border ${eco.active ? 'bg-primary/5 border-primary/20 shadow-sm' : 'bg-muted/30 border-transparent text-muted-foreground opacity-60'}`} onClick={() => toggleEcosystemType(eco.id)}>
                          <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mr-4 ${eco.active ? 'bg-white shadow-sm' : 'bg-muted/50'}`}>{eco.icon}</span>
                          <span className="font-bold text-sm flex-1 text-left">{eco.name}</span>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${eco.active ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>{eco.active && <MdCheckCircle className="text-white text-[10px]" />}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-6 bg-nature-gradient rounded-[2rem] border border-primary/10 relative overflow-hidden group">
                    <div className="relative z-10">
                      <h3 className="text-sm font-black text-foreground uppercase tracking-tight mb-2">Protected sector</h3>
                      <div className="flex items-center gap-3 mb-4"><div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div><span className="text-xs font-bold">Virunga National Park</span></div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1"><span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Status</span><p className="text-xs font-bold text-primary">Active Protection</p></div>
                        <div className="space-y-1 text-right"><span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Area</span><p className="text-xs font-bold">7,800 km²</p></div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="bg-muted/30 p-4 rounded-[1.5rem] border border-border/50">
                    <h3 className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3 ml-1">Status Protocol</h3>
                    <div className="flex flex-wrap gap-2">
                      {alertStatuses.map(status => (
                        <button
                          key={status.id}
                          onClick={() => setFilterStatus(status.id)}
                          className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border ${filterStatus === status.id
                            ? 'bg-primary border-primary text-white shadow-md'
                            : 'bg-white border-border/50 text-muted-foreground hover:bg-muted'
                            }`}
                        >
                          {status.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4 pt-2">
                    {filteredAlerts.length === 0 ? (
                      <div className="p-12 text-center bg-muted/20 rounded-3xl border border-dashed border-border/50">
                        <MdInfoOutline className="text-4xl text-muted-foreground/30 mx-auto mb-4" />
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Zero vectors found</h3>
                        <button onClick={() => { setSearchTerm(''); setFilterStatus('all'); }} className="mt-4 text-[10px] font-black text-primary uppercase underline">Clear all parameters</button>
                      </div>
                    ) : filteredAlerts.map(alert => (
                      <div key={alert.id} className={`p-5 glass-card !shadow-sm group cursor-pointer border-transparent hover:border-primary/30 ${selectedAlert?.id === alert.id ? 'ring-2 ring-primary ring-inset !bg-primary/[0.03]' : ''}`} onClick={() => { setSelectedAlert(alert); mapRef.current?.flyTo([alert.location.lat, alert.location.lng], 14); }}>
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-2xl ${getAlertTypeColor(alert.type)} bg-opacity-10 flex items-center justify-center text-xl flex-shrink-0 transition-transform group-hover:scale-110 shadow-sm`}>{getAlertTypeIcon(alert.type)}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-2"><h4 className="text-xs font-black uppercase tracking-tight text-foreground truncate">{alert.region}</h4><div className={`w-2 h-2 rounded-full ${getSeverityColor(alert.severity)}`}></div></div>
                            <p className="text-[11px] text-muted-foreground font-medium line-clamp-2 mb-3">"{alert.description}"</p>
                            <div className="flex items-center justify-between"><div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60"><MdAccessTime /> {new Date(alert.timestamp).toLocaleDateString()}</div>{getStatusBadge(alert.status)}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col relative bg-muted/10 overflow-hidden">
        <div className="absolute top-6 left-6 right-6 z-[9999] flex justify-between items-center pointer-events-none">
          <div className="flex items-center gap-3 pointer-events-auto">
            {!showSidebar && (
              <button
                className="group flex items-center bg-primary rounded-2xl shadow-[0_20px_50px_rgba(82,133,64,0.3)] hover:scale-105 active:scale-95 transition-all duration-500 overflow-hidden pr-6"
                onClick={() => setShowSidebar(true)}
              >
                <div className="w-14 h-14 bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <MdChevronRight className="text-3xl text-white" />
                </div>
                <div className="pl-4 text-left">
                  <p className="text-[8px] font-black text-white/50 uppercase tracking-[0.3em] leading-none mb-1">Unlock Data</p>
                  <p className="text-[11px] font-black text-white uppercase tracking-widest leading-none">Open Explorer</p>
                </div>
              </button>
            )}
            <div className="glass px-6 py-4 rounded-2xl flex items-center gap-4 shadow-2xl border-white/50 backdrop-blur-xl">
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-success shadow-sm"></span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground leading-none mb-1">Sector 7 Uplink</span>
                <span className="text-[9px] font-bold text-primary/60 uppercase leading-none">Live Telemetry Feed</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 pointer-events-auto">
            <div className="flex glass p-1.5 rounded-2xl border-white/50 shadow-xl">
              <button className="w-10 h-10 rounded-xl hover:bg-white/50 flex items-center justify-center text-muted-foreground hover:text-primary"><MdDownload className="text-xl" /></button>
              <button className="w-10 h-10 rounded-xl hover:bg-white/50 flex items-center justify-center text-muted-foreground hover:text-primary"><MdOutlineShare className="text-xl" /></button>
              <button className="w-10 h-10 rounded-xl hover:bg-white/50 flex items-center justify-center text-muted-foreground hover:text-primary"><MdOutlineSettings className="text-xl" /></button>
            </div>
          </div>
        </div>

        <div className="flex-1 relative">
          <MapContainer center={mapCenter} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={false} ref={mapRef}>
            {mapType === 'streets' && <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />}
            {mapType === 'satellite' && <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" attribution='Esri' />}
            {mapType === 'terrain' && <TileLayer url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png" attribution='OpenTopoMap' />}
            <GeoJSON data={protectedArea} style={protectedAreaStyle} />
            {filteredAlerts.map((alert) => (
              <Marker key={alert.id} position={[alert.location.lat, alert.location.lng]} icon={getAlertIcon(alert.type)} eventHandlers={{ click: () => setSelectedAlert(alert) }}>
                <Popup className="premium-popup"><div className="p-1"><div className="font-black font-display uppercase text-[10px] text-primary mb-1">{alert.type} breach</div><div className="text-xs font-bold text-foreground mb-1">{alert.region}</div><div className="text-[10px] text-muted-foreground leading-relaxed italic border-t border-border/30 pt-1 mt-1">"{alert.description}"</div></div></Popup>
              </Marker>
            ))}
            <LocateControl />
            <div className="leaflet-top leaflet-right" style={{ zIndex: 999, marginTop: '100px', marginRight: '24px' }}>
              <div className="leaflet-control leaflet-bar shadow-none border-none bg-transparent">
                <div className="glass p-1.5 rounded-2xl flex flex-col gap-2 shadow-2xl border-white/50">
                  <button className="w-10 h-10 rounded-xl hover:bg-white flex items-center justify-center text-foreground transition-all" onClick={() => mapRef.current?.zoomIn()}><MdAdd className="text-xl" /></button>
                  <div className="h-[1px] bg-border/50 mx-2"></div>
                  <button className="w-10 h-10 rounded-xl hover:bg-white flex items-center justify-center text-foreground transition-all" onClick={() => mapRef.current?.zoomOut()}><MdRemove className="text-xl" /></button>
                </div>
              </div>
            </div>
          </MapContainer>

          {selectedAlert && (
            <div className="absolute top-24 right-6 w-96 glass-card shadow-[0_30px_100px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col z-[9999] border-white/40 animate-visible backdrop-blur-3xl">
              <div className="relative h-44 overflow-hidden group">
                <div className={`${getAlertTypeColor(selectedAlert.type)} absolute inset-0 opacity-80 mix-blend-multiply transition-opacity z-0`}></div>
                <img src={`https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=400&q=60`} alt={selectedAlert.type} className="w-full h-full object-cover z-[-1]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
                <div className="absolute inset-0 p-8 flex flex-col justify-end z-20">
                  <div className="flex justify-between items-start mb-2"><div className={`p-2.5 rounded-2xl bg-white shadow-xl text-2xl group-hover:scale-110 transition-transform ${getAlertTypeColor(selectedAlert.type).replace('bg-', 'text-')}`}>{getAlertTypeIcon(selectedAlert.type)}</div><button className="w-10 h-10 rounded-2xl glass flex items-center justify-center text-white hover:bg-white hover:text-primary transition-all shadow-xl" onClick={() => setSelectedAlert(null)}><MdClose className="text-xl" /></button></div>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/70 mb-1">{selectedAlert.type} vector detected</p>
                  <h3 className="text-2xl font-black font-display text-white m-0 uppercase tracking-tight">{selectedAlert.region}</h3>
                </div>
              </div>
              <div className="p-8 space-y-6 max-h-[50vh] overflow-y-auto custom-scrollbar">
                <div className="flex items-center justify-between">{getStatusBadge(selectedAlert.status)}<div className="flex items-center gap-2"><span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Impact</span><div className="flex gap-0.5">{[1, 2, 3, 4, 5].map(i => <div key={i} className={`w-1.5 h-3 rounded-full ${i <= (selectedAlert.threatLevel / 2) ? getSeverityColor(selectedAlert.severity) : 'bg-muted'}`}></div>)}</div></div></div>
                <div className="bg-muted/30 p-5 rounded-3xl border border-border/50"><p className="text-sm font-medium leading-relaxed m-0 italic text-foreground text-center">"{selectedAlert.description}"</p></div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1"><span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground block">Verification</span><div className="flex items-center gap-2 text-xs font-bold leading-none"><MdAccessTime className="text-primary text-sm" /> {new Date(selectedAlert.timestamp).toLocaleTimeString()}</div></div>
                  <div className="space-y-1"><span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground block">Affected Area</span><div className="flex items-center gap-2 text-xs font-bold leading-none"><MdZoomOutMap className="text-primary text-sm" /> {selectedAlert.affectedArea}</div></div>
                  <div className="space-y-1"><span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground block">Ecosystem</span><div className="flex items-center gap-2 text-xs font-bold leading-none capitalize"><MdOutlineForest className="text-primary text-sm" /> {selectedAlert.ecosystemType}</div></div>
                  <div className="space-y-1"><span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground block">Telemetry</span><div className="flex items-center gap-2 text-xs font-bold leading-none"><MdOutlineAnalytics className="text-primary text-sm" /> Signal Active</div></div>
                </div>
                <div className="flex gap-3 pt-4 border-t border-border/50">
                  <button className="flex-1 btn-premium py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest">Full Telemetry</button>
                  <button className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-primary transition-all hover:bg-white shadow-sm"><MdShare className="text-xl" /></button>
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