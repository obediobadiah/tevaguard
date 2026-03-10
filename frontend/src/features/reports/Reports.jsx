import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  MdInfo,
  MdNotificationsActive,
  MdOutlineAnalytics,
  MdChevronRight
} from 'react-icons/md';

const Reports = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setTimeout(() => {
          const mockReports = [
            {
              id: 1,
              type: 'fire',
              description: 'Wildfire spotted in the northern section of the reserve. Approximately 2 hectares affected. Tactical suppression required.',
              location: { name: 'Northern Virunga Reserve', lat: -1.6834, lng: 29.2486 },
              status: 'verified',
              severity: 'high',
              timestamp: new Date(Date.now() - 1800000).toISOString(),
              reporter: 'Park Ranger Delta'
            },
            {
              id: 2,
              type: 'deforestation',
              description: 'Illegal logging operation with heavy machinery detected. Multiple mahogany trees targeted in Sector 4.',
              location: { name: 'Western Forest Edge', lat: -1.6634, lng: 29.2286 },
              status: 'under_investigation',
              severity: 'medium',
              timestamp: new Date(Date.now() - 86400000).toISOString(),
              reporter: 'Field Scout 7'
            },
            {
              id: 3,
              type: 'pollution',
              severity: 'high',
              description: 'Chemical plume detected in the primary river system. High toxicity levels measured at upstream intake.',
              location: { name: 'Eastern River Basin', lat: -1.6934, lng: 29.2586 },
              status: 'pending',
              timestamp: new Date(Date.now() - 172800000).toISOString(),
              reporter: 'Bio-Sentinel Node'
            },
            {
              id: 4,
              type: 'poaching',
              severity: 'medium',
              description: 'Evidence of traps found in core wildlife corridor. Pattern indicates synchronized poaching effort.',
              location: { name: 'Southern Wildlife Path', lat: -1.6534, lng: 29.2186 },
              status: 'verified',
              timestamp: new Date(Date.now() - 259200000).toISOString(),
              reporter: 'Alpha Vanguard'
            },
            {
              id: 5,
              type: 'fire',
              severity: 'low',
              description: 'Unattended small-scale burn. Area secured and suppression initiated by local community.',
              location: { name: 'Central Visitor Area', lat: -1.6734, lng: 29.2386 },
              status: 'resolved',
              timestamp: new Date(Date.now() - 345600000).toISOString(),
              reporter: 'Sector Liaison'
            },
          ];

          setReports(mockReports);
          setLoading(false);
        }, 800);
      } catch (err) {
        console.error('Error fetching reports:', err);
        setError('Failed to load field intelligence archive');
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const filteredReports = reports.filter(report => {
    const matchesSearch = searchTerm === '' ||
      report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.location.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filter === 'all' || report.type === filter || report.status === filter;

    return matchesSearch && matchesFilter;
  });

  const getReportTypeIcon = (type, size = 'normal') => {
    const className = size === 'large' ? 'text-3xl' : 'text-xl';
    switch (type) {
      case 'fire': return <MdLocalFireDepartment className={`text-error ${className}`} />;
      case 'deforestation': return <MdOutlineForest className={`text-warning ${className}`} />;
      case 'pollution': return <MdWater className={`text-info ${className}`} />;
      case 'poaching': return <MdPets className={`text-secondary ${className}`} />;
      default: return <MdWarning className={className} />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'verified':
        return <span className="px-3 py-1 bg-success/10 text-success text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-success/10"><MdVerified /> Verified</span>;
      case 'under_investigation':
        return <span className="px-3 py-1 bg-warning/10 text-warning text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-warning/10"><MdInfo /> In Progress</span>;
      case 'pending':
        return <span className="px-3 py-1 bg-info/10 text-info text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-info/10"><MdAccessTime /> Pending</span>;
      case 'resolved':
        return <span className="px-3 py-1 bg-muted/10 text-muted-foreground text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-border/10">Resolved</span>;
      default:
        return <span className="px-3 py-1 bg-muted/10 text-muted-foreground text-[9px] font-black uppercase tracking-widest rounded-full">Unknown</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[70vh] relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-primary/5 rounded-full blur-[100px] animate-pulse"></div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-24 h-24 relative mb-10">
            <div className="absolute inset-0 border-[3px] border-primary/20 rounded-full animate-ping"></div>
            <div className="absolute inset-0 border-t-[3px] border-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <MdOutlineAnalytics className="text-3xl text-primary animate-pulse-soft" />
            </div>
          </div>
          <div className="text-center group">
            <h3 className="text-xl font-black font-display text-foreground m-0 uppercase tracking-tight">Syncing Intelligence</h3>
            <div className="flex items-center justify-center gap-2 mt-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground mt-6 pl-1 opacity-50">Archive Decryption Active</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 animate-visible">
        <div>
          <h1 className="text-3xl font-black font-display text-foreground tracking-tight mb-2 uppercase">
            Field <span className="text-primary">Intelligence</span>
          </h1>
          <p className="text-muted-foreground font-medium">Archive of satellite and community verified environmental incident reports</p>
        </div>
        <button
          onClick={() => navigate('/reports/new')}
          className="btn-premium py-3 px-8 rounded-2xl flex items-center gap-2 group shadow-xl shadow-primary/20"
        >
          <MdAdd className="text-xl group-hover:rotate-90 transition-transform" />
          <span className="uppercase tracking-widest text-xs font-black">Submit Intelligence</span>
        </button>
      </div>

      {/* Summary Matrix Area */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-visible" style={{ animationDelay: '0.1s' }}>
        {[
          { label: 'Verified Cases', count: reports.filter(r => r.status === 'verified').length, icon: <MdVerified />, color: 'var(--success)' },
          { label: 'Global Alerts', count: reports.length, icon: <MdNotificationsActive />, color: 'var(--primary)' },
          { label: 'Active Scans', count: reports.filter(r => r.status === 'under_investigation').length, icon: <MdSearch />, color: 'var(--warning)' },
          { label: 'Neutralized', count: reports.filter(r => r.status === 'resolved').length, icon: <MdInfo />, color: 'var(--info)' }
        ].map((stat, idx) => (
          <div key={idx} className="bg-white shadow-xl shadow-black/[0.02] p-6 rounded-[2rem] border border-border/10 flex items-center gap-4 group hover:scale-[1.02] transition-transform">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all group-hover:scale-110" style={{ backgroundColor: `${stat.color}10`, color: stat.color }}>
              {stat.icon}
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1 group-hover:text-primary transition-colors">{stat.label}</p>
              <h4 className="text-2xl font-black font-display text-foreground m-0">{stat.count}</h4>
            </div>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="bg-white shadow-xl shadow-black/[0.03] p-8 rounded-[2rem] border border-border/10 animate-visible" style={{ animationDelay: '0.2s' }}>
        <div className="flex flex-col lg:flex-row md:items-center gap-6">
          <div className="relative flex-1 group">
            <input
              type="text"
              placeholder="Query intelligence database..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-border/50 rounded-2xl py-3.5 px-12 focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all shadow-sm font-medium"
            />
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-xl group-focus-within:text-primary transition-colors" />
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center gap-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest mr-2">
              <MdFilterAlt className="text-lg text-primary/60" />
              Sectors:
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-slate-50 border border-border/50 rounded-2xl py-3 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-[10px] font-black uppercase tracking-widest appearance-none cursor-pointer hover:bg-white transition-all shadow-sm min-w-[200px]"
            >
              <option value="all">Global Matrix</option>
              <option value="fire">Thermal Breach</option>
              <option value="deforestation">Vegetation Extraction</option>
              <option value="pollution">Liquid Contaminant</option>
              <option value="poaching">Fauna Intrusion</option>
              <option value="verified">Verified Intel</option>
              <option value="under_investigation">Investigation Active</option>
              <option value="pending">Awaiting Sync</option>
              <option value="resolved">Neutralized Cases</option>
            </select>
          </div>
        </div>
      </div>

      {/* Intel Grid */}
      {filteredReports.length === 0 ? (
        <div className="bg-white shadow-xl p-24 text-center rounded-[3rem] animate-visible border border-border/10" style={{ animationDelay: '0.3s' }}>
          <div className="w-24 h-24 bg-muted/20 border border-dashed border-border/50 rounded-full flex items-center justify-center mx-auto mb-8 text-muted-foreground/30">
            <MdInfo className="text-5xl" />
          </div>
          <h3 className="text-2xl font-black font-display text-foreground mb-4 uppercase tracking-tight">Archive Empty</h3>
          <p className="text-muted-foreground mb-12 font-medium italic text-lg max-w-lg mx-auto">No records matching these encryption keys were found in the intelligence vault.</p>
          <button
            onClick={() => { setSearchTerm(''); setFilter('all'); }}
            className="btn-outline !bg-muted/10 !border-none py-4 px-12 uppercase tracking-widest text-[11px] font-black rounded-2xl hover:!bg-muted"
          >
            Reset Master Matrix
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-visible" style={{ animationDelay: '0.3s' }}>
          {filteredReports.map(report => (
            <div
              key={report.id}
              onClick={() => navigate(`/reports/${report.id}`)}
              className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.03)] rounded-[2.5rem] overflow-hidden group border border-border/10 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 flex flex-col cursor-pointer relative"
            >
              <div className="p-8 pb-4 border-b border-border/5 flex justify-between items-start bg-slate-50/30">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-xl group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                    {getReportTypeIcon(report.type)}
                  </div>
                  <div>
                    <h3 className="text-lg font-black font-display text-foreground m-0 group-hover:text-primary transition-colors leading-tight mb-1 uppercase tracking-tight">
                      {report.type} Transmission
                    </h3>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MdLocationOn className="text-primary text-lg" />
                      <span className="text-[10px] font-black uppercase tracking-widest">{report.location.name}</span>
                    </div>
                  </div>
                </div>
                {getStatusBadge(report.status)}
              </div>

              <div className="p-8 flex-1 flex flex-col">
                <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-8 flex-1 line-clamp-3 italic">
                  "{report.description}"
                </p>

                <div className="grid grid-cols-2 gap-y-4 pt-8 border-t border-border/10">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MdAccessTime className="text-xl text-primary/60" />
                    <span className="text-[10px] font-black uppercase tracking-widest">{new Date(report.timestamp).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground justify-end">
                    <MdPerson className="text-xl text-primary/60" />
                    <span className="text-[10px] font-black uppercase tracking-widest truncate max-w-[120px]">{report.reporter}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${report.severity === 'high' ? 'bg-error animate-pulse' : report.severity === 'medium' ? 'bg-warning' : 'bg-info'}`}></div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground line-clamp-1">{report.severity} Impact Level</span>
                  </div>
                  <div className="flex items-center justify-end group-hover:translate-x-1 transition-transform">
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-1">Open Logic <MdChevronRight className="text-lg" /></span>
                  </div>
                </div>
              </div>
            </div>
          ))}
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
            <h4 className="text-3xl font-black font-display text-foreground mb-3 uppercase tracking-tight">Intelligence Matrix</h4>
            <p className="text-muted-foreground font-medium leading-relaxed m-0 max-w-2xl text-lg italic">
              "Every intelligence byte strengthens our biosystem firewall. Field operatives are requested to provide high-fidelity visual documentation for rapid confirmation."
            </p>
          </div>
          <button className="btn-premium py-4 px-12 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] shadow-xl shadow-primary/20 whitespace-nowrap">
            Access Mainframe
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;