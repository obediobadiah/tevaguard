import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  MdWarning,
  MdLocationOn,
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
  MdVisibility,
  MdAnchor,
  MdConstruction,
  MdGridView,
  MdViewList,
  MdClose,
  MdTune,
  MdRestartAlt,
  MdAccessTime
} from 'react-icons/md';
import { useTranslation } from 'react-i18next';
import { alertAPI, protectedAreaAPI } from '../../utils/api';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

const Alerts = () => {
  const { currentUser, userCountry } = useAuth();
  const { showToast } = useToast();
  const { t, i18n } = useTranslation();
  const role = currentUser?.role || 'observer';
  const isObserver = role === 'observer';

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

  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialUserId = queryParams.get('user_id');
  const initialCountryId = queryParams.get('country_id');

  const [alerts, setAlerts] = useState([]);
  const [totalAlertsCount, setTotalAlertsCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [alertToDelete, setAlertToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterArea, setFilterArea] = useState('all');
  const [dateRangePreset, setDateRangePreset] = useState('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [filterVisibility, setFilterVisibility] = useState('all');
  const [filterUserId] = useState(initialUserId || null);
  const [filterCountryId] = useState(initialCountryId || null);
  const [protectedAreas, setProtectedAreas] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  // Server-side pagination: how many items we have loaded so far
  const [serverSkip, setServerSkip] = useState(0);
  const SERVER_BATCH = 1000;  // items fetched per server request
  const itemsPerPage = 9;     // items shown per UI page

  // Fetch initial batch of 1000 alerts on mount / country change
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);
        setServerSkip(0);
        const params = { limit: SERVER_BATCH, skip: 0 };
        if (filterCountryId) {
          params.country_id = filterCountryId;
        } else if (userCountry?.id && currentUser?.role !== 'admin') {
          params.country_id = userCountry.id;
        }
        const [alertsResponse, areasResponse] = await Promise.all([
          alertAPI.getAlerts(params),
          protectedAreaAPI.getGeoJSON()
        ]);

        const alertItems = alertsResponse.data?.items || alertsResponse.data || [];
        const sortedAlerts = [...alertItems].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        setAlerts(sortedAlerts);
        setTotalAlertsCount(alertsResponse.data?.total_count || sortedAlerts.length);
        if (areasResponse.data?.features) setProtectedAreas(areasResponse.data.features);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching alerts:', err);
        setError(t('alerts_page.error_loading'));
        setLoading(false);
      }
    };
    fetchAlerts();
  }, [userCountry?.id, filterCountryId, t]);

  // Auto-load next server batch when the user pages close to the loaded limit
  useEffect(() => {
    const uiPageStart = (currentPage - 1) * itemsPerPage;
    const loaded = alerts.length;
    const hasMore = loaded < totalAlertsCount;
    if (hasMore && uiPageStart >= loaded - itemsPerPage * 3 && !loadingMore) {
      const fetchMore = async () => {
        try {
          setLoadingMore(true);
          const nextSkip = serverSkip + SERVER_BATCH;
          const params = { limit: SERVER_BATCH, skip: nextSkip };
          if (filterCountryId) params.country_id = filterCountryId;
          else if (userCountry?.id && currentUser?.role !== 'admin') params.country_id = userCountry.id;
          const res = await alertAPI.getAlerts(params);
          const newItems = res.data?.items || res.data || [];
          if (newItems.length > 0) {
            setAlerts(prev => [...prev, ...newItems]);
            setServerSkip(nextSkip);
          }
        } catch (err) {
          console.error('Error loading more alerts:', err);
        } finally {
          setLoadingMore(false);
        }
      };
      fetchMore();
    }
  }, [currentPage, alerts.length, totalAlertsCount, loadingMore]);

  const filteredAlerts = alerts.filter(alert => {
    const desc = (getTranslated(alert.description) || '').toLowerCase();
    const locName = (getTranslated(alert.location_name) || '').toLowerCase();
    const region = (alert.region || '').toLowerCase();
    const vis = (alert.visibility || '').toLowerCase();
    const stat = (alert.status || '').toLowerCase();
    const sevValue = (alert.severity || '').toLowerCase();

    const matchesSearch = searchTerm === '' ||
      desc.includes(searchTerm.toLowerCase()) ||
      locName.includes(searchTerm.toLowerCase()) ||
      region.includes(searchTerm.toLowerCase());

    const matchesType = filterType === 'all' || alert.type === filterType;
    const matchesStatus = filterStatus === 'all' || stat === filterStatus.toLowerCase();
    const matchesSeverity = filterSeverity === 'all' || sevValue === filterSeverity.toLowerCase();

    const matchesArea = filterArea === 'all' ||
      (alert.region || alert.location_name || '').toLowerCase().includes(filterArea.toLowerCase());

    let matchesDateTime = true;
    if (dateRangePreset !== 'all') {
      const alertDateObj = new Date(alert.timestamp || alert.created_at);
      const now = new Date();
      if (dateRangePreset === 'today') {
        matchesDateTime = alertDateObj.toDateString() === now.toDateString();
      } else if (dateRangePreset === '24h') {
        matchesDateTime = (now - alertDateObj) <= 24 * 60 * 60 * 1000;
      } else if (dateRangePreset === '7d') {
        matchesDateTime = (now - alertDateObj) <= 7 * 24 * 60 * 60 * 1000;
      } else if (dateRangePreset === 'month') {
        matchesDateTime = alertDateObj.getMonth() === now.getMonth() && alertDateObj.getFullYear() === now.getFullYear();
      } else if (dateRangePreset === 'year') {
        matchesDateTime = alertDateObj.getFullYear() === now.getFullYear();
      } else if (dateRangePreset === 'custom') {
        if (customStartDate) matchesDateTime = matchesDateTime && alertDateObj >= new Date(customStartDate);
        if (customEndDate) {
          const endDay = new Date(customEndDate);
          endDay.setHours(23, 59, 59, 999);
          matchesDateTime = matchesDateTime && alertDateObj <= endDay;
        }
      }
    }

    const matchesVisibility = !isObserver || vis !== 'private';

    let matchesVisibilityFilter = true;
    if (filterVisibility === 'mine') {
      matchesVisibilityFilter = String(alert.owner_id) === String(currentUser?.id);
    } else if (filterVisibility === 'public') {
      matchesVisibilityFilter = vis === 'public';
    } else if (filterVisibility === 'organization') {
      matchesVisibilityFilter = vis === 'organization';
    }

    const matchesUserFilter = !filterUserId || String(alert.owner_id) === String(filterUserId);

    return matchesSearch && matchesType && matchesStatus && matchesSeverity &&
      matchesArea && matchesDateTime && matchesVisibility &&
      matchesVisibilityFilter && matchesUserFilter;
  });

  useEffect(() => { setCurrentPage(1); }, [searchTerm, filterType, filterStatus, filterSeverity, filterArea, dateRangePreset, customStartDate, customEndDate, filterVisibility, filterUserId]);

  const totalPages = Math.ceil(filteredAlerts.length / itemsPerPage);
  const paginatedAlerts = filteredAlerts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const TYPE_META = {
    fire: { icon: <MdLocalFireDepartment />, color: '#ef4444', bg: '#fef2f2', label: 'Fire' },
    deforestation: { icon: <MdOutlineForest />, color: '#f59e0b', bg: '#fffbeb', label: 'Deforestation' },
    pollution: { icon: <MdWater />, color: '#0ea5e9', bg: '#f0f9ff', label: 'Pollution' },
    // poaching: { icon: <MdPets />, color: '#a855f7', bg: '#faf5ff', label: 'Poaching' },
    mining: { icon: <MdConstruction />, color: '#f97316', bg: '#fff7ed', label: 'Mining' },
    inland_fishing_risk: { icon: <MdAnchor />, color: '#6366f1', bg: '#eef2ff', label: 'Inland Fishing' },
    fishing: { icon: <MdAnchor />, color: '#14b8a6', bg: '#f0fdfa', label: 'Fishing' },
  };

  const getTypeMeta = (type) => TYPE_META[type] || { icon: <MdWarning />, color: '#94a3b8', bg: '#f8fafc', label: type };

  const SEVERITY_META = {
    high: { dot: '#ef4444', label: 'High' },
    medium: { dot: '#f59e0b', label: 'Medium' },
    low: { dot: '#22c55e', label: 'Low' },
  };

  const STATUS_META = {
    active: { color: '#ef4444', bg: '#fef2f2', label: t('common.active') },
    investigating: { color: '#f59e0b', bg: '#fffbeb', label: t('common.investigating') },
    verified: { color: '#3b82f6', bg: '#eff6ff', label: t('common.verified') },
    resolved: { color: '#22c55e', bg: '#f0fdf4', label: t('common.resolved') },
  };

  const getStatusBadge = (status) => {
    const m = STATUS_META[status] || { color: '#94a3b8', bg: '#f8fafc', label: status };
    return (
      <span style={{ background: m.bg, color: m.color }} className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest inline-flex items-center gap-1.5">
        <span style={{ background: m.color }} className="w-1.5 h-1.5 rounded-full inline-block" />
        {m.label}
      </span>
    );
  };

  const handleEditAlert = (id) => navigate(`/alerts/edit/${id}`);
  const handleDeleteAlert = (id) => { setAlertToDelete(id); setIsDeleting(true); };
  const confirmDelete = async () => {
    if (!alertToDelete) return;
    try {
      await alertAPI.deleteAlert(alertToDelete);
      setAlerts(prev => prev.filter(a => a.id !== alertToDelete));
      showToast(t('alerts_page.deleted_success'), 'success');
    } catch (err) {
      showToast(t('alerts_page.deleted_error'), 'error');
    } finally {
      setIsDeleting(false);
      setAlertToDelete(null);
    }
  };

  const resetFilters = () => {
    setSearchTerm(''); setFilterType('all'); setFilterStatus('all');
    setFilterSeverity('all'); setFilterArea('all'); setDateRangePreset('all');
    setCustomStartDate(''); setCustomEndDate(''); setFilterVisibility('all');
  };

  const activeFilterCount = [filterType, filterStatus, filterSeverity, filterArea, filterVisibility].filter(v => v !== 'all').length + (dateRangePreset !== 'all' ? 1 : 0);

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
    <div className="space-y-6 lg:space-y-8 pb-20">

      {/* ── PAGE HEADER ───────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-visible">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-primary mb-1.5">{t('alerts.active_alerts')}</p>
          <h1 className="text-2xl lg:text-4xl font-black font-display text-foreground tracking-tight m-0 leading-tight">
            {t('alerts.title_main')} <span className="text-primary">{t('alerts.title_sub')}</span>
          </h1>
          {userCountry?.name && (
            <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
              <MdLocationOn className="text-primary" />
              {t('alerts.showing_alerts_for')} <span className="font-bold text-foreground">{getTranslated(userCountry.name)}</span>
              <a href="/profile" className="text-primary font-bold hover:underline ml-1">{t('alerts.change_country')}</a>
            </p>
          )}
        </div>
        {(currentUser?.role === 'admin' || currentUser?.role === 'investigator') && (
          <button
            onClick={() => navigate('/alerts/new')}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:bg-primary-dark transition-all shrink-0 active:scale-95"
          >
            <MdAdd className="text-lg" />
            {t('alerts.new_alert')}
          </button>
        )}
      </div>

      {/* ── STAT STRIP ────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 animate-visible">
        {[
          { type: 'fire', label: t('alerts.fires') },
          { type: 'deforestation', label: t('alerts.deforestation') },
          { type: 'pollution', label: t('alerts.pollution') },
          { type: 'mining', label: t('alerts.mining') },
          // { type: 'poaching', label: t('alerts.poaching', 'Poaching') },
          { type: 'inland_fishing_risk', label: t('alerts.inland_fishing') },
          { type: 'fishing', label: t('alerts.coastal_fishing') },
        ].map((stat) => {
          const meta = getTypeMeta(stat.type);
          const count = filteredAlerts.filter(a => a.type === stat.type).length;
          return (
            <button
              key={stat.type}
              onClick={() => setFilterType(filterType === stat.type ? 'all' : stat.type)}
              className={`p-4 bg-white rounded-2xl border transition-all duration-300 text-left group ${filterType === stat.type ? 'border-primary shadow-lg shadow-primary/10 -translate-y-1' : 'border-border/50 hover:border-border hover:-translate-y-0.5'}`}
            >
              <div style={{ color: meta.color, background: meta.bg }} className="w-9 h-9 rounded-xl flex items-center justify-center text-lg mb-4 transition-transform group-hover:scale-110">
                {meta.icon}
              </div>
              <div className="text-2xl font-black text-foreground tracking-tighter mb-1">{count.toString().padStart(2, '0')}</div>
              <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">{stat.label}</div>
            </button>
          );
        })}
      </div>

      {/* ── SEARCH + FILTERS BAR ──────────────────────────────────────────────── */}
      <div className="bg-white border border-border/40 rounded-[2rem] p-4 lg:p-6 shadow-sm space-y-6 animate-visible">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-xl transition-colors group-focus-within:text-primary" />
            <input
              type="text"
              placeholder={t('alerts.search_placeholder')}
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
            <div className="flex items-center gap-3 p-2 bg-white rounded-2xl border border-primary/20 shadow-xl shadow-primary/5 animate-in fade-in zoom-in-95 duration-300">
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
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: t('alerts.alert_type'), value: filterType, onChange: setFilterType, options: [['all', t('alerts.all_types')], ['fire', t('alerts.fire')], ['deforestation', t('alerts.deforestation')], ['pollution', t('alerts.pollution')], ['mining', t('alerts.mining')], ['inland_fishing_risk', t('alerts.inland_fishing')], ['fishing', t('alerts.coastal_fishing')]] },
                { label: t('alerts.priority'), value: filterSeverity, onChange: setFilterSeverity, options: [['all', t('alerts.all_severity')], ['high', t('common.high')], ['medium', t('common.medium')], ['low', t('common.low')]] },
                { label: t('common.status'), value: filterStatus, onChange: setFilterStatus, options: [['all', t('alerts.all_status')], ['active', t('common.active')], ['investigating', t('common.investigating')], ['verified', t('common.verified')], ['resolved', t('common.resolved')]] },
                { label: t('common.visibility', 'Visibility'), value: filterVisibility, onChange: setFilterVisibility, options: [['all', t('alerts.search_filter')], ['mine', t('alerts.my_alerts')], ['public', t('common.public')], ['organization', t('alerts.my_organization')]] },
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

      {/* ── RESULTS + GRID ───────────────────────────────────────────────────── */}
      <div className="px-2">
        <p className="text-xs font-bold text-muted-foreground">
          {t('alerts.found', 'Found')} <span className="text-foreground font-black text-sm">{filteredAlerts.length}</span> {t('alerts.matching_alerts', 'matching alerts')}
        </p>
      </div>

      {filteredAlerts.length === 0 ? (
        <div className="py-24 text-center bg-white border border-border/40 rounded-[2.5rem] shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <MdNotificationsActive className="text-3xl text-muted-foreground/30" />
          </div>
          <h3 className="text-lg font-black text-foreground uppercase tracking-tight">{t('alerts.no_alerts_found')}</h3>
          <p className="text-sm text-muted-foreground mt-2 font-medium">{t('alerts.no_alerts_desc')}</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {paginatedAlerts.map((alert) => {
            const meta = getTypeMeta(alert.type);
            const sev = SEVERITY_META[alert.severity] || { dot: '#94a3b8', label: alert.severity };
            return (
              <div
                key={alert.id}
                className="group bg-white border border-border/50 rounded-[2rem] overflow-hidden hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 flex flex-col"
              >
                <div style={{ background: meta.color }} className="h-1 w-full opacity-50" />
                <div className="p-8 flex-1 flex flex-col gap-6">
                  <div className="flex items-start justify-between">
                    <div style={{ background: meta.bg, color: meta.color }} className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                      {meta.icon}
                    </div>
                    {getStatusBadge(alert.status)}
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-foreground uppercase tracking-tight group-hover:text-primary transition-colors line-clamp-1 m-0">
                      {t(`alerts.${alert.type}`, { defaultValue: meta.label })} {t('alerts.alert_suffix', 'Alert')}
                    </h3>
                    <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                      <MdLocationOn className="text-primary" />
                      <span className="text-[10px] font-black uppercase tracking-[0.1em] truncate">
                        {getTranslated(alert.location_name) || getTranslated(alert.region) || t('common.location_unknown')}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex-1 font-medium opacity-80 group-hover:opacity-100 transition-opacity">
                    "{getTranslated(alert.description) || '—'}"
                  </p>
                  <div className="flex items-center justify-between pt-5 border-t border-border/40">
                    <div className="flex items-center gap-2">
                      <span style={{ background: sev.dot }} className="w-2 h-2 rounded-full" />
                      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{sev.label} {t('alerts.priority')}</span>
                    </div>
                    <span className="text-[9px] font-bold text-muted-foreground">{new Date(alert.timestamp).toLocaleDateString(i18n.language)}</span>
                  </div>
                </div>
                <div className="px-8 pb-6 flex items-center gap-3" onClick={e => e.stopPropagation()}>
                  <button onClick={() => navigate(`/alerts/${alert.id}`)} className="flex-1 py-3 bg-slate-50 text-foreground text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2">
                    <MdVisibility className="text-base" /> {t('common.view')}
                  </button>
                  {(currentUser?.role?.toLowerCase() === 'admin' || (currentUser?.role?.toLowerCase() === 'investigator' && alert.owner_id == currentUser?.id)) && (
                    <>
                      <button onClick={() => handleEditAlert(alert.id)} className="p-3 bg-slate-50 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all"><MdEdit /></button>
                      <button onClick={() => handleDeleteAlert(alert.id)} className="p-3 bg-slate-50 rounded-xl text-muted-foreground hover:bg-red-50 hover:text-red-500 transition-all"><MdDelete /></button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ── LIST VIEW ─────────────────────────────────────────────────────── */
        <div className="bg-white border border-border/40 rounded-[2rem] overflow-hidden shadow-sm">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-border/40">
                <th className="px-8 py-5 text-left text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('alerts.alert_type')}</th>
                <th className="px-8 py-5 text-left text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('alerts.priority')}</th>
                <th className="px-8 py-5 text-left text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('common.location')}</th>
                <th className="px-8 py-5 text-left text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('common.status')}</th>
                <th className="px-8 py-5 text-right text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {paginatedAlerts.map(alert => {
                const meta = getTypeMeta(alert.type);
                const sev = SEVERITY_META[alert.severity] || { dot: '#94a3b8', label: alert.severity };
                return (
                  <tr key={alert.id} onClick={() => navigate(`/alerts/${alert.id}`)} className="hover:bg-slate-50/50 transition-colors group cursor-pointer">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div style={{ background: meta.bg, color: meta.color }} className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0">{meta.icon}</div>
                        <span className="text-sm font-black text-foreground uppercase tracking-tight group-hover:text-primary transition-colors">{t(`alerts.${alert.type}`, { defaultValue: meta.label })}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5"><div className="flex items-center gap-2"><span style={{ background: sev.dot }} className="w-2 h-2 rounded-full" /><span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{sev.label}</span></div></td>
                    <td className="px-8 py-5"><div className="flex items-center gap-2 text-muted-foreground"><MdLocationOn className="text-primary" /><span className="text-xs font-bold uppercase tracking-wider">{getTranslated(alert.location_name) || getTranslated(alert.region) || 'Unknown'}</span></div></td>
                    <td className="px-8 py-5">{getStatusBadge(alert.status)}</td>
                    <td className="px-8 py-5">
                      <div className="flex items-center justify-end gap-2" onClick={e => e.stopPropagation()}>
                        <button onClick={() => navigate(`/alerts/${alert.id}`)} className="p-2 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all"><MdVisibility /></button>
                        {(currentUser?.role?.toLowerCase() === 'admin' || (currentUser?.role?.toLowerCase() === 'investigator' && alert.owner_id == currentUser?.id)) && (
                          <>
                            <button onClick={() => handleEditAlert(alert.id)} className="p-2 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all"><MdEdit /></button>
                            <button onClick={() => handleDeleteAlert(alert.id)} className="p-2 rounded-xl text-muted-foreground hover:bg-red-50 hover:text-red-500 transition-all"><MdDelete /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ── PAGINATION ────────────────────────────────────────────────────────── */}
      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />

      {/* ── DELETE MODAL ──────────────────────────────────────────────────────── */}
      {isDeleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl space-y-8 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 text-3xl mx-auto shadow-inner"><MdWarning /></div>
            <div className="text-center">
              <h3 className="text-2xl font-black text-foreground uppercase tracking-tight">{t('alerts.delete_title')}</h3>
              <p className="text-sm text-muted-foreground mt-3 font-medium leading-relaxed">{t('alerts.delete_confirm_prefix')} <strong className="text-red-500">{t('common.permanently_delete')}</strong> {t('alerts.delete_confirm_suffix')}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => { setIsDeleting(false); setAlertToDelete(null); }} className="py-4 rounded-xl border border-border text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all">{t('common.cancel')}</button>
              <button onClick={confirmDelete} className="py-4 rounded-xl bg-red-500 text-white text-xs font-black uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg shadow-red-200">{t('common.delete_confirm')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Alerts;