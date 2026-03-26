import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdAdd,
  MdSearch,
  MdLocalFireDepartment,
  MdOutlineForest,
  MdLocationOn,
  MdAccessTime,
  MdVerified,
  MdWarning,
  MdInfo,
  MdOutlineAnalytics,
  MdFilterList,
  MdShowChart,
  MdPets,
  MdWater
} from 'react-icons/md';
import { reportAPI } from '../../utils/api';
import Pagination from '../../components/Pagination';

import { useAuth } from '../../contexts/AuthContext';

const Reports = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const role = currentUser?.role || 'observer';
  const isObserver = role === 'observer';

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterVisibility, setFilterVisibility] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [stats, setStats] = useState(null);
  const itemsPerPage = 4;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch generated reports list
        const reportsResponse = await reportAPI.listReports();
        const reportsData = reportsResponse.data.map(report => ({
          id: report.id,
          type: report.report_type,
          title: report.title,
          description: report.description || `Report: ${report.report_type.replace('_', ' ')}`,
          status: report.status,
          created_at: report.created_at,
          file_format: report.file_format,
          parameters: report.parameters,
          created_by_id: report.created_by_id,
          visibility: report.visibility
        }));

        setReports(reportsData);

        // Fetch analytical statistics
        const statsResponse = await reportAPI.getStatistics({ time_period: 'last_month' });
        setStats(statsResponse.data);

        setError(null);
      } catch (err) {
        console.error('Error fetching reports:', err);
        setError('Failed to establish uplink with the Analysis Archive');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredReports = reports.filter(report => {
    const matchesSearch = searchTerm === '' ||
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.type.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === 'all' || report.type === filterType;
    const matchesStatus = filterStatus === 'all' || report.status === filterStatus;
    const matchesVisibility = !isObserver || report.visibility !== 'private';

    let matchesVisibilityFilter = true;
    if (filterVisibility === 'mine') {
      matchesVisibilityFilter = report.created_by_id == currentUser?.id;
    } else if (filterVisibility === 'public') {
      matchesVisibilityFilter = report.visibility === 'public';
    } else if (filterVisibility === 'organization') {
      // Backend already enforces org-scoping — reports with visibility='organization'
      // in the returned dataset are guaranteed to belong to the current user's org.
      matchesVisibilityFilter = report.visibility === 'organization';
    }

    return matchesSearch && matchesType && matchesStatus && matchesVisibility && matchesVisibilityFilter;
  });

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterStatus, filterVisibility]);

  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const paginatedReports = filteredReports.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const reportTypeCounts = reports.reduce((acc, report) => {
    acc[report.type] = (acc[report.type] || 0) + 1;
    return acc;
  }, {});

  const summaryStats = [
    { label: 'Monthly Reports', value: reportTypeCounts['monthly_summary'] || 0, icon: <MdOutlineAnalytics className="text-xl" />, color: 'text-primary' },
    { label: 'Area Analysis', value: reportTypeCounts['area_analysis'] || 0, icon: <MdLocationOn className="text-xl" />, color: 'text-error' },
    { label: 'Trends', value: reportTypeCounts['alert_trends'] || 0, icon: <MdShowChart className="text-xl" />, color: 'text-secondary' },
    { label: 'Health Briefs', value: reportTypeCounts['ecosystem_health'] || 0, icon: <MdOutlineForest className="text-xl" />, color: 'text-info' },
  ];

  const getReportTypeIcon = (type) => {
    switch (type) {
      case 'monthly_summary': return <MdOutlineAnalytics />;
      case 'area_analysis': return <MdLocationOn />;
      case 'alert_trends': return <MdShowChart />;
      case 'ecosystem_health': return <MdOutlineForest />;
      default: return <MdOutlineAnalytics />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <span className="px-3 py-1 bg-success/10 text-success text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-success/10"><MdVerified /> Finalized</span>;
      case 'processing':
        return <span className="px-3 py-1 bg-warning/10 text-warning text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-warning/10"><MdAccessTime /> Analysis</span>;
      case 'failed':
        return <span className="px-3 py-1 bg-error/10 text-error text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-error/10"><MdWarning /> Terminated</span>;
      default:
        return <span className="px-3 py-1 bg-muted/10 text-muted-foreground text-[9px] font-black uppercase tracking-widest rounded-full">System Link</span>;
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
            <h3 className="text-xl font-black font-display text-foreground m-0 uppercase tracking-tight">Loading Reports</h3>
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

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 space-y-6 animate-visible">
        <div className="w-20 h-20 bg-error/10 text-error rounded-full flex items-center justify-center shadow-2xl">
          <MdWarning className="text-4xl" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-black font-display text-foreground uppercase tracking-tight mb-2">Error</h2>
          <p className="text-muted-foreground font-medium max-w-md mx-auto">{error}</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="btn-premium px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest"
        >
          Re-establish Uplink
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 lg:space-y-10 pb-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 animate-visible">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <p className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.4em] text-primary italic">Recent Reports</p>
          </div>
          <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">Global <span className="text-primary italic">Archive</span> Reports</h1>
        </div>
        {(currentUser?.role === 'admin' || (currentUser?.role === 'investigator')) && (
          <button
            onClick={() => navigate('/reports/new')}
            className="w-full lg:w-auto btn-premium py-3.5 lg:py-4 px-8 lg:px-10 rounded-xl lg:rounded-2xl text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 flex items-center justify-center gap-3 group active:scale-95 transition-all"
          >
            <MdAdd className="text-xl lg:text-2xl group-hover:rotate-90 transition-transform duration-500" />
            Generate New Report
          </button>
        )}
      </div>

      {/* Summary Section */}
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
              placeholder="Scan report database (title, type, description...)"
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
                <option value="all">Every Archive</option>
                <option value="monthly_summary">Monthly Summary</option>
                <option value="area_analysis">Area Analysis</option>
                <option value="alert_trends">Trend Analysis</option>
                <option value="ecosystem_health">Bio-Health</option>
              </select>
            </div>
            <div className="relative flex-1 lg:flex-none">
              <select
                className="bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">Any Status</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            <div className="relative flex-1 lg:flex-none">
              <select
                className="w-full lg:w-auto bg-slate-50 border-none rounded-xl lg:rounded-2xl py-3.5 lg:py-4 pl-5 pr-10 focus:ring-4 focus:ring-primary/10 text-[10px] lg:text-xs font-black uppercase tracking-widest appearance-none cursor-pointer"
                value={filterVisibility}
                onChange={(e) => setFilterVisibility(e.target.value)}
              >
                <option value="all">Every Classification</option>
                <option value="mine">My Records</option>
                <option value="public">Public Domain</option>
                <option value="organization">My Organisation</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <button
                onClick={() => { setSearchTerm(''); setFilterType('all'); setFilterStatus('all'); setFilterVisibility('all'); }}
                className="bg-error hover:bg-error-dark text-white rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 text-xs lg:text-sm font-black uppercase tracking-wider transition-all"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      {filteredReports.length === 0 ? (
        <div className="py-20 text-center animate-visible">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <MdInfo className="text-4xl text-muted-foreground/30" />
          </div>
          <h3 className="text-xl font-black uppercase tracking-widest text-foreground">No analytical archives detected</h3>
          <p className="text-muted-foreground mt-2 font-medium">Clear your filters to reset the scanner</p>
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
                    <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-xl lg:rounded-2xl bg-slate-50 flex items-center justify-center text-2xl lg:text-3xl shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 text-primary">
                      {getReportTypeIcon(report.type)}
                    </div>
                    <div>
                      <h3 className="text-lg lg:text-xl font-black font-display text-foreground m-0 uppercase tracking-tight group-hover:text-primary transition-colors">{report.title}</h3>
                      <div className="flex items-center gap-1.5 text-muted-foreground mt-1">
                        <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-primary italic">{report.type.replace('_', ' ')}</span>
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
                    <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-slate-900 flex items-center justify-center border-2 border-white shadow-lg text-white font-black text-[10px]">
                      {report.file_format.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground m-0 leading-none mb-0.5">Format</p>
                      <p className="text-[10px] lg:text-xs font-bold text-foreground m-0 leading-none">{report.file_format.toUpperCase()} Archive</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground m-0 leading-none mb-0.5">Generated</p>
                    <p className="text-[10px] lg:text-xs font-bold text-foreground m-0 leading-none">{new Date(report.created_at).toLocaleDateString()}</p>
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
              <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.4em] text-primary italic">Reports</h4>
            </div>
            <h2 className="text-2xl lg:text-4xl font-black font-display text-foreground uppercase tracking-tight mb-4 lg:mb-6 leading-tight">View <span className="text-primary italic">Reports</span></h2>
            <p className="text-sm lg:text-lg text-muted-foreground font-medium leading-[1.7] m-0">
              Transforming raw field data into actionable preservation strategies. TewaGuard's analytical engine provides high-fidelity insights into ecosystem health and threat trajectories.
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