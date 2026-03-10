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
  MdChevronRight,
  MdFilterList
} from 'react-icons/md';
import Pagination from '../../components/Pagination';

const Reports = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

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
              reporter_name: 'Park Ranger Delta'
            },
            {
              id: 2,
              type: 'deforestation',
              description: 'Illegal logging operation with heavy machinery detected. Multiple mahogany trees targeted in Sector 4.',
              location: { name: 'Western Forest Edge', lat: -1.6634, lng: 29.2286 },
              status: 'under_investigation',
              severity: 'medium',
              timestamp: new Date(Date.now() - 86400000).toISOString(),
              reporter_name: 'Field Scout 7'
            },
            {
              id: 3,
              type: 'pollution',
              severity: 'high',
              description: 'Chemical plume detected in the primary river system. High toxicity levels measured at upstream intake.',
              location: { name: 'Eastern River Basin', lat: -1.6934, lng: 29.2586 },
              status: 'pending',
              timestamp: new Date(Date.now() - 172800000).toISOString(),
              reporter_name: 'Bio-Sentinel Node'
            },
            {
              id: 4,
              type: 'poaching',
              severity: 'medium',
              description: 'Evidence of traps found in core wildlife corridor. Pattern indicates synchronized poaching effort.',
              location: { name: 'Southern Wildlife Path', lat: -1.6534, lng: 29.2186 },
              status: 'verified',
              timestamp: new Date(Date.now() - 259200000).toISOString(),
              reporter_name: 'Alpha Vanguard'
            },
            {
              id: 5,
              type: 'fire',
              severity: 'low',
              description: 'Unattended small-scale burn. Area secured and suppression initiated by local community.',
              location: { name: 'Central Visitor Area', lat: -1.6734, lng: 29.2386 },
              status: 'resolved',
              timestamp: new Date(Date.now() - 345600000).toISOString(),
              reporter_name: 'Sector Liaison'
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

    const matchesType = filterType === 'all' || report.type === filterType;
    const matchesStatus = filterStatus === 'all' || report.status === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterStatus]);

  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const paginatedReports = filteredReports.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const summaryStats = [
    { label: 'Total Intel', value: reports.length, icon: <MdOutlineAnalytics className="text-xl" />, color: 'text-primary' },
    { label: 'Thermal Events', value: reports.filter(r => r.type === 'fire').length, icon: <MdLocalFireDepartment className="text-xl" />, color: 'text-error' },
    { label: 'Bio-Breach', value: reports.filter(r => r.type === 'poaching').length, icon: <MdPets className="text-xl" />, color: 'text-secondary' },
    { label: 'In Analysis', value: reports.filter(r => r.status === 'pending').length, icon: <MdAccessTime className="text-xl" />, color: 'text-info' },
  ];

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
    <div className="space-y-6 lg:space-y-10 pb-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 animate-visible">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <p className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.4em] text-primary italic">Global Intelligence Feed</p>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">Field <span className="text-primary italic">Intelligence</span> Reports</h1>
        </div>
        <button
          onClick={() => navigate('/reports/new')}
          className="w-full lg:w-auto btn-premium py-3.5 lg:py-4 px-8 lg:px-10 rounded-xl lg:rounded-2xl text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 flex items-center justify-center gap-3 group active:scale-95 transition-all"
        >
          <MdAdd className="text-xl lg:text-2xl group-hover:rotate-90 transition-transform duration-500" />
          Submit New Intel
        </button>
      </div>

      {/* Summary Matrix Area */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 animate-visible" style={{ animationDelay: '0.1s' }}>
        {summaryStats.map((stat, index) => (
          <div key={index} className="bg-white p-5 lg:p-8 rounded-[1.5rem] lg:rounded-[2rem] border border-border/50 shadow-xl shadow-black/[0.02] group hover:-translate-y-1 transition-all duration-500">
            <div className="flex justify-between items-start mb-4 lg:mb-6">
              <div className={`p-2.5 lg:p-3 rounded-xl lg:rounded-2xl bg-slate-50 ${stat.color} shadow-sm group-hover:scale-110 transition-transform`}>
                {stat.icon}
              </div>
              <div className="h-1.5 w-8 lg:w-10 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full ${stat.color.replace('text-', 'bg-')} w-2/3 opacity-30`}></div>
              </div>
            </div>
            <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1 group-hover:text-primary transition-colors">{stat.label}</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-2xl lg:text-3xl font-black font-display text-foreground tracking-tight m-0">{stat.value}</h3>
              <span className="text-[10px] font-black text-success uppercase">+{Math.floor(Math.random() * 10)}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="bg-white shadow-xl shadow-black/[0.03] p-5 lg:p-8 rounded-[1.5rem] lg:rounded-[2rem] border border-border/10 animate-visible" style={{ animationDelay: '0.2s' }}>
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-center">
          <div className="relative flex-1 w-full lg:w-auto">
            <MdSearch className="absolute left-4 lg:left-5 top-1/2 -translate-y-1/2 text-muted-foreground text-xl lg:text-2xl" />
            <input
              type="text"
              placeholder="Scan report database (location, type, description...)"
              className="w-full bg-slate-50 border-none rounded-xl lg:rounded-2xl py-3.5 lg:py-4 pl-12 lg:pl-16 pr-6 focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-medium transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3 lg:gap-4 w-full lg:w-auto">
            <div className="relative flex-1 lg:flex-none">
              <MdFilterList className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
              <select
                className="w-full lg:w-auto bg-slate-50 border-none rounded-xl lg:rounded-2xl py-3.5 lg:py-4 pl-10 pr-10 focus:ring-4 focus:ring-primary/10 text-[10px] lg:text-xs font-black uppercase tracking-widest appearance-none cursor-pointer"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="all">Every Vector</option>
                <option value="fire">Thermal</option>
                <option value="deforestation">Vegetation</option>
                <option value="pollution">Chemical</option>
                <option value="poaching">Biometry</option>
              </select>
            </div>
            <div className="relative flex-1 lg:flex-none">
              <select
                className="w-full lg:w-auto bg-slate-50 border-none rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 lg:px-8 focus:ring-4 focus:ring-primary/10 text-[10px] lg:text-xs font-black uppercase tracking-widest appearance-none cursor-pointer"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">Any Protocol</option>
                <option value="pending">Analysis</option>
                <option value="verified">Verified</option>
                <option value="rejected">Discarded</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Intel Grid */}
      {filteredReports.length === 0 ? (
        <div className="py-20 text-center animate-visible">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <MdInfo className="text-4xl text-muted-foreground/30" />
          </div>
          <h3 className="text-xl font-black uppercase tracking-widest text-foreground">No reports detected</h3>
          <p className="text-muted-foreground mt-2 font-medium">Clear your sensor filters to reset the scanner</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 animate-visible" style={{ animationDelay: '0.3s' }}>
          {paginatedReports.map((report) => (
            <div
              key={report.id}
              onClick={() => navigate(`/reports/${report.id}`)}
              className="group bg-white rounded-[2rem] lg:rounded-[2.5rem] overflow-hidden border border-border/30 hover:border-primary/50 shadow-2xl shadow-black/[0.02] hover:shadow-primary/5 transition-all duration-500 cursor-pointer relative"
            >
              <div className="p-6 lg:p-10">
                <div className="flex justify-between items-start mb-6 lg:mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-xl lg:rounded-2xl bg-slate-50 flex items-center justify-center text-2xl lg:text-3xl shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                      {getReportTypeIcon(report.type)}
                    </div>
                    <div>
                      <h3 className="text-lg lg:text-xl font-black font-display text-foreground m-0 uppercase tracking-tight group-hover:text-primary transition-colors">{report.type} protocol</h3>
                      <div className="flex items-center gap-1.5 text-muted-foreground mt-1">
                        <MdLocationOn className="text-primary text-sm lg:text-base" />
                        <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest">{report.location.name}</span>
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(report.status)}
                </div>

                <div className="relative p-5 lg:p-6 bg-slate-50/50 rounded-2xl lg:rounded-3xl border border-border/10 mb-6 lg:mb-8">
                  <p className="text-xs lg:text-sm text-muted-foreground font-medium leading-relaxed m-0 line-clamp-2 italic">
                    "{report.description}"
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-6 lg:pt-8 border-t border-border/50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-slate-900 flex items-center justify-center border-2 border-white shadow-lg overflow-hidden">
                      <div className="w-full h-full bg-primary/20 flex items-center justify-center text-white text-[10px] lg:text-xs font-black">
                        {report.reporter_name.charAt(0)}
                      </div>
                    </div>
                    <div>
                      <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground m-0 leading-none mb-0.5">Tactical Officer</p>
                      <p className="text-[10px] lg:text-xs font-bold text-foreground m-0 leading-none">{report.reporter_name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground m-0 leading-none mb-0.5">Timestamp</p>
                    <p className="text-[10px] lg:text-xs font-bold text-foreground m-0 leading-none">{new Date(report.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Footer Insight */}
      <div className="bg-white shadow-2xl p-6 lg:p-12 rounded-[2rem] lg:rounded-[3.5rem] border border-border/10 relative overflow-hidden animate-visible" style={{ animationDelay: '0.4s' }}>
        <div className="absolute top-0 right-0 w-48 lg:w-96 h-48 lg:h-96 bg-primary/5 rounded-full blur-[60px] lg:blur-[100px] -mr-24 lg:-mr-48 -mt-24 lg:-mt-48"></div>
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
          <div className="max-w-2xl text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-3 mb-6">
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/30">
                <MdOutlineAnalytics className="text-xl lg:text-2xl" />
              </div>
              <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.4em] text-primary italic">Global Intelligence Node</h4>
            </div>
            <h2 className="text-2xl lg:text-4xl font-black font-display text-foreground uppercase tracking-tight mb-4 lg:mb-6 leading-tight">Crowdsourced <span className="text-primary italic">Planetary Monitoring</span></h2>
            <p className="text-sm lg:text-lg text-muted-foreground font-medium leading-[1.7] m-0">
              The TevaGuard intelligence feed aggregates real-time field data from thousands of designated sectors. Every update reinforces our planetary preservation matrix.
            </p>
          </div>
          <div className="flex gap-4 lg:gap-6 flex-wrap justify-center">
            <div className="bg-slate-50 px-6 lg:px-10 py-5 lg:py-8 rounded-[1.5rem] lg:rounded-[2.5rem] border border-border/50 text-center hover:border-primary/30 transition-colors">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Grid Uptime</p>
              <p className="text-xl lg:text-3xl font-black font-display text-primary m-0 tracking-tight">99.9%</p>
            </div>
            <div className="bg-slate-900 px-6 lg:px-10 py-5 lg:py-8 rounded-[1.5rem] lg:rounded-[2.5rem] text-center shadow-2xl">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Active Nodes</p>
              <p className="text-xl lg:text-3xl font-black font-display text-white m-0 tracking-tight">12.4K</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;