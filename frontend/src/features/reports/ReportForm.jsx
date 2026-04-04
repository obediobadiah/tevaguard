import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MdChevronLeft,
  MdOutlineAnalytics,
  MdCheckCircle,
  MdInfo,
  MdWarning,
  MdSend,
  MdFilterList,
  MdAccessTime,
  MdShowChart,
  MdOutlineForest,
  MdLocalFireDepartment,
  MdWater,
  MdPets,
  MdAnchor,
  MdConstruction,
  MdSearch
} from 'react-icons/md';
import { useAuth } from '../../contexts/AuthContext';
import { reportAPI, protectedAreaAPI, alertAPI } from '../../utils/api';
import { useTranslation } from 'react-i18next';

const ReportForm = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'en';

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
  const { currentUser, userCountry } = useAuth();
  const isAdmin = currentUser?.role === 'admin';
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);


  const [templates, setTemplates] = useState([]);
  const [areas, setAreas] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    report_type: 'monthly_summary',
    start_date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
    area_id: '',
    alert_types: [],
    alert_ids: [],
    format: 'pdf',
    visibility: 'public',
    include_charts: true
  });

  // Check for pre-selected alert in URL
  const [preSelectedAlertProcessed, setPreSelectedAlertProcessed] = useState(false);
  const locationSearch = new URLSearchParams(window.location.search);
  const initialAlertId = locationSearch.get('alert_id');
  const initialAlertType = locationSearch.get('alert_type');

  const [alerts, setAlerts] = useState([]);
  const [filteredAlerts, setFilteredAlerts] = useState([]);
  const [alertSearchTerm, setAlertSearchTerm] = useState('');

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchMetadata = async () => {
      setFetching(true);
      try {
        const params = { limit: 500 };
        if (userCountry?.id && !isAdmin) params.country_id = userCountry.id;

        // Fetch templates and areas (parallel)
        const [templatesRes, areasRes] = await Promise.all([
          reportAPI.getReportTemplates().catch(e => { console.error('Templates fetch error', e); return { data: [] }; }),
          protectedAreaAPI.getProtectedAreas().catch(e => { console.error('Areas fetch error', e); return { data: [] }; })
        ]);

        setTemplates(templatesRes.data || []);
        setAreas(areasRes.data || []);

        // Fetch existing report if in edit mode
        let fetchedReport = null;
        if (id) {
          const reportRes = await reportAPI.getReport(id);
          fetchedReport = reportRes.data;
          const paramsObj = fetchedReport.parameters || {};
          
          setFormData({
            title: getTranslated(fetchedReport.title),
            description: getTranslated(fetchedReport.description),
            report_type: fetchedReport.report_type,
            start_date: fetchedReport.start_date ? fetchedReport.start_date.split('T')[0] : '',
            end_date: fetchedReport.end_date ? fetchedReport.end_date.split('T')[0] : '',
            area_id: paramsObj.area_id || '',
            alert_types: paramsObj.alert_types || [],
            alert_ids: (fetchedReport.alerts || []).map(a => a.id),
            format: fetchedReport.file_format || 'pdf',
            visibility: fetchedReport.visibility || 'public',
            include_charts: paramsObj.include_charts ?? true
          });
          setPreSelectedAlertProcessed(true); // Don't let URL params override fetched report
        }

        // Fetch general alerts and specific alert (parallel, but resilient)
        const alertsTask = alertAPI.getAlerts(params).catch(e => { console.error('Alerts batch fetch error', e); return { data: [] }; });
        const specificTask = (!id && initialAlertId) ? alertAPI.getAlert(initialAlertId).catch(e => { console.error('Specific alert fetch error', e); return null; }) : Promise.resolve(null);

        const [alertsRes, specificRes] = await Promise.all([alertsTask, specificTask]);
        let fetchedAlerts = alertsRes.data || [];

        // Ensure report's existing alerts are in the fetched list (for display in edit mode)
        if (fetchedReport && fetchedReport.alerts) {
          fetchedReport.alerts.forEach(ra => {
            if (!fetchedAlerts.find(a => a.id === ra.id)) {
              fetchedAlerts = [ra, ...fetchedAlerts];
            }
          });
        }

        // Ensure initial alert is in the list even if not in the first 500
        if (specificRes && specificRes.data) {
          const specificAlert = specificRes.data;
          if (!fetchedAlerts.find(a => a.id === specificAlert.id)) {
            fetchedAlerts = [specificAlert, ...fetchedAlerts];
          }
        }

        console.log(`Fetched ${fetchedAlerts.length} total alerts for reporting`);
        setAlerts(fetchedAlerts);
      } catch (err) {
        console.error('Critical failure in fetchMetadata:', err);
        setError(t('reports.form.error_load', 'Failed to load data'));
      } finally {
        setFetching(false);
      }
    };
    fetchMetadata();
  }, [initialAlertId, isAdmin, t, userCountry?.id]);
  useEffect(() => {
    if (alerts.length > 0 && initialAlertId && initialAlertType && !preSelectedAlertProcessed) {
      const aid = parseInt(initialAlertId);
      const normalizedType = initialAlertType.toLowerCase().trim();
      const selectedAlert = alerts.find(a => a.id === aid);

      console.log('Applying pre-selection for alert:', aid, 'type:', normalizedType);

      setFormData(prev => {
        // Only set title if it's currently empty
        const newTitle = prev.title || (selectedAlert
          ? `${t('reports.form.report_for', 'Report for')} ${getTranslated(selectedAlert.location_name) || getTranslated(selectedAlert.region) || `#${aid}`}`
          : '');

        return {
          ...prev,
          title: newTitle,
          alert_types: prev.alert_types.includes(normalizedType) ? prev.alert_types : [...prev.alert_types, normalizedType],
          alert_ids: [aid]
        };
      });
      setPreSelectedAlertProcessed(true);
    }
  }, [alerts, initialAlertId, initialAlertType, preSelectedAlertProcessed, t]);

  // Auto-fill title from template if currently empty or matches a known template name
  useEffect(() => {
    if (templates.length > 0 && formData.report_type) {
      const selectedTemplate = templates.find(temp => temp.id === formData.report_type);
      if (selectedTemplate) {
        const templateTitle = getTranslated(selectedTemplate.name);
        setFormData(prev => {
          // If title is empty, or matches another template's translated name, update it
          const isDefault = !prev.title || templates.some(tmp => getTranslated(tmp.name) === prev.title);
          if (isDefault) {
            return { ...prev, title: templateTitle };
          }
          return prev;
        });
      }
    }
  }, [formData.report_type, templates]);

  useEffect(() => {
    let filtered = alerts;

    // Filter by type
    if (formData.alert_types.length > 0) {
      filtered = filtered.filter(a => formData.alert_types.includes(a.type));
    } else {
      // If no types selected but we have pre-selected alerts, don't show everything yet
      // unless specifically asked. But usually user wants to see their category.
      filtered = [];
    }

    // Filter by search term (ID or Name)
    if (alertSearchTerm.trim()) {
      const term = alertSearchTerm.toLowerCase().trim();
      filtered = filtered.filter(a =>
        a.id.toString().includes(term) ||
        (getTranslated(a.location_name) || '').toLowerCase().includes(term) ||
        (getTranslated(a.region) || '').toLowerCase().includes(term)
      );
    }

    setFilteredAlerts(filtered);
  }, [formData.alert_types, alerts, alertSearchTerm]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAlertTypesChange = (type) => {
    setFormData(prev => {
      const current = prev.alert_types;
      const updated = current.includes(type)
        ? current.filter(t => t !== type)
        : [...current, type];
      return { ...prev, alert_types: updated }; // Removing alert_ids reset
    });
  };

  const handleAlertIdsChange = (id) => {
    setFormData(prev => {
      const current = prev.alert_ids;
      const updated = current.includes(id)
        ? current.filter(i => i !== id)
        : [...current, id];
      return { ...prev, alert_ids: updated };
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = t('reports.form.title_required', 'Please enter a title for this report');
    if (formData.alert_ids.length === 0) newErrors.alert_ids = t('reports.form.alerts_required', 'Please select at least one alert to include');
    if (new Date(formData.start_date) > new Date(formData.end_date)) {
      newErrors.date_range = t('reports.form.date_range_error', 'Start date must be before end date');
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        report_type: formData.report_type,
        start_date: formData.start_date,
        end_date: formData.end_date,
        area_id: formData.area_id ? parseInt(formData.area_id) : null,
        alert_types: formData.alert_types,
        alert_ids: formData.alert_ids,
        format: formData.format,
        visibility: formData.visibility || 'public',
        include_charts: formData.include_charts,
        country_id: userCountry?.id || (isAdmin ? null : currentUser?.country_id)
      };

      if (id) {
        await reportAPI.updateReport(id, payload);
      } else {
        await reportAPI.generateReport(payload);
      }
      setSuccess(true);
      setTimeout(() => navigate('/reports'), 3000);
    } catch (error) {
      console.error("Submission failure:", error);
      setErrors({ submit: t('reports.form.error_submit', 'Failed to create report. Please try again') });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex flex-col justify-center items-center h-[60vh]">
        <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('common.loading', 'Loading...')}</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center animate-visible">
        <div className="w-24 h-24 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
          <MdCheckCircle className="text-5xl" />
        </div>
        <h2 className="text-3xl font-black font-display text-foreground uppercase tracking-tight mb-4">{t('reports.form.created', 'Report Created')}</h2>
        {t('reports.form.created_message', 'Your report is being prepared. You will be redirected shortly.')}
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div className="h-full bg-success animate-progress"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-0 py-8 lg:py-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12 lg:mb-16 animate-visible">
        <div className="flex items-center gap-4 lg:gap-6">
          <button
            onClick={() => navigate('/reports')}
            className="w-10 h-10 lg:w-12 lg:h-12 bg-white shadow-xl rounded-xl lg:rounded-2xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90 border border-border/50"
          >
            <MdChevronLeft className="text-2xl lg:text-3xl" />
          </button>
          <div>
            <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">
              {id ? t('common.edit', 'Edit') : t('reports.form.create_prefix', 'Create')}{' '}
              <span className="text-primary italic">{t('reports.form.create_suffix', 'Report')}</span>
            </h1>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 lg:space-y-8 pb-12">
        {/* Report Information */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-primary opacity-50"></div>

          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">{t('reports.form.report_info', 'Report Information')}</h3>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('reports.form.report_title', 'Report Title')}</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold shadow-sm transition-all"
                placeholder={t('reports.form.title_placeholder', 'Enter a title for this report...')}
              />
              {errors.title && <p className="mt-1 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('reports.form.report_type_template', 'Report Type / Template')}</label>
                <select
                  name="report_type"
                  value={formData.report_type}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold appearance-none cursor-pointer"
                >
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{getTranslated(t.name) || t.name}</option>
                  ))}
                  {templates.length === 0 && (
                    <>
                      <option value="monthly_summary">{t('reports.form.monthly_updates', 'Monthly Updates')}</option>
                      <option value="area_analysis">{t('reports.form.area_info', 'Area Info')}</option>
                      <option value="alert_trends">{t('reports.form.trends', 'Trends')}</option>
                      <option value="ecosystem_health">{t('reports.form.nature_health', 'Nature Health')}</option>
                    </>
                  )}
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('reports.form.output_format', 'Output Format')}</label>
                <select
                  name="format"
                  value={formData.format}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold appearance-none cursor-pointer"
                >
                  <option value="pdf">{t('reports.form.pdf', 'PDF Document')}</option>
                  <option value="csv">{t('reports.form.csv', 'CSV Data')}</option>
                  <option value="json">{t('reports.form.json', 'JSON Data')}</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('alerts.declare.who_can_see', 'Visibility')}</label>
                <select
                  name="visibility"
                  value={formData.visibility || 'public'}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold appearance-none cursor-pointer text-primary"
                >
                  <option value="public">{t('alerts.declare.public', 'Everyone')}</option>
                  <option value="organization">{t('alerts.declare.organization', 'My Group')}</option>
                  <option value="private">{t('alerts.declare.private', 'Only Me')}</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Time Period */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">{t('reports.form.time_period', 'Time Period')}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('reports.form.start_date', 'Start Date')}</label>
              <input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('reports.form.end_date', 'End Date')}</label>
              <input
                type="date"
                name="end_date"
                value={formData.end_date}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold"
              />
            </div>
          </div>
          {errors.date_range && <p className="mt-4 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors.date_range}</p>}
        </div>

        {/* Alert Categories */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">{t('reports.form.alert_categories', 'Alert Categories')}</h3>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {[
              { id: 'fire', icon: <MdLocalFireDepartment />, label: t('alerts_page.types.fire', 'Fire') },
              { id: 'deforestation', icon: <MdOutlineForest />, label: t('alerts_page.types.deforestation', 'Forest') },
              { id: 'pollution', icon: <MdWater />, label: t('alerts_page.types.pollution', 'Pollution') },
              { id: 'fishing', icon: <MdAnchor />, label: t('alerts_page.types.fishing', 'Fishing') },
              { id: 'mining', icon: <MdConstruction />, label: t('alerts_page.types.mining', 'Mining') },
              { id: 'inland_fishing_risk', icon: <MdAnchor />, label: t('alerts_page.types.inland_fishing_risk', 'Illegal Fishing') },
            ].map(type => (
              <button
                key={type.id}
                type="button"
                onClick={() => handleAlertTypesChange(type.id)}
                className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${formData.alert_types.includes(type.id)
                  ? 'bg-primary/10 border-primary text-primary shadow-lg shadow-primary/10'
                  : 'bg-slate-50 border-border/50 text-muted-foreground'
                  }`}
              >
                <div className="text-xl">{type.icon}</div>
                <span className="text-[10px] font-black uppercase tracking-widest">{type.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Select Alerts */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">{t('reports.form.select_alerts', 'Select Alerts')}</h3>
          </div>

          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 ml-1">
              <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60">{t('reports.form.choose_alerts', 'Choose alerts to include')}</label>

              <div className="relative group w-full sm:max-w-xs">
                <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-error transition-colors text-lg" />
                <input
                  type="text"
                  placeholder={t('reports.form.search_alerts_placeholder', 'Search by ID or Name...')}
                  value={alertSearchTerm}
                  onChange={(e) => setAlertSearchTerm(e.target.value)}
                  className="w-full bg-slate-50 border border-border/30 rounded-xl py-2.5 pl-12 pr-4 text-xs font-black uppercase tracking-tight focus:ring-4 focus:ring-error/10 transition-all outline-none"
                />
              </div>
            </div>
            {formData.alert_types.length === 0 ? (
              <div className="p-10 bg-slate-50 rounded-3xl border border-dashed border-border/50 text-center">
                <p className="text-xs font-bold text-muted-foreground opacity-50">{t('reports.form.select_category_first', 'Select a category above first.')}</p>
              </div>
            ) : filteredAlerts.length === 0 ? (
              <div className="p-10 bg-slate-50 rounded-3xl border border-dashed border-border/50 text-center">
                <p className="text-xs font-bold text-muted-foreground opacity-50 italic text-error">{t('reports.form.no_alerts_found', 'No alerts found for the selected category.')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
                {filteredAlerts.map(alert => (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => handleAlertIdsChange(alert.id)}
                    className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden group ${formData.alert_ids.includes(alert.id)
                      ? 'bg-primary/5 border-primary shadow-md'
                      : 'bg-white border-border/50 hover:border-primary/30'
                      }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black font-display text-primary uppercase tracking-tighter">ID #{alert.id}</span>
                      {formData.alert_ids.includes(alert.id) && <MdCheckCircle className="text-primary text-sm" />}
                    </div>
                    <p className="text-[11px] font-bold text-foreground line-clamp-1 mb-1">{getTranslated(alert.location_name) || getTranslated(alert.region) || t('common.unknown_location', 'Unknown Location')}</p>
                    <p className="text-[9px] text-muted-foreground line-clamp-2 opacity-70 group-hover:opacity-100">{getTranslated(alert.description)}</p>
                    <div className="mt-2 text-[8px] font-black uppercase tracking-widest text-muted-foreground/40">{new Date(alert.timestamp).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US')}</div>
                  </button>
                ))}
              </div>
            )}
            {errors.alert_ids && <p className="mt-2 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors.alert_ids}</p>}
          </div>
        </div>

        {/* Notes */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">{t('reports.form.notes', 'Notes')}</h3>
          </div>
          <textarea
            name="description"
            rows="4"
            value={formData.description}
            onChange={handleInputChange}
            className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-medium shadow-sm transition-all"
            placeholder={t('reports.form.notes_placeholder', 'Provide any extra details or instructions for this report...')}
          ></textarea>
        </div>

        {/* Submit Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-6">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 btn-premium py-4 lg:py-5 px-8 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 flex items-center justify-center gap-3 group disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <MdSend className="text-xl group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                {t('reports.form.create_report_btn', 'Create Report')}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('/reports')}
            className="px-10 py-4 lg:py-5 bg-white border border-border/50 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-all"
          >
            {t('common.cancel', 'Cancel')}
          </button>
        </div>

        {errors.submit && (
          <div className="p-4 bg-error/5 border border-error/10 rounded-xl flex items-center gap-3 text-error animate-visible">
            <MdWarning className="text-xl" />
            <p className="text-[10px] font-black uppercase tracking-widest">{errors.submit}</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default ReportForm;