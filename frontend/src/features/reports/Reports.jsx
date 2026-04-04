import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MdAdd,
  MdSearch,
  MdOutlineForest,
  MdLocationOn,
  MdAccessTime,
  MdVerified,
  MdWarning,
  MdOutlineAnalytics,
  MdFilterList,
  MdShowChart,
  MdGridView,
  MdViewList
} from 'react-icons/md';
import { reportAPI } from '../../utils/api';
import Pagination from '../../components/Pagination';

import { useAuth } from '../../contexts/AuthContext';

const Reports = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'en';

  
  const navigate = useNavigate();
  const { currentUser, userCountry } = useAuth();
  const role = currentUser?.role || 'observer';
  const isObserver = role === 'observer';

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterVisibility, setFilterVisibility] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');

  const [dateRangePreset, setDateRangePreset] = useState('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialUserId = queryParams.get('user_id');
  const initialCountryId = queryParams.get('country_id');
  const [filterUserId, setFilterUserId] = useState(initialUserId || null);
  const [filterCountryId, setFilterCountryId] = useState(initialCountryId || null);

  const itemsPerPage = 8;

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterCountryId) {
        params.country_id = filterCountryId;
      } else if (userCountry?.id && role !== 'admin') {
        params.country_id = userCountry.id;
      }
      const response = await reportAPI.listReports(params);

      const mapped = response.data.map(report => ({
        ...report,
        title: getTranslated(report.title),
        description: getTranslated(report.description) || `${t('reports.title')}: ${getTranslated(report.report_type).replace('_', ' ')}`
      }));

      setReports(mapped);
      setError(null);
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError(t('reports_page.error_loading'));
    } finally {
      setLoading(false);
    }
  };

  const getTranslated = (val, langCode = window?.localStorage?.getItem('i18nextLng')?.split('-')[0] || 'en') => {
    if (!val || val === 'null' || val === 'undefined') return '';
    if (typeof val === 'string') {
      if (val === '{"en": "", "fr": ""}' || val === '{"en":"","fr":""}') return '';
      try {
        const parsed = JSON.parse(val);
        if (!parsed) return '';
        if (typeof parsed === 'object') {
          const translated = parsed[langCode] || parsed['en'] || Object.values(parsed)[0];
          return (translated && translated.trim && translated.trim() !== '') ? translated : '';
        }
        return parsed;
      } catch (e) {
        return val.trim() !== '' ? val : '';
      }
    }
    if (typeof val === 'object') {
      const translated = val[langCode] || val['en'] || Object.values(val)[0];
      return (translated && translated.trim && translated.trim() !== '') ? translated : '';
    }
    return val;
  };

  useEffect(() => {
    fetchReports();
  }, [userCountry?.id, filterCountryId, t, i18n.language]);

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
      matchesVisibilityFilter = report.visibility === 'organization';
    }

    const matchesUserFilter = !filterUserId || report.created_by_id == filterUserId;

    let matchesDateTime = true;
    if (dateRangePreset !== 'all') {
      const reportDateObj = new Date(report.created_at);
      const now = new Date();
      if (dateRangePreset === 'today') {
        matchesDateTime = reportDateObj.toDateString() === now.toDateString();
      } else if (dateRangePreset === '24h') {
        matchesDateTime = (now - reportDateObj) <= 24 * 60 * 60 * 1000;
      } else if (dateRangePreset === '7d') {
        matchesDateTime = (now - reportDateObj) <= 7 * 24 * 60 * 60 * 1000;
      } else if (dateRangePreset === 'month') {
        matchesDateTime = reportDateObj.getMonth() === now.getMonth() && reportDateObj.getFullYear() === now.getFullYear();
      } else if (dateRangePreset === 'year') {
        matchesDateTime = reportDateObj.getFullYear() === now.getFullYear();
      } else if (dateRangePreset === 'custom') {
        if (customStartDate) {
          matchesDateTime = matchesDateTime && reportDateObj >= new Date(customStartDate);
        }
        if (customEndDate) {
          const endDay = new Date(customEndDate);
          endDay.setHours(23, 59, 59, 999);
          matchesDateTime = matchesDateTime && reportDateObj <= endDay;
        }
      }
    }

    return matchesSearch && matchesType && matchesStatus && matchesVisibility && matchesVisibilityFilter && matchesUserFilter && matchesDateTime;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterStatus, filterVisibility, filterUserId, dateRangePreset, customStartDate, customEndDate]);

  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const paginatedReports = filteredReports.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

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
        return <span className="px-3 py-1 bg-success/10 text-success text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-success/10"><MdVerified /> {t('reports_page.status.finished')}</span>;
      case 'processing':
        return <span className="px-3 py-1 bg-warning/10 text-warning text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-warning/10"><MdAccessTime /> {t('reports_page.status.preparing')}</span>;
      case 'failed':
        return <span className="px-3 py-1 bg-error/10 text-error text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-error/10"><MdWarning /> {t('reports_page.status.failed')}</span>;
      default:
        return <span className="px-3 py-1 bg-muted/10 text-muted-foreground text-[9px] font-black uppercase tracking-widest rounded-full">{t('common.unknown')}</span>;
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
            <h3 className="text-xl font-black font-display text-foreground m-0 uppercase tracking-tight">{t('common.loading')}</h3>
            <div className="flex items-center justify-center gap-2 mt-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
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
          <h2 className="text-2xl font-black font-display text-foreground uppercase tracking-tight mb-2">{t('common.error')}</h2>
          <p className="text-muted-foreground font-medium max-w-md mx-auto">{error}</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="btn-premium px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest"
        >
          {t('reports_page.reload')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 lg:space-y-10 pb-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 animate-visible">
        <div>
          <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">Nature <span className="text-primary italic">{t('reports.title')}</span></h1>
        </div>
        {(currentUser?.role === 'admin' || (currentUser?.role === 'investigator')) && (
          <button
            onClick={() => navigate('/reports/new')}
            className="w-full lg:w-auto btn-premium py-3.5 lg:py-4 px-8 lg:px-10 rounded-xl lg:rounded-2xl text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 flex items-center justify-center gap-3 group active:scale-95 transition-all"
          >
            <MdAdd className="text-xl lg:text-2xl group-hover:rotate-90 transition-transform duration-500" />
            {t('reports_page.create_new')}
          </button>
        )}
      </div>

      {/* Country Scope Banner */}
      {userCountry?.name && (
        <div className="flex items-center justify-between px-6 py-3 rounded-2xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 text-sm">
          <div className="flex items-center gap-3">
            <MdLocationOn className="text-primary text-xl" />
            <span className="font-bold text-foreground">
              {t('reports_page.showing_for')} <span className="text-primary font-black">{getTranslated(userCountry.name, lang)}</span>
            </span>
          </div>
          <a href="/profile" className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">
            {t('reports_page.change_country')} →
          </a>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white shadow-xl shadow-black/[0.03] p-5 lg:p-8 rounded-[1.5rem] lg:rounded-[2rem] border border-border/10 animate-visible" style={{ animationDelay: '0.2s' }}>
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-center">
          <div className="relative flex-1 w-full lg:w-auto">
            <MdSearch className="absolute left-4 lg:left-5 top-1/2 -translate-y-1/2 text-muted-foreground text-xl lg:text-2xl" />
            <input
              type="text"
              placeholder={t('reports_page.search_placeholder')}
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
                <option value="all">{t('reports_page.filters.all_types')}</option>
                <option value="monthly_summary">{t('reports_page.filters.monthly')}</option>
                <option value="area_analysis">{t('reports_page.filters.area')}</option>
                <option value="alert_trends">{t('reports_page.filters.trends')}</option>
                <option value="ecosystem_health">{t('reports_page.filters.health')}</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 lg:p-4 rounded-xl lg:rounded-2xl border flex items-center justify-center transition-all flex-1 lg:flex-none ${viewMode === 'grid' ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-slate-50 text-muted-foreground border-transparent hover:border-border/30'
                  }`}
                title={t('reports_page.grid_view', 'Grid View')}
              >
                <MdGridView className="text-xl" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 lg:p-4 rounded-xl lg:rounded-2xl border flex items-center justify-center transition-all flex-1 lg:flex-none ${viewMode === 'list' ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-slate-50 text-muted-foreground border-transparent hover:border-border/30'
                  }`}
                title={t('reports_page.list_view', 'List View')}
              >
                <MdViewList className="text-xl" />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Row 2: Date Filters */}
        <div className="flex flex-wrap items-center gap-2 lg:gap-3 pt-4 lg:pt-5 border-t border-border/30 mt-4 lg:mt-5">
          <span className="text-[10px] font-black uppercase text-muted-foreground mr-2">{t('common.date_filter', 'Timeframe:')}</span>
          <button onClick={() => setDateRangePreset('all')} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === 'all' ? 'bg-primary text-white shadow-md' : 'bg-slate-50 text-muted-foreground hover:bg-slate-100 border border-border/50'}`}>{t('common.all_time', 'All')}</button>
          <button onClick={() => setDateRangePreset('today')} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === 'today' ? 'bg-primary text-white shadow-md' : 'bg-slate-50 text-muted-foreground hover:bg-slate-100 border border-border/50'}`}>{t('common.today', 'Today')}</button>
          <button onClick={() => setDateRangePreset('24h')} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === '24h' ? 'bg-primary text-white shadow-md' : 'bg-slate-50 text-muted-foreground hover:bg-slate-100 border border-border/50'}`}>{t('common.next_24h', '24 Hours')}</button>
          <button onClick={() => setDateRangePreset('7d')} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === '7d' ? 'bg-primary text-white shadow-md' : 'bg-slate-50 text-muted-foreground hover:bg-slate-100 border border-border/50'}`}>{t('common.next_7d', '7 Days')}</button>
          <button onClick={() => setDateRangePreset('month')} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === 'month' ? 'bg-primary text-white shadow-md' : 'bg-slate-50 text-muted-foreground hover:bg-slate-100 border border-border/50'}`}>{t('common.this_month', 'This Month')}</button>
          <button onClick={() => setDateRangePreset('year')} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === 'year' ? 'bg-primary text-white shadow-md' : 'bg-slate-50 text-muted-foreground hover:bg-slate-100 border border-border/50'}`}>{t('common.this_year', 'This Year')}</button>
          <button onClick={() => setDateRangePreset('custom')} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === 'custom' ? 'bg-primary text-white shadow-md' : 'bg-slate-50 text-muted-foreground hover:bg-slate-100 border border-border/50'}`}>{t('common.custom', 'Range')}</button>

          {dateRangePreset === 'custom' && (
            <div className="flex items-center gap-2 ml-4 animate-visible">
              <input type="date" value={customStartDate} onChange={e => setCustomStartDate(e.target.value)} className="bg-slate-50 border border-border/50 rounded-lg px-2 py-1.5 text-[10px] font-bold focus:ring-primary/30" title={t('common.start_date', 'Start Date')} />
              <span className="text-muted-foreground text-[10px]">-</span>
              <input type="date" value={customEndDate} onChange={e => setCustomEndDate(e.target.value)} className="bg-slate-50 border border-border/50 rounded-lg px-2 py-1.5 text-[10px] font-bold focus:ring-primary/30" title={t('common.end_date', 'End Date')} />
            </div>
          )}
        </div>
      </div>

      {/* Reports Grid / List */}
      {paginatedReports.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 animate-visible" style={{ animationDelay: '0.3s' }}>
            {paginatedReports.map((report, index) => (
              <div
                key={report.id}
                onClick={() => navigate(`/reports/${report.id}`)}
                className="bg-white rounded-[2rem] lg:rounded-[2.5rem] border border-border/10 shadow-xl shadow-black/[0.03] overflow-hidden group hover:border-primary/30 transition-all duration-500 cursor-pointer flex flex-col hover:shadow-2xl hover:shadow-primary/5 active:scale-[0.98]"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="p-6 lg:p-10 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-6 lg:mb-8">
                    <div className={`w-12 h-12 lg:w-16 lg:h-16 rounded-2xl lg:rounded-3xl bg-slate-50 flex items-center justify-center text-xl lg:text-2xl text-primary transition-all duration-500 group-hover:bg-primary group-hover:text-white group-hover:scale-110 shadow-inner`}>
                      {getReportTypeIcon(report.type)}
                    </div>
                    {getStatusBadge(report.status)}
                  </div>

                  <div className="space-y-3 lg:space-y-4 flex-1">
                    <div className="flex flex-wrap gap-2">
                      <span className="px-2.5 py-1 bg-slate-50 text-muted-foreground text-[8px] font-black uppercase tracking-[0.15em] rounded-lg border border-border/50">
                        ID: {report.id}
                      </span>
                      <span className={`px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.15em] rounded-lg border flex items-center gap-1 ${report.visibility === 'public'
                        ? 'bg-success/5 text-success border-success/10'
                        : report.visibility === 'organization'
                          ? 'bg-warning/5 text-warning border-warning/10'
                          : 'bg-error/5 text-error border-error/10'
                        }`}>
                        {t(`common.${report.visibility}`)}
                      </span>
                    </div>
                    <h3 className="text-lg lg:text-xl font-black font-display text-foreground m-0 uppercase tracking-tight group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                      {report.title}
                    </h3>
                    <p className="text-xs lg:text-sm text-muted-foreground font-medium line-clamp-2 leading-relaxed opacity-70 group-hover:opacity-100 transition-opacity">
                      {report.description}
                    </p>
                  </div>

                  <div className="mt-8 lg:mt-12 flex items-center justify-between pt-6 lg:pt-8 border-t border-border/50">
                    <div className="flex items-center gap-2.5 text-muted-foreground group-hover:text-foreground transition-colors">
                      <MdAccessTime className="text-sm lg:text-base opacity-50" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">{new Date(report.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse group-hover:scale-150 transition-transform"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-4 animate-visible" style={{ animationDelay: '0.3s' }}>
            {paginatedReports.map((report, index) => (
              <div
                key={report.id}
                onClick={() => navigate(`/reports/${report.id}`)}
                className="bg-white rounded-[1.5rem] lg:rounded-[2rem] border border-border/10 shadow-lg shadow-black/[0.02] p-4 lg:p-6 flex flex-col md:flex-row items-start md:items-center gap-4 lg:gap-6 group hover:border-primary/30 transition-all cursor-pointer hover:shadow-xl active:scale-[0.99]"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl bg-slate-50 flex items-center justify-center text-xl lg:text-2xl text-primary transition-all duration-500 group-hover:bg-primary group-hover:text-white shadow-inner flex-shrink-0">
                  {getReportTypeIcon(report.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 lg:gap-3 mb-1.5">
                    <span className="px-2.5 py-0.5 bg-slate-50 text-muted-foreground text-[8px] font-black uppercase tracking-[0.15em] rounded-md border border-border/50">
                      ID: {report.id}
                    </span>
                    <span className={`px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.15em] rounded-md border flex items-center gap-1 ${report.visibility === 'public'
                      ? 'bg-success/5 text-success border-success/10'
                      : report.visibility === 'organization'
                        ? 'bg-warning/5 text-warning border-warning/10'
                        : 'bg-error/5 text-error border-error/10'
                      }`}>
                      {t(`common.${report.visibility}`)}
                    </span>
                    <h3 className="text-base lg:text-lg font-black font-display text-foreground m-0 uppercase tracking-tight group-hover:text-primary transition-colors truncate">
                      {report.title}
                    </h3>
                  </div>
                  <p className="text-[11px] lg:text-xs text-muted-foreground font-medium truncate opacity-70 group-hover:opacity-100 transition-opacity">
                    {report.description}
                  </p>
                </div>

                <div className="flex items-center gap-4 flex-shrink-0 w-full md:w-auto overflow-x-auto justify-between md:justify-end mt-2 md:mt-0 pt-3 md:pt-0 border-t md:border-t-0 border-border/50">
                  <div className="flex items-center gap-2 text-muted-foreground text-[10px] font-bold uppercase tracking-wider min-w-[100px]">
                    <MdAccessTime className="text-sm opacity-50" />
                    {new Date(report.created_at).toLocaleDateString()}
                  </div>
                  <div className="min-w-[120px] flex justify-end">
                    {getStatusBadge(report.status)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="bg-white rounded-[2rem] lg:rounded-[3rem] p-12 lg:p-24 shadow-2xl shadow-black/[0.03] border border-border/20 text-center animate-visible">
          <div className="w-24 h-24 lg:w-32 lg:h-32 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8 lg:mb-10 text-muted-foreground/20">
            <MdOutlineAnalytics className="text-5xl lg:text-6xl" />
          </div>
          <h2 className="text-2xl lg:text-4xl font-black font-display text-foreground mb-4 uppercase tracking-tighter">{t('reports_page.no_reports')}</h2>
          <p className="text-sm lg:text-lg text-muted-foreground max-w-sm mx-auto font-medium leading-relaxed opacity-60">{t('reports_page.no_reports_desc')}</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-12 lg:mt-20 flex justify-center w-full">
          <div className=" py-4 lg:py-5 px-8 lg:px-12 lg:rounded-[3rem] flex items-center justify-center animate-visible">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;