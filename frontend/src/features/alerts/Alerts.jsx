import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
  MdVisibility,
  MdAnchor,
  MdConstruction,
  MdGridView,
  MdViewList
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
  const isAdmin = role === 'admin';

  // Helper for localized fields (JSONB or string)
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
  const [alerts, setAlerts] = useState([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [alertToDelete, setAlertToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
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

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialUserId = queryParams.get('user_id');
  const initialCountryId = queryParams.get('country_id');
  const [filterUserId, setFilterUserId] = useState(initialUserId || null);
  const [filterCountryId, setFilterCountryId] = useState(initialCountryId || null);
  const [protectedAreas, setProtectedAreas] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);
        // Pass user's country automatically to scope the theater, but allow URL override
        // Admins can see all alerts unless they explicitly filter by country
        const params = {};
        if (filterCountryId) {
          params.country_id = filterCountryId;
        } else if (userCountry?.id && currentUser?.role !== 'admin') {
          params.country_id = userCountry.id;
        }
        const [alertsResponse, areasResponse] = await Promise.all([
          alertAPI.getAlerts(params),
          protectedAreaAPI.getGeoJSON()
        ]);
        const sortedAlerts = (alertsResponse.data || []).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        setAlerts(sortedAlerts);
        if (areasResponse.data && areasResponse.data.features) {
          setProtectedAreas(areasResponse.data.features);
        }
        setLoading(false);
      } catch (err) {
        console.error('Error fetching alerts:', err);
        setError(t('alerts_page.error_loading'));
        setLoading(false);
      }
    };
    fetchAlerts();
  }, [userCountry?.id, filterCountryId, t]);

  const filteredAlerts = alerts.filter(alert => {
    const desc = getTranslated(alert.description).toLowerCase();
    const locName = getTranslated(alert.location_name).toLowerCase();
    const region = (alert.region || '').toLowerCase();

    const matchesSearch = searchTerm === '' ||
      desc.includes(searchTerm.toLowerCase()) ||
      locName.includes(searchTerm.toLowerCase()) ||
      region.includes(searchTerm.toLowerCase());

    const matchesType = filterType === 'all' || alert.type === filterType;
    const matchesStatus = filterStatus === 'all' || alert.status === filterStatus;
    const matchesSeverity = filterSeverity === 'all' || alert.severity === filterSeverity;
    const matchesArea = filterArea === 'all' || (alert.region || alert.location_name || '').toLowerCase().includes(filterArea.toLowerCase());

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
        if (customStartDate) {
          matchesDateTime = matchesDateTime && alertDateObj >= new Date(customStartDate);
        }
        if (customEndDate) {
          const endDay = new Date(customEndDate);
          endDay.setHours(23, 59, 59, 999);
          matchesDateTime = matchesDateTime && alertDateObj <= endDay;
        }
      }
    }

    const matchesVisibility = !isObserver || alert.visibility !== 'private';

    let matchesVisibilityFilter = true;
    if (filterVisibility === 'mine') {
      matchesVisibilityFilter = alert.owner_id == currentUser?.id;
    } else if (filterVisibility === 'public') {
      matchesVisibilityFilter = alert.visibility === 'public';
    } else if (filterVisibility === 'organization') {
      matchesVisibilityFilter = alert.visibility === 'organization';
    }

    const matchesUserFilter = !filterUserId || alert.owner_id == filterUserId;

    return matchesSearch && matchesType && matchesStatus && matchesSeverity && matchesArea && matchesDateTime && matchesVisibility && matchesVisibilityFilter && matchesUserFilter;
  });

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterStatus, filterSeverity, filterArea, dateRangePreset, customStartDate, customEndDate, filterVisibility, filterUserId]);

  const totalPages = Math.ceil(filteredAlerts.length / itemsPerPage);
  const paginatedAlerts = filteredAlerts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getAlertTypeIcon = (type, size = 'normal') => {
    const className = size === 'large' ? 'text-4xl' : '';
    switch (type) {
      case 'fire': return <MdLocalFireDepartment className={`text-error ${className}`} />;
      case 'deforestation': return <MdOutlineForest className={`text-warning ${className}`} />;
      case 'pollution': return <MdWater className={`text-info ${className}`} />;
      case 'poaching': return <MdPets className={`text-secondary ${className}`} />;
      case 'mining': return <MdConstruction className={`text-error ${className}`} />;
      case 'inland_fishing_risk': return <MdAnchor className={`text-purple-500 ${className}`} />;
      case 'fishing': return <MdAnchor className={`text-primary ${className}`} />;
      default: return <MdWarning className={`text-warning ${className}`} />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="px-3 py-1 bg-error/10 text-error text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-error/10"><MdNotificationsActive /> {t('common.active')}</span>;
      case 'investigating':
        return <span className="px-3 py-1 bg-warning/10 text-warning text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-warning/10"><MdInfo /> {t('common.investigating')}</span>;
      case 'verified':
        return <span className="px-3 py-1 bg-info/10 text-info text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-info/10"><MdCheckCircle /> {t('common.verified')}</span>;
      case 'resolved':
        return <span className="px-3 py-1 bg-success/10 text-success text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5 border border-success/10"><MdCheckCircle /> {t('common.resolved')}</span>;
      default:
        return <span className="px-3 py-1 bg-muted text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-full">{t('common.unknown')}</span>;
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
    setAlertToDelete(id);
    setIsDeleting(true);
  };

  const confirmDelete = async () => {
    if (!alertToDelete) return;
    try {
      await alertAPI.deleteAlert(alertToDelete);
      setAlerts(prev => prev.filter(a => a.id !== alertToDelete));
      showToast(t('alerts_page.deleted_success'), "success");
    } catch (err) {
      console.error('Failed to delete alert', err);
      showToast(t('alerts_page.deleted_error'), "error");
    } finally {
      setIsDeleting(false);
      setAlertToDelete(null);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await alertAPI.updateAlertStatus(id, { status: newStatus });
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    } catch (err) {
      console.error('Failed to update status', err);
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
            <div className="absolute inset-3 border-r-[3px] border-secondary border-t-transparent border-b-transparent border-l-transparent rounded-full animate-reverse-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <MdNotificationsActive className="text-3xl text-primary animate-pulse-soft" />
            </div>
          </div>
          <div className="text-center group">
            <h3 className="text-xl font-black font-display text-foreground m-0 uppercase tracking-tight">{t('common.loading')}</h3>
            <div className="flex items-center justify-center gap-2 mt-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0s' }}></span>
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
      <div className="flex flex-col justify-center items-center h-96 space-y-4 animate-visible text-error">
        <MdWarning className="text-5xl" />
        <span className="text-xs font-black uppercase tracking-widest">{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 lg:space-y-12 pb-20 relative">
      {/* Background Accents */}
      <div className="absolute top-[-10%] right-[5%] w-[45%] h-[45%] bg-error/8 rounded-full blur-[120px] pointer-events-none animate-pulse-soft"></div>
      <div className="absolute bottom-[2%] left-[-5%] w-[35%] h-[35%] bg-warning/6 rounded-full blur-[120px] pointer-events-none animate-pulse-soft" style={{ animationDelay: '2s' }}></div>

      {/* Country Scope Banner */}
      {userCountry?.name && (
        <div className="flex items-center justify-between px-6 py-3 rounded-2xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 text-sm">
          <div className="flex items-center gap-3">
            <MdLocationOn className="text-primary text-xl" />
            <span className="font-bold text-foreground">
              {t('alerts.showing_alerts_for')} <span className="text-primary font-black">{getTranslated(userCountry.name)}</span>
            </span>
          </div>
          <a
            href="/profile"
            className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline"
          >
            {t('alerts.change_country')} →
          </a>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative z-10">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-1.5 h-6 lg:h-8 bg-error rounded-full"></div>
            <p className="text-xs lg:text-sm font-black uppercase tracking-wider text-error">{t('alerts.active_alerts')}</p>
          </div>
          <h1 className="text-3xl lg:text-5xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-tight">
            {t('alerts.title_main')} <span className="text-error italic">{t('alerts.title_sub')}</span>
          </h1>
          <p className="text-muted-foreground mt-2 font-medium text-sm">{t('alerts.subtitle')}</p>
        </div>
        <div className="flex gap-3 lg:gap-4 w-full lg:w-auto flex-col sm:flex-row">
          {(currentUser?.role === 'admin' || (currentUser?.role === 'investigator')) && (
            <button
              onClick={() => navigate('/alerts/new')}
              className="flex items-center justify-center gap-2 px-6 lg:px-8 py-3 lg:py-4 rounded-[1.5rem] lg:rounded-2xl bg-error text-white hover:bg-error-dark shadow-lg shadow-error/20 hover:shadow-xl hover:shadow-error/30 transition-all font-black text-xs uppercase tracking-wider group"
            >
              <MdAdd className="text-lg group-hover:rotate-90 transition-transform duration-500" />
              {t('alerts.new_alert')}
            </button>
          )}
        </div>
      </div>

      {/* Alert Type Summary - Enhanced Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 lg:gap-6">
        {[
          { type: 'fire', label: t('alerts.fires'), icon: <MdLocalFireDepartment />, color: 'text-error', bg: 'bg-error/10', borderColor: 'border-error/20' },
          { type: 'deforestation', label: t('alerts.deforestation'), icon: <MdOutlineForest />, color: 'text-warning', bg: 'bg-warning/10', borderColor: 'border-warning/20' },
          { type: 'pollution', label: t('alerts.pollution'), icon: <MdWater />, color: 'text-info', bg: 'bg-info/10', borderColor: 'border-info/20' },
          { type: 'mining', label: t('alerts.mining'), icon: <MdConstruction />, color: 'text-error', bg: 'bg-error/10', borderColor: 'border-error/20' },
          { type: 'inland_fishing_risk', label: t('alerts.inland_fishing'), icon: <MdAnchor />, color: 'text-purple-500', bg: 'bg-purple-500/10', borderColor: 'border-purple-500/20' },
          { type: 'fishing', label: t('alerts.coastal_fishing'), icon: <MdAnchor />, color: 'text-primary', bg: 'bg-primary/10', borderColor: 'border-primary/20' },
        ].map((stat, idx) => {
          const count = filteredAlerts.filter(a => a.type === stat.type && a.status !== 'resolved').length;
          const activeCount = filteredAlerts.filter(a => a.type === stat.type && a.status === 'active').length;

          return (
            <div key={idx} className="group relative h-full p-6 lg:p-8 bg-gradient-to-br from-white to-slate-50 hover:from-slate-50 hover:to-white rounded-[1.75rem] lg:rounded-[2.25rem] border border-white hover:border-slate-200 shadow-lg hover:shadow-xl transition-all duration-500 overflow-hidden cursor-pointer hover:-translate-y-1">
              <div className="relative z-10 flex flex-col h-full">
                {/* Icon and Active Count */}
                <div className="flex justify-between items-start mb-6">
                  <div className={`w-14 h-14 lg:w-16 lg:h-16 rounded-2xl lg:rounded-3xl flex items-center justify-center text-2xl lg:text-3xl shadow-lg group-hover:scale-110 transition-transform duration-300 ${stat.bg} ${stat.color}`}>
                    {stat.icon}
                  </div>
                </div>

                {/* Label and Total Count */}
                <div className="flex-grow">
                  <p className="text-xs lg:text-sm font-bold text-muted-foreground mb-2 opacity-70 group-hover:text-primary transition-colors uppercase tracking-wider">{stat.label}</p>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-3xl lg:text-4xl font-black font-display text-foreground tracking-tight m-0 group-hover:text-primary transition-colors">{count.toString().padStart(2, '0')}</h3>
                    <span className="text-xs font-bold text-muted-foreground opacity-40">{t('common.total')}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Enhanced Filter Section */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-error via-warning to-error rounded-[2.5rem] opacity-0 group-hover:opacity-5 blur-lg transition-all duration-700"></div>
        <div className="relative space-y-5 p-6 lg:p-8 bg-white rounded-[2rem] lg:rounded-[2.5rem] border border-border/10 shadow-lg">
          {/* Search Bar */}
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-center">
            <div className="relative flex-1 group w-full lg:w-auto">
              <MdSearch className="absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 text-muted-foreground text-lg lg:text-xl group-focus-within:text-error transition-colors" />
              <input
                type="text"
                placeholder={t('alerts.search_placeholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 hover:bg-white border-none rounded-[1.5rem] lg:rounded-2xl py-3.5 lg:py-4.5 pl-12 lg:pl-14 pr-6 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold transition-all placeholder:opacity-60"
              />
            </div>

            <div className="flex gap-2 w-full lg:w-auto">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 lg:p-4 rounded-[1.5rem] lg:rounded-2xl border flex items-center justify-center transition-all flex-1 lg:flex-none ${viewMode === 'grid' ? 'bg-primary text-white border-primary shadow-lg shadow-error/20' : 'bg-slate-50 text-muted-foreground border-transparent hover:border-border/30'
                  }`}
                title={t('common.grid', 'Grid')}
              >
                <MdGridView className="text-xl" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 lg:p-4 rounded-[1.5rem] lg:rounded-2xl border flex items-center justify-center transition-all flex-1 lg:flex-none ${viewMode === 'list' ? 'bg-primary text-white border-primary shadow-lg shadow-error/20' : 'bg-slate-50 text-muted-foreground border-transparent hover:border-border/30'
                  }`}
                title={t('common.list', 'List')}
              >
                <MdViewList className="text-xl" />
              </button>
            </div>
          </div>

          {/* Filter Row 1 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 lg:gap-4">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
            >
              <option value="all">{t('alerts.all_types')}</option>
              <option value="fire">{t('alerts.fire')}</option>
              <option value="deforestation">{t('alerts.deforestation')}</option>
              <option value="pollution">{t('alerts.pollution')}</option>
              <option value="mining">{t('alerts.mining')}</option>
              <option value="inland_fishing_risk">{t('alerts.inland_fishing')}</option>
              <option value="fishing">{t('alerts.coastal_fishing')}</option>
            </select>

            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
            >
              <option value="all">{t('alerts.all_severity')}</option>
              <option value="high">{t('common.high')}</option>
              <option value="medium">{t('common.medium')}</option>
              <option value="low">{t('common.low')}</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
            >
              <option value="all">{t('alerts.all_status')}</option>
              <option value="active">{t('common.active')}</option>
              <option value="investigating">{t('common.investigating')}</option>
              <option value="verified">{t('common.verified')}</option>
              <option value="resolved">{t('common.resolved')}</option>
            </select>

            <select
              value={filterArea}
              onChange={(e) => setFilterArea(e.target.value)}
              className="bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
            >
              <option value="all">{t('alerts.all_areas')}</option>
              {protectedAreas.map((feature, i) => (
                <option key={i} value={feature.properties.name}>{getTranslated(feature.properties.name)}</option>
              ))}
            </select>

            <select
              value={filterVisibility}
              onChange={(e) => setFilterVisibility(e.target.value)}
              className="bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
            >
              <option value="all">{t('alerts.search_filter')}</option>
              <option value="mine">{t('alerts.my_alerts')}</option>
              <option value="public">{t('common.public')}</option>
              <option value="organization">{t('alerts.my_organization')}</option>
            </select>

            <button
              onClick={() => { setSearchTerm(''); setFilterType('all'); setFilterStatus('all'); setFilterSeverity('all'); setFilterArea('all'); setDateRangePreset('all'); setCustomStartDate(''); setCustomEndDate(''); setFilterVisibility('all'); }}
              className="bg-error hover:bg-error-dark text-white rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 text-xs lg:text-sm font-black uppercase tracking-wider transition-all"
            >
              {t('common.reset')}
            </button>
          </div>

          {/* Filter Row 2: Date Filters */}
          <div className="flex flex-wrap items-center gap-2 lg:gap-3 pt-4 border-t border-border/30 mt-4">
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
                <input type="date" value={customStartDate} onChange={e => setCustomStartDate(e.target.value)} className="bg-slate-50 border border-border/50 rounded-lg px-2 py-1.5 text-[10px] font-bold focus:ring-primary/30" title="Start Date" />
                <span className="text-muted-foreground text-[10px]">-</span>
                <input type="date" value={customEndDate} onChange={e => setCustomEndDate(e.target.value)} className="bg-slate-50 border border-border/50 rounded-lg px-2 py-1.5 text-[10px] font-bold focus:ring-primary/30" title="End Date" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Alerts Grid */}
      {filteredAlerts.length === 0 ? (
        <div className="py-24 lg:py-32 text-center animate-visible">
          <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner overflow-hidden relative">
            <div className="absolute inset-0 bg-primary/5 animate-ping"></div>
            <MdNotificationsActive className="text-4xl text-muted-foreground/30 relative z-10" />
          </div>
          <h3 className="text-xl lg:text-2xl font-black uppercase tracking-widest text-foreground m-0">{t('alerts.no_alerts_found')}</h3>
          <p className="text-muted-foreground mt-3 font-medium text-sm lg:text-base italic">{t('alerts.no_alerts_desc')}</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-10 animate-visible" style={{ animationDelay: '0.3s' }}>
          {paginatedAlerts.map((alert) => (
            <div
              className="group bg-white rounded-[2.5rem] overflow-hidden border border-border/30 hover:border-primary/50 shadow-2xl shadow-black/[0.02] hover:shadow-primary/5 transition-all duration-500 relative flex flex-col"
            >
              {/* Card Header Section */}
              <div className="p-8 lg:p-10 pb-0 bg-slate-50/50 relative">
                <div className={`absolute top-0 left-0 w-full h-1 lg:h-1.5`}></div>

                <div className="flex justify-between items-start mb-8 lg:mb-10">
                  <div className="w-16 h-16 rounded-[1.5rem] bg-white shadow-lg flex items-center justify-center text-3xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                    {getAlertTypeIcon(alert.type, 'large')}
                  </div>
                  {getStatusBadge(alert.status)}
                </div>

                <h3 className="text-xl font-black font-display text-foreground m-0 uppercase tracking-tight group-hover:text-primary transition-colors mb-2">
                  {t(`alerts.${alert.type}`, { defaultValue: alert.type.charAt(0).toUpperCase() + alert.type.slice(1) })} {t('alerts.alert_suffix', { defaultValue: 'Alert' })}
                </h3>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MdLocationOn className="text-primary text-xl" />
                  <span className="text-[10px] lg:text-[11px] font-black uppercase tracking-widest">{getTranslated(alert.region) || getTranslated(alert.location_name) || t('common.location_unknown')}</span>
                </div>
              </div>

              {/* Card Body Section */}
              <div className="p-8 lg:p-10 pt-8 flex-1 flex flex-col">
                <div className="p-6 bg-slate-50 rounded-[1.5rem] border border-border/10 mb-8 flex-1 italic relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full -mr-8 -mt-8"></div>
                  <p className="text-xs lg:text-sm text-muted-foreground font-medium m-0 relative z-10 line-clamp-3 leading-relaxed">
                    "{getTranslated(alert.description)}"
                  </p>
                </div>

                <div className="space-y-4 pt-8 border-t border-border/50">
                  <div className="flex items-center justify-between text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">
                    <span className="text-muted-foreground opacity-50">{t('common.source')}</span>
                    <span className="text-foreground">{getTranslated(alert.source)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[9px] lg:text-[10px] font-black uppercase tracking-[0.2em]">
                    <span className="text-muted-foreground opacity-50">{t('common.time')}</span>
                    <span className="text-foreground">{new Date(alert.timestamp).toLocaleTimeString(i18n.language)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className={`mt-10 pt-10 border-t border-border/50 grid ${isObserver ? 'grid-cols-1' : 'grid-cols-3'} gap-3`}>
                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/alerts/${alert.id}`); }}
                    className="h-10 lg:h-12 bg-white rounded-xl lg:rounded-2xl border border-border/50 flex items-center justify-center text-secondary hover:bg-secondary hover:text-white transition-all shadow-sm active:scale-90"
                    title={t('common.view')}
                  >
                    <MdVisibility className="text-xl" />
                  </button>
                  {(currentUser?.role?.toLowerCase() === 'admin' || (currentUser?.role?.toLowerCase() === 'investigator' && alert.owner_id == currentUser?.id)) && (
                    <>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleEditAlert(alert.id); }}
                        className="h-10 lg:h-12 bg-white rounded-xl lg:rounded-2xl border border-border/50 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-sm active:scale-90"
                        title={t('common.edit')}
                      >
                        <MdEdit className="text-xl" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteAlert(alert.id); }}
                        className="h-10 lg:h-12 bg-white rounded-xl lg:rounded-2xl border border-border/50 flex items-center justify-center text-error hover:bg-error hover:text-white transition-all shadow-sm active:scale-90"
                        title={t('common.delete')}
                      >
                        <MdDelete className="text-xl" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white shadow-2xl rounded-[1.5rem] lg:rounded-[3rem] overflow-hidden animate-visible border border-border/10" style={{ animationDelay: '0.3s' }}>
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-slate-50 border-b border-border/10">
                  <th className="px-8 lg:px-12 py-8 text-left text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-50">{t('alerts.alert_type')}</th>
                  <th className="px-8 lg:px-12 py-8 text-left text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-50">{t('alerts.priority')}</th>
                  <th className="px-8 lg:px-12 py-8 text-left text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-50">{t('common.location')}</th>
                  <th className="px-8 lg:px-12 py-8 text-left text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-50">{t('common.status')}</th>
                  <th className="px-8 lg:px-12 py-8 text-right text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-50">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/10">
                {paginatedAlerts.map(alert => (
                  <tr className="border-b border-border/10 last:border-0 hover:bg-slate-50 transition-all duration-300 group cursor-pointer" onClick={() => navigate(`/alerts/${alert.id}`)}>
                    <td className="px-8 lg:px-12 py-8 whitespace-nowrap">
                      <div className="flex items-center gap-4 lg:gap-6">
                        <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-2xl bg-white shadow-xl flex items-center justify-center text-2xl group-hover:scale-110 group-hover:text-white transition-all duration-500 border border-primary/5">
                          {getAlertTypeIcon(alert.type)}
                        </div>
                        <div>
                          <div className="text-sm lg:text-base font-black font-display text-foreground m-0 uppercase tracking-tight group-hover:text-primary transition-colors">{t(`alerts.${alert.type}`, { defaultValue: alert.type })} {t('alerts.alert_suffix')}</div>
                          <div className="text-[9px] lg:text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 opacity-50">{getTranslated(alert.source)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 lg:px-12 py-8 whitespace-nowrap">
                      <div className="flex flex-col gap-1.5">
                        <span className={`text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-2 ${alert.severity === 'high' ? 'text-error' : alert.severity === 'medium' ? 'text-warning' : 'text-info'
                          }`}>
                          <div className={`w-2 h-2 rounded-full animate-pulse-soft ${alert.severity === 'high' ? 'bg-error shadow-[0_0_10px_rgba(211,47,47,0.5)]' :
                            alert.severity === 'medium' ? 'bg-warning shadow-[0_0_10px_rgba(255,152,0,0.5)]' :
                              'bg-info shadow-[0_0_10px_rgba(33,150,243,0.5)]'
                            }`}></div>
                          {t(`common.${alert.severity}`)} {t('alerts.priority')}
                        </span>
                        <div className="h-1 w-20 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${alert.severity === 'high' ? 'bg-error w-full' : alert.severity === 'medium' ? 'bg-warning w-2/3' : 'bg-info w-1/3'
                            }`}></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 lg:px-12 py-8 whitespace-nowrap">
                      <div className="flex items-center gap-3 text-muted-foreground group-hover:text-foreground transition-colors">
                        <MdLocationOn className="text-primary text-xl" />
                        <span className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em]">{getTranslated(alert.region) || getTranslated(alert.location_name) || t('common.location_unknown')}</span>
                      </div>
                    </td>
                    <td className="px-8 lg:px-12 py-8 whitespace-nowrap">
                      {getStatusBadge(alert.status)}
                    </td>
                    <td className="px-8 lg:px-12 py-8 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-3 lg:gap-4 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                        <button onClick={(e) => { e.stopPropagation(); navigate(`/alerts/${alert.id}`); }} className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-white border border-border/10 flex items-center justify-center text-secondary shadow-xl hover:bg-secondary hover:text-white transition-all active:scale-90"> <MdVisibility className="text-xl" /></button>
                        {(currentUser?.role?.toLowerCase() === 'admin' || (currentUser?.role?.toLowerCase() === 'investigator' && alert.owner_id == currentUser?.id)) && (
                          <>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleEditAlert(alert.id); }}
                              className="w-10 h-10 lg:w-11 lg:h-11 bg-white shadow-lg rounded-xl flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all active:scale-90 border border-border/20"
                              title={t('common.edit')}
                            >
                              <MdEdit className="text-lg lg:text-xl" />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteAlert(alert.id); }}
                              className="w-10 h-10 lg:w-11 lg:h-11 bg-white shadow-lg rounded-xl flex items-center justify-center text-error hover:bg-error hover:text-white transition-all active:scale-90 border border-border/20"
                              title={t('common.delete')}
                            >
                              <MdDelete className="text-lg lg:text-xl" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Controls */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Alerts Status Footer */}
      <div className="bg-slate-900 shadow-2xl p-6 lg:p-14 rounded-[2rem] lg:rounded-[3.5rem] relative overflow-hidden animate-visible" style={{ animationDelay: '0.4s' }}>
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/10 to-transparent"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-primary/20 rounded-full blur-[100px]"></div>

        <div className="relative z-10 flex flex-col lg:flex-row gap-8 lg:gap-16 items-center">
          <div className="w-20 h-20 lg:w-28 lg:h-28 rounded-[2rem] lg:rounded-[2.5rem] bg-white/5 border border-white/10 flex items-center justify-center text-primary text-4xl lg:text-6xl flex-shrink-0 relative">
            <div className="absolute inset-2 border border-primary/20 rounded-2xl animate-spin-slow"></div>
            <MdNotificationsActive className="animate-pulse-soft" />
          </div>

          <div className="text-center lg:text-left flex-1">
            <div className="flex items-center justify-center lg:justify-start gap-3 mb-4 opacity-50">
              <div className="w-1 h-3 bg-primary rounded-full"></div>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white">{t('alerts.live_status')}</span>
            </div>
            <h4 className="text-2xl lg:text-4xl font-black font-display text-white mb-4 uppercase tracking-tight">{t('alerts.system_status_main')} <span className="text-primary italic">{t('alerts.system_status_sub')}</span></h4>
            <p className="text-white/80 text-sm lg:text-lg m-0">
              {t('alerts.system_status_desc')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            <div className="bg-white/5 border border-white/10 px-8 py-6 rounded-[1.5rem] lg:rounded-[2rem] text-center min-w-[160px]">
              <p className="text-[9px] font-black uppercase tracking-widest text-primary mb-1">{t('alerts.system_uptime')}</p>
              <p className="text-2xl font-black font-display text-white m-0 tracking-tight">99.9%</p>
            </div>
            <button className="btn-premium px-12 py-4 lg:py-5 rounded-2xl text-[10px] lg:text-[11px] font-black uppercase tracking-[0.4em] shadow-xl shadow-primary/40 whitespace-nowrap ring-4 ring-primary/20">
              {t('common.dashboard')}
            </button>
          </div>
        </div>
      </div>

      {/* Deletion Modal */}
      {isDeleting && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/95 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.3)] p-8 lg:p-12 space-y-8 animate-in zoom-in-95 duration-300 border border-error/20">
            <div className="w-20 h-20 rounded-3xl bg-error/10 flex items-center justify-center text-error text-4xl mx-auto shadow-inner border border-error/5">
              <MdWarning className="animate-pulse" />
            </div>

            <div className="text-center space-y-3">
              <h3 className="text-2xl font-black uppercase tracking-tight text-foreground">{t('alerts.delete_title')}</h3>
              <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                {t('alerts.delete_confirm_prefix')} <span className="text-error font-extrabold uppercase underline">{t('common.permanently_delete')}</span> {t('alerts.delete_confirm_suffix')}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-5 pt-4">
              <button
                onClick={() => { setIsDeleting(false); setAlertToDelete(null); }}
                className="py-5 rounded-2xl border border-border/50 text-[11px] font-black uppercase tracking-[0.3em] hover:bg-slate-50 transition-all active:scale-95"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={confirmDelete}
                className="py-5 rounded-2xl bg-error text-white text-[11px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-error/20 hover:bg-error-dark transition-all active:scale-95 ring-4 ring-error/10"
              >
                {t('common.delete_confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Alerts;