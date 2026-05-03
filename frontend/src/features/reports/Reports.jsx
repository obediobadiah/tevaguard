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
  MdViewList,
  MdTune,
  MdRestartAlt,
  MdCheckCircle,
  MdInfo,
  MdVisibility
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
  const [showFilters, setShowFilters] = useState(false);

  const [dateRangePreset, setDateRangePreset] = useState('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialUserId = queryParams.get('user_id');
  const initialCountryId = queryParams.get('country_id');
  const [filterUserId] = useState(initialUserId || null);
  const [filterCountryId] = useState(initialCountryId || null);

  const itemsPerPage = 8;

  const getTranslated = (val, langCode = i18n.language?.split('-')[0] || 'en') => {
    if (!val || val === 'null' || val === 'undefined') return '';
    if (typeof val === 'string') {
      try {
        const parsed = JSON.parse(val);
        return parsed[langCode] || parsed['en'] || Object.values(parsed)[0];
      } catch { return val; }
    }
    if (typeof val === 'object') return val[langCode] || val['en'] || Object.values(val)[0];
    return val;
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterCountryId) params.country_id = filterCountryId;
      else if (userCountry?.id && role !== 'admin') params.country_id = userCountry.id;
      const response = await reportAPI.listReports(params);
      const reportItems = response.data?.items || response.data || [];
      setReports(reportItems);
      setError(null);
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError(t('reports_page.error_loading'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, [userCountry?.id, filterCountryId, t, i18n.language]);

  const filteredReports = reports.filter(report => {
    // 1. Resolve translated fields safely
    const title = (getTranslated(report.title) || '').toLowerCase();
    const type = (report.report_type || report.type || '').toLowerCase();
    const vis = (report.visibility || '').toLowerCase();
    const stat = (report.status || '').toLowerCase();

    // 2. Check search term
    const matchesSearch = searchTerm === '' ||
      title.includes(searchTerm.toLowerCase()) ||
      type.includes(searchTerm.toLowerCase());

    // 3. Category filters
    const matchesType = filterType === 'all' || type === filterType.toLowerCase();
    const matchesStatus = filterStatus === 'all' || stat === filterStatus.toLowerCase();

    // 4. Visibility logic
    // Admins see all. Others see based on basic visibility or specific mine/org/public filter
    const matchesVisibility = !isObserver || vis !== 'private';

    let matchesVisibilityFilter = true;
    if (filterVisibility === 'mine') {
      matchesVisibilityFilter = String(report.created_by_id) === String(currentUser?.id);
    } else if (filterVisibility === 'public') {
      matchesVisibilityFilter = vis === 'public';
    } else if (filterVisibility === 'organization') {
      matchesVisibilityFilter = vis === 'organization';
    }

    // 5. User & Date filters
    const matchesUserFilter = !filterUserId || String(report.created_by_id) === String(filterUserId);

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
        if (customStartDate) matchesDateTime = matchesDateTime && reportDateObj >= new Date(customStartDate);
        if (customEndDate) {
          const endDay = new Date(customEndDate);
          endDay.setHours(23, 59, 59, 999);
          matchesDateTime = matchesDateTime && reportDateObj <= endDay;
        }
      }
    }

    return matchesSearch && matchesType && matchesStatus && matchesVisibility &&
      matchesVisibilityFilter && matchesUserFilter && matchesDateTime;
  });

  useEffect(() => { setCurrentPage(1); }, [searchTerm, filterType, filterStatus, filterVisibility, filterUserId, dateRangePreset, customStartDate, customEndDate]);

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
        return <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-emerald-100"><MdVerified /> {t('reports_page.status.finished')}</span>;
      case 'processing':
        return <span className="px-3 py-1 bg-amber-50 text-amber-600 text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-amber-100"><MdAccessTime /> {t('reports_page.status.preparing')}</span>;
      case 'failed':
        return <span className="px-3 py-1 bg-red-50 text-red-600 text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-red-100"><MdWarning /> {t('reports_page.status.failed')}</span>;
      default:
        return <span className="px-3 py-1 bg-slate-50 text-muted-foreground text-[9px] font-black uppercase tracking-widest rounded-full border border-slate-100">{t('common.unknown')}</span>;
    }
  };

  const resetFilters = () => {
    setSearchTerm(''); setFilterType('all'); setFilterStatus('all'); setFilterVisibility('all');
    setDateRangePreset('all'); setCustomStartDate(''); setCustomEndDate('');
  };

  const activeFilterCount = [filterType, filterStatus, filterVisibility].filter(v => v !== 'all').length + (dateRangePreset !== 'all' ? 1 : 0);

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 border-2 border-primary/20 rounded-full animate-ping" />
          <div className="absolute inset-0 border-t-2 border-primary rounded-full animate-spin" />
        </div>
        <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">{t('common.loading')}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 lg:space-y-10 pb-12">
      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 animate-visible">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-primary mb-1.5">{t('reports_page.archived_mission', 'Intelligence Archive')}</p>
          <h1 className="text-2xl lg:text-4xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">
            Nature <span className="text-primary italic">{t('reports.title')}</span>
          </h1>
          {userCountry?.name && (
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1.5">
              <MdLocationOn className="text-primary" />
              {t('reports_page.showing_for')} <span className="font-bold text-foreground">{getTranslated(userCountry.name)}</span>
              <a href="/profile" className="text-primary font-bold hover:underline ml-1">{t('reports_page.change_country')}</a>
            </p>
          )}
        </div>
        {(currentUser?.role === 'admin' || currentUser?.role === 'investigator') && (
          <button
            onClick={() => navigate('/reports/new')}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:bg-primary-dark transition-all shrink-0 active:scale-95"
          >
            <MdAdd className="text-lg" />
            {t('reports_page.create_new')}
          </button>
        )}
      </div>

      {/* ── SEARCH + FILTERS BAR (Matching Alerts Style) ────────────────────── */}
      <div className="bg-white border border-border/40 rounded-[2.5rem] p-4 lg:p-6 shadow-sm space-y-6 animate-visible">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
          <div className="relative flex-1">
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-xl" />
            <input
              type="text"
              placeholder={t('reports_page.search_placeholder')}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View Switching */}
            <div className="flex bg-slate-50 rounded-2xl p-1.5 gap-1 border border-border/20 shadow-inner">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white shadow-md text-primary' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <MdGridView className="text-xl" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white shadow-md text-primary' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <MdViewList className="text-xl" />
              </button>
            </div>

            {/* Advanced Filters Toggle */}
            <button
              onClick={() => setShowFilters(v => !v)}
              className={`flex items-center gap-2.5 px-6 py-3.5 rounded-2xl border font-black text-[10px] uppercase tracking-widest transition-all ${showFilters ? 'bg-primary text-white border-primary shadow-xl shadow-primary/20' : 'bg-white text-foreground border-border/60 hover:border-primary/40 hover:bg-slate-50'}`}
            >
              <MdTune className="text-xl" />
              {t('common.filters', 'Filters')}
              {activeFilterCount > 0 && <span className={`flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full text-[9px] font-black ${showFilters ? 'bg-white text-primary' : 'bg-primary text-white'}`}>{activeFilterCount}</span>}
            </button>

            <div className="w-px h-8 bg-border/40 mx-1 hidden sm:block" />

            {/* Reset Button */}
            <button
              onClick={resetFilters}
              disabled={activeFilterCount === 0 && !searchTerm}
              className={`flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 ${activeFilterCount > 0 || searchTerm ? 'bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer' : 'bg-slate-50 text-slate-300 cursor-not-allowed border border-transparent opacity-60'}`}
            >
              <MdRestartAlt className="text-xl" />
              {t('common.reset')}
            </button>
          </div>
        </div>

        {/* ── TIME RANGE BAR ── */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-6 pt-6 border-t border-border/40 group">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/50 mr-4 group-hover:text-primary transition-colors flex items-center gap-2">
              <MdAccessTime className="text-lg" />
              {t('common.date_filter', 'Temporal Reach')}
            </div>
            <div className="flex flex-wrap gap-2 p-1.5 bg-slate-50 rounded-2xl border border-border/30">
              {[
                { id: 'all', label: t('common.all_time', 'Archive') },
                { id: 'today', label: t('common.today', 'Today') },
                { id: '24h', label: '24h' },
                { id: '7d', label: '7d' },
                { id: 'month', label: t('common.this_month', 'Month') },
                { id: 'custom', label: t('common.custom', 'Custom') },
              ].map(btn => (
                <button
                  key={btn.id}
                  onClick={() => setDateRangePreset(btn.id)}
                  className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${dateRangePreset === btn.id ? 'bg-white text-primary shadow-md border-transparent ring-1 ring-black/5' : 'text-muted-foreground hover:bg-white/50 hover:text-foreground border-transparent'}`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {dateRangePreset === 'custom' && (
            <div className="flex items-center gap-3 p-2 bg-white rounded-2xl border border-primary/20 shadow-xl shadow-primary/5 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex flex-col px-3">
                <span className="text-[8px] font-black text-primary uppercase tracking-widest ml-1 mb-1 opacity-50">{t('common.start_date')}</span>
                <input type="date" value={customStartDate} onChange={e => setCustomStartDate(e.target.value)} className="bg-transparent border-none p-0 text-[11px] font-black uppercase focus:ring-0 cursor-pointer text-foreground" />
              </div>
              <div className="w-px h-8 bg-border/40" />
              <div className="flex flex-col px-3">
                <span className="text-[8px] font-black text-primary uppercase tracking-widest ml-1 mb-1 opacity-50">{t('common.end_date')}</span>
                <input type="date" value={customEndDate} onChange={e => setCustomEndDate(e.target.value)} className="bg-transparent border-none p-0 text-[11px] font-black uppercase focus:ring-0 cursor-pointer text-foreground" />
              </div>
            </div>
          )}
        </div>

        {/* ── ADVANCED FILTERS (Collapsible) ── */}
        {showFilters && (
          <div className="pt-6 border-t border-border/40 space-y-6 animate-in slide-in-from-top-4 duration-300">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: t('alerts.alert_type', 'Report Category'), value: filterType, onChange: setFilterType, options: [['all', t('reports_page.filters.all_types')], ['monthly_summary', t('reports_page.filters.monthly')], ['area_analysis', t('reports_page.filters.area')], ['alert_trends', t('reports_page.filters.trends')], ['ecosystem_health', t('reports_page.filters.health')]] },
                { label: t('common.status'), value: filterStatus, onChange: setFilterStatus, options: [['all', t('reports_page.filters.all_status', 'All Status')], ['completed', t('reports_page.status.finished')], ['processing', t('reports_page.status.preparing')], ['failed', t('reports_page.status.failed')]] },
                { label: t('common.visibility'), value: filterVisibility, onChange: setFilterVisibility, options: [['all', t('alerts.search_filter')], ['mine', t('alerts.my_alerts')], ['public', t('common.public')], ['organization', t('alerts.my_organization')]] },
              ].map((sel, i) => (
                <div key={i} className="space-y-2">
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground pl-1">{sel.label}</p>
                  <select value={sel.value} onChange={e => sel.onChange(e.target.value)}
                    className="w-full bg-slate-50 border border-border/30 rounded-xl py-2.5 px-4 text-xs font-bold focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer hover:bg-slate-100 transition-colors">
                    {sel.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── RESULTS + GRID/LIST ───────────────────────────────────────────── */}
      <div className="px-2 pb-2">
        <p className="text-xs font-bold text-muted-foreground">
          {t('alerts.found', 'Found')} <span className="text-foreground font-black text-sm">{filteredReports.length}</span> {t('reports_page.matching_reports', 'intelligence reports')}
        </p>
      </div>

      {filteredReports.length === 0 ? (
        <div className="py-24 text-center bg-white border border-border/40 rounded-[3rem] shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MdOutlineAnalytics className="text-3xl text-muted-foreground/30" />
          </div>
          <h3 className="text-lg font-black text-foreground uppercase tracking-tight">{t('reports_page.no_reports')}</h3>
          <p className="text-sm text-muted-foreground mt-2 font-medium leading-relaxed max-w-sm mx-auto opacity-70">{t('reports_page.no_reports_desc')}</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-visible">
          {paginatedReports.map((report) => (
            <div
              key={report.id}
              onClick={() => navigate(`/reports/${report.id}`)}
              className="group bg-white rounded-[2.5rem] border border-border/50 overflow-hidden hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 cursor-pointer flex flex-col"
            >
              <div className="p-8 flex-1 flex flex-col gap-6">
                <div className="flex justify-between items-start">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 text-primary border border-border/40 flex items-center justify-center text-xl shadow-inner group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                    {getReportTypeIcon(report.type)}
                  </div>
                  {getStatusBadge(report.status)}
                </div>

                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-0.5 bg-slate-50 text-muted-foreground text-[8px] font-black uppercase tracking-widest rounded-md border border-border/30 opacity-70">ID: {report.id}</span>
                  </div>
                  <h3 className="text-base lg:text-lg font-black font-display text-foreground m-0 uppercase tracking-tight group-hover:text-primary transition-colors line-clamp-2 leading-[1.1]">
                    {getTranslated(report.title)}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed font-medium opacity-70 group-hover:opacity-100 transition-opacity">
                    {getTranslated(report.description) === 'null' ? '' : getTranslated(report.description)}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-border/40">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MdAccessTime className="text-sm opacity-50" />
                    <span className="text-[9px] font-black uppercase tracking-widest">{new Date(report.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse opacity-20" />
                </div>
              </div>
              <div className="px-8 pb-6 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <button className="w-full py-3 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-xl shadow-primary/20 flex items-center justify-center gap-2">
                  <MdVisibility className="text-base" /> {t('common.view')}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-border/40 rounded-[2.5rem] overflow-hidden shadow-sm">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-border/40">
                <th className="px-8 py-5 text-left text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('reports_page.intelligence_type', 'Report Type')}</th>
                <th className="px-8 py-5 text-left text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('common.visibility')}</th>
                <th className="px-8 py-5 text-left text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('common.status')}</th>
                <th className="px-8 py-5 text-left text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('common.time')}</th>
                <th className="px-8 py-5 text-right text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {paginatedReports.map(report => (
                <tr key={report.id} onClick={() => navigate(`/reports/${report.id}`)} className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 text-primary border border-border/40 flex items-center justify-center text-lg shadow-inner">{getReportTypeIcon(report.type)}</div>
                      <span className="text-sm font-black text-foreground uppercase tracking-tight group-hover:text-primary transition-colors line-clamp-1">{getTranslated(report.title)}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border ${report.visibility === 'public' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-muted-foreground border-border/50'}`}>
                      {t(`common.${report.visibility}`)}
                    </span>
                  </td>
                  <td className="px-8 py-5">{getStatusBadge(report.status)}</td>
                  <td className="px-8 py-5">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-70">{new Date(report.created_at).toLocaleDateString()}</span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button className="p-2 rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all"><MdVisibility className="text-lg" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center pt-8">
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      )}
    </div>
  );
};

export default Reports;