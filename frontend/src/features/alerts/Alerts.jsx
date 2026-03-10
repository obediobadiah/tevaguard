import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdWarning,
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
  MdEdit,
  MdDelete,
  MdRefresh,
  MdAdd,
  MdVisibility
} from 'react-icons/md';

const Alerts = () => {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setTimeout(() => {
          const mockAlerts = [
            {
              id: 1,
              type: 'fire',
              severity: 'high',
              description: 'Active forest fire detected via satellite',
              timestamp: new Date().toISOString(),
              location: { name: 'Northern Virunga Forest', lat: -1.6834, lng: 29.2486 },
              status: 'active',
              source: 'NASA FIRMS'
            },
            {
              id: 2,
              type: 'deforestation',
              severity: 'medium',
              description: 'Deforestation activity detected over 5 hectares',
              timestamp: new Date(Date.now() - 86400000).toISOString(),
              location: { name: 'Western Forest Border', lat: -1.6634, lng: 29.2286 },
              status: 'active',
              source: 'Global Forest Watch'
            },
            {
              id: 3,
              type: 'pollution',
              severity: 'medium',
              description: 'Water pollution detected in river system',
              timestamp: new Date(Date.now() - 172800000).toISOString(),
              location: { name: 'Eastern River Basin', lat: -1.6934, lng: 29.2586 },
              status: 'investigating',
              source: 'Community Report'
            },
            {
              id: 4,
              type: 'poaching',
              severity: 'high',
              description: 'Suspected poaching activity in protected area',
              timestamp: new Date(Date.now() - 259200000).toISOString(),
              location: { name: 'Southern Wildlife Corridor', lat: -1.6534, lng: 29.2186 },
              status: 'verified',
              source: 'Park Rangers'
            },
            {
              id: 5,
              type: 'fire',
              severity: 'low',
              description: 'Small controlled burn for agricultural purposes',
              timestamp: new Date(Date.now() - 345600000).toISOString(),
              location: { name: 'Buffer Zone Southeast', lat: -1.7034, lng: 29.2686 },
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

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = searchTerm === '' ||
      alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.location.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === 'all' || alert.type === filterType || alert.severity === filterType;
    const matchesStatus = filterStatus === 'all' || alert.status === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  const getAlertTypeIcon = (type, size = 'normal') => {
    const className = size === 'large' ? 'text-4xl' : '';
    switch (type) {
      case 'fire': return <MdLocalFireDepartment className={`text-error ${className}`} />;
      case 'deforestation': return <MdOutlineForest className={`text-warning ${className}`} />;
      case 'pollution': return <MdWater className={`text-info ${className}`} />;
      case 'poaching': return <MdPets className={`text-secondary ${className}`} />;
      default: return <MdWarning className={`text-warning ${className}`} />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="px-3 py-1 bg-error/10 text-error text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-error/10"><MdNotificationsActive /> Active</span>;
      case 'investigating':
        return <span className="px-3 py-1 bg-warning/10 text-warning text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-warning/10"><MdInfo /> Investigating</span>;
      case 'verified':
        return <span className="px-3 py-1 bg-info/10 text-info text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-info/10"><MdCheckCircle /> Verified</span>;
      case 'resolved':
        return <span className="px-3 py-1 bg-success/10 text-success text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-success/10"><MdCheckCircle /> Resolved</span>;
      default:
        return <span className="px-3 py-1 bg-muted text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-full">Unknown</span>;
    }
  };

  const getSeverityClass = (severity) => {
    switch (severity) {
      case 'high': return 'border border-error';
      case 'medium': return 'border border-warning';
      case 'low': return 'border border-info';
      default: return '';
    }
  };

  const handleEditAlert = (id) => {
    navigate(`/alerts/edit/${id}`);
  };

  const handleDeleteAlert = (id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const handleStatusChange = (id, newStatus) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[70vh] relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-primary/5 rounded-full blur-[100px] animate-pulse"></div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-24 h-24 relative mb-10">
            <div className="absolute inset-0 border-[3px] border-primary/20 rounded-full animate-ping"></div>
            <div className="absolute inset-0 border-t-[3px] border-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-3 border-r-[3px] border-secondary border-t-transparent border-b-transparent border-l-transparent rounded-full animate-reverse-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <MdNotificationsActive className="text-3xl text-primary animate-pulse-soft" />
            </div>
          </div>
          <div className="text-center group">
            <h3 className="text-xl font-black font-display text-foreground m-0 uppercase tracking-tight">Syncing Threat Matrix</h3>
            <div className="flex items-center justify-center gap-2 mt-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0s' }}></span>
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground mt-6 pl-1 opacity-50">Sector 7.4 Uplink Active</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-96 space-y-4 animate-visible text-error">
        <MdWarning className="text-5xl" />
        <span className="text-xs font-black uppercase tracking-widest">{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 animate-visible">
        <div>
          <h1 className="text-3xl font-black font-display text-foreground tracking-tight mb-2 uppercase">
            Threat <span className="text-primary">Intelligence</span>
          </h1>
          <p className="text-muted-foreground font-medium">Real-time environmental risk assessment matrix</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="bg-white p-3 rounded-2xl text-muted-foreground hover:text-primary transition-all flex items-center justify-center shadow-xl border border-border/10 transition-all active:scale-95"
          >
            {viewMode === 'grid' ? <MdFilterAlt className="text-xl" /> : <MdFilterAlt className="text-xl rotate-90" />}
          </button>
          <button
            onClick={() => navigate('/alerts/new')}
            className="btn-premium py-2.5 px-6 rounded-2xl flex items-center gap-2 group shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30"
          >
            <MdAdd className="text-xl group-hover:rotate-90 transition-transform" />
            <span className="uppercase tracking-widest text-xs font-black">Declare Threat</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-visible" style={{ animationDelay: '0.1s' }}>
        {[
          { type: 'fire', label: 'Thermal', icon: <MdLocalFireDepartment />, color: 'var(--error)' },
          { type: 'deforestation', label: 'Vegetation', icon: <MdOutlineForest />, color: 'var(--warning)' },
          { type: 'pollution', label: 'Contaminant', icon: <MdWater />, color: 'var(--info)' },
          { type: 'poaching', label: 'Fauna Breach', icon: <MdPets />, color: 'var(--secondary)' }
        ].map((stat, idx) => (
          <div key={idx} className="bg-white shadow-xl shadow-black/[0.02] p-6 rounded-[2rem] flex items-center gap-4 group border border-border/10 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors"></div>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm transition-all duration-300 relative z-10" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
              {stat.icon}
            </div>
            <div className="relative z-10">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1 group-hover:text-primary transition-colors">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black font-display text-foreground">{alerts.filter(a => a.type === stat.type && a.status !== 'resolved').length}</span>
                <span className="text-[10px] font-bold text-muted-foreground/50">Active: {alerts.filter(a => a.type === stat.type && a.status === 'active').length}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="bg-white shadow-xl shadow-black/[0.03] p-8 rounded-[2rem] border border-border/10 animate-visible" style={{ animationDelay: '0.2s' }}>
        <div className="flex flex-col lg:flex-row md:items-center gap-6">
          <div className="relative flex-1 group">
            <input
              type="text"
              placeholder="Search threat identifiers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-border/50 rounded-2xl py-3 px-12 focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all shadow-sm"
            />
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-xl group-focus-within:text-primary transition-colors" />
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center gap-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest mr-2 ml-1">
              <MdFilterAlt className="text-lg text-primary/60" />
              Scan Parameters:
            </div>

            <div className="flex gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-slate-50 border border-border/50 rounded-2xl py-3 px-5 focus:outline-none focus:ring-4 focus:ring-primary/10 text-[10px] font-black uppercase tracking-widest appearance-none cursor-pointer hover:bg-white transition-all shadow-sm min-w-[140px]"
              >
                <option value="all">Global Vectors</option>
                <option value="fire">Thermal Signals</option>
                <option value="deforestation">Vegetation Loss</option>
                <option value="pollution">Liquid Contamination</option>
                <option value="poaching">Fauna Breach</option>
                <option value="high">Critical Risk</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-50 border border-border/50 rounded-2xl py-3 px-5 focus:outline-none focus:ring-4 focus:ring-primary/10 text-[10px] font-black uppercase tracking-widest appearance-none cursor-pointer hover:bg-white transition-all shadow-sm min-w-[140px]"
              >
                <option value="all">Any Status</option>
                <option value="active">Active State</option>
                <option value="investigating">Processing</option>
                <option value="verified">Verified Intel</option>
                <option value="resolved">Neutralized</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {filteredAlerts.length === 0 ? (
        <div className="bg-white shadow-xl p-20 text-center rounded-[3rem] animate-visible border border-border/10" style={{ animationDelay: '0.3s' }}>
          <div className="w-24 h-24 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-8 text-muted-foreground/30 border border-dashed border-border/50">
            <MdInfo className="text-5xl" />
          </div>
          <h3 className="text-2xl font-black font-display text-foreground mb-4 uppercase tracking-tight">No Threats Detected</h3>
          <p className="text-muted-foreground mb-12 font-medium italic text-lg">Scanning global sectors... no matches found for current parameters.</p>
          <button
            onClick={() => { setSearchTerm(''); setFilterType('all'); setFilterStatus('all'); }}
            className="btn-outline !bg-muted/20 !border-none py-4 px-10 uppercase tracking-widest text-[11px] font-black rounded-2xl hover:!bg-muted transition-all"
          >
            Reset Intelligence Matrix
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-visible" style={{ animationDelay: '0.3s' }}>
          {filteredAlerts.map(alert => (
            <div
              className={`bg-white shadow-[0_20px_50px_rgba(0,0,0,0.03)] rounded-[2.5rem] overflow-hidden group hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 flex flex-col relative border`}
            >

              <div className="p-10 border-b border-border/5 bg-slate-50/50">
                <div className="flex justify-between items-center pb-12">
                  <div className="rounded-2xl bg-white text-3xl transition-all duration-500">
                    {getAlertTypeIcon(alert.type, 'large')}
                  </div>

                  <div className="">
                    {getStatusBadge(alert.status)}
                  </div>
                </div>

                <h3 className="text-xl font-black font-display text-foreground mb-2 uppercase tracking-tight group-hover:text-primary transition-colors">
                  {alert.type} Breach
                </h3>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MdLocationOn className="text-primary text-xl" />
                  <span className="text-[11px] font-black uppercase tracking-widest">{alert.location.name}</span>
                </div>
              </div>

              <div className="p-10 flex-1 flex flex-col">
                <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-8 flex-1 italic line-clamp-3">
                  "{alert.description}"
                </p>

                <div className="space-y-4 pt-8 border-t border-border/10">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MdAccessTime className="text-xl text-primary/60" />
                    <span className="text-[10px] font-black uppercase tracking-widest">{new Date(alert.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MdInfo className="text-xl text-primary/60" />
                    <span className="text-[10px] font-black uppercase tracking-widest leading-none">Sensor: {alert.source}</span>
                  </div>
                </div>

                <div className="mt-10 pt-8 border-t border-border/10 flex justify-between items-center">
                  <div className={`text-[10px] font-black uppercase tracking-[0.3em] ${alert.severity === 'high' ? 'text-error' :
                    alert.severity === 'medium' ? 'text-warning' : 'text-info'
                    }`}>
                    {alert.severity} Risk Status
                  </div>

                  <div className="flex gap-2">
                    <button
                      key={alert.id}
                      onClick={() => navigate(`/alerts/${alert.id}`)}
                      className="w-12 h-12 rounded-2xl bg-white border border-border/10 flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-all shadow-sm active:scale-90"
                      title="View Intel"
                    >
                      <MdVisibility className="text-2xl" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleEditAlert(alert.id); }}
                      className="w-12 h-12 rounded-2xl bg-white border border-border/10 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-sm active:scale-90"
                      title="Calibrate Intel"
                    >
                      <MdEdit className="text-2xl" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteAlert(alert.id); }}
                      className="w-12 h-12 rounded-2xl bg-white border border-border/10 flex items-center justify-center text-error hover:bg-error hover:text-white transition-all shadow-sm active:scale-90"
                      title="Decommission Vector"
                    >
                      <MdDelete className="text-2xl" />
                    </button>
                  </div>
                </div>

                <div className="mt-8 pt-2 grid grid-cols-1 gap-4">
                  {alert.status === 'active' && (
                    <div className="flex gap-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleStatusChange(alert.id, 'investigating'); }}
                        className="flex-1 bg-warning/5 text-warning text-[9px] font-black uppercase tracking-[0.2em] py-4 rounded-2xl flex items-center justify-center hover:bg-warning/10 transition-all border border-warning/10"
                      >
                        Investigate
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleStatusChange(alert.id, 'resolved'); }}
                        className="flex-1 bg-success/5 text-success text-[9px] font-black uppercase tracking-[0.2em] py-4 rounded-2xl flex items-center justify-center hover:bg-success/10 transition-all border border-success/10"
                      >
                        Neutralize
                      </button>
                    </div>
                  )}
                  {alert.status === 'investigating' && (
                    <div className="flex gap-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleStatusChange(alert.id, 'verified'); }}
                        className="flex-1 bg-info/5 text-info text-[9px] font-black uppercase tracking-[0.2em] py-4 rounded-2xl flex items-center justify-center hover:bg-info/10 transition-all border border-info/10"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleStatusChange(alert.id, 'resolved'); }}
                        className="flex-1 bg-success/5 text-success text-[9px] font-black uppercase tracking-[0.2em] py-4 rounded-2xl flex items-center justify-center hover:bg-success/10 transition-all border border-success/10"
                      >
                        Neutralize
                      </button>
                    </div>
                  )}
                  {alert.status === 'verified' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleStatusChange(alert.id, 'resolved'); }}
                      className="w-full bg-success text-white text-[10px] font-black uppercase tracking-[0.3em] py-4 rounded-2xl flex items-center justify-center hover:opacity-90 shadow-xl shadow-success/10 transition-all"
                    >
                      Execute Resolution Protocol
                    </button>
                  )}
                  {alert.status === 'resolved' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleStatusChange(alert.id, 'active'); }}
                      className="w-full bg-slate-100 text-muted-foreground text-[10px] font-black uppercase tracking-[0.3em] py-4 rounded-2xl flex items-center justify-center hover:bg-slate-200 transition-all"
                    >
                      <MdRefresh className="mr-2 text-xl" /> Recalibrate Sensor
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white shadow-2xl rounded-[3rem] overflow-hidden animate-visible border border-border/10" style={{ animationDelay: '0.3s' }}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-border/10">
                  <th className="px-10 py-8 text-left text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Detected Vector</th>
                  <th className="px-10 py-8 text-left text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Impact Logic</th>
                  <th className="px-10 py-8 text-left text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Geospatial</th>
                  <th className="px-10 py-8 text-left text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Intelligence State</th>
                  <th className="px-10 py-8 text-right text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Command</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/10">
                {filteredAlerts.map(alert => (
                  <tr
                    key={alert.id}
                    onClick={() => navigate(`/alerts/${alert.id}`)}
                    className="group hover:bg-primary/[0.01] transition-colors cursor-pointer"
                  >
                    <td className="px-10 py-8 whitespace-nowrap">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-white shadow-md flex items-center justify-center text-2xl group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all">
                          {getAlertTypeIcon(alert.type)}
                        </div>
                        <div>
                          <div className="text-sm font-black font-display text-foreground m-0 uppercase group-hover:text-primary transition-colors">{alert.type} breach</div>
                          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">{alert.source} Uplink</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-8 whitespace-nowrap">
                      <span className={`text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2 ${alert.severity === 'high' ? 'text-error' :
                        alert.severity === 'medium' ? 'text-warning' : 'text-info'
                        }`}>
                        <div className={`w-2 h-2 rounded-full ${alert.severity === 'high' ? 'bg-error' : alert.severity === 'medium' ? 'bg-warning' : 'bg-info'}`}></div>
                        {alert.severity} Risk
                      </span>
                    </td>
                    <td className="px-10 py-8 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MdLocationOn className="text-primary text-lg" />
                        <span className="text-[10px] font-black uppercase tracking-widest">{alert.location.name}</span>
                      </div>
                    </td>
                    <td className="px-10 py-8 whitespace-nowrap">
                      {getStatusBadge(alert.status)}
                    </td>
                    <td className="px-10 py-8 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button onClick={(e) => { e.stopPropagation(); handleEditAlert(alert.id); }} className="w-10 h-10 rounded-xl bg-white border border-border/10 flex items-center justify-center text-primary shadow-sm hover:bg-primary hover:text-white transition-all"><MdEdit /></button>
                        <button onClick={(e) => { e.stopPropagation(); handleDeleteAlert(alert.id); }} className="w-10 h-10 rounded-xl bg-white border border-border/10 flex items-center justify-center text-error shadow-sm hover:bg-error hover:text-white transition-all"><MdDelete /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer Insight */}
      <div className="bg-white shadow-2xl p-12 rounded-[3.5rem] border border-border/10 relative overflow-hidden animate-visible" style={{ animationDelay: '0.4s' }}>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary/[0.03] to-transparent"></div>
        <div className="relative z-10 flex flex-col md:flex-row gap-10 items-center">
          <div className="w-24 h-24 rounded-[2rem] bg-primary/5 flex items-center justify-center text-primary text-5xl flex-shrink-0 animate-pulse-soft">
            <MdNotificationsActive />
          </div>
          <div className="text-center md:text-left flex-1">
            <h4 className="text-3xl font-black font-display text-foreground mb-3 uppercase tracking-tight">Planetary Synchronicity</h4>
            <p className="text-muted-foreground font-medium leading-relaxed m-0 max-w-2xl text-lg italic">
              "Sentinel-core cross-references 12.4M ecosystem identifiers per cycle. All threat declarations undergo triple-vector verification before global escalation."
            </p>
          </div>
          <button className="btn-premium py-4 px-12 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] shadow-xl shadow-primary/20 whitespace-nowrap">
            System Terminal
          </button>
        </div>
      </div>
    </div>
  );
};

export default Alerts;