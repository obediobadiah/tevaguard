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
    MdSearch,
    MdDescription,
    MdEvent,
    MdPublic,
    MdGroups,
    MdLock,
    MdFileDownload,
    MdTimeline,
    MdLayers,
    MdOutlineSave
} from 'react-icons/md';
import { useAuth } from '../../contexts/AuthContext';
import { reportAPI, protectedAreaAPI, alertAPI } from '../../utils/api';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../contexts/ToastContext';

const ReportForm = () => {
    const { t, i18n } = useTranslation();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const { currentUser, userCountry } = useAuth();
    const { id } = useParams();
    const isEdit = !!id;

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);

    const [templates, setTemplates] = useState([]);
    const [areas, setAreas] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [filteredAlerts, setFilteredAlerts] = useState([]);
    const [alertSearchTerm, setAlertSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [selectedReportAlerts, setSelectedReportAlerts] = useState([]);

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

    const [errors, setErrors] = useState({});

    const getTranslated = (val, langCode = i18n.language?.split('-')[0] || 'en') => {
        if (!val) return '';
        if (typeof val === 'object') return val[langCode] || val['en'] || Object.values(val)[0];
        try {
            const parsed = JSON.parse(val);
            return parsed[langCode] || parsed['en'] || Object.values(parsed)[0];
        } catch { return val; }
    };

    const getAlertTypeIcon = (type) => {
        switch (type) {
            case 'fire': return <MdLocalFireDepartment />;
            case 'deforestation': return <MdOutlineForest />;
            case 'pollution': return <MdWater />;
            case 'poaching': return <MdPets />;
            case 'mining': return <MdConstruction />;
            case 'fishing': return <MdAnchor />;
            case 'inland_fishing_risk': return <MdAnchor />;
            default: return <MdWarning />;
        }
    };

    // Debounce the alert search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(alertSearchTerm);
        }, 300);
        return () => clearTimeout(timer);
    }, [alertSearchTerm]);

    // Fetch initial templates & areas, and report details if editing
    useEffect(() => {
        const fetchMetadata = async () => {
            setFetching(true);
            try {
                const [templatesRes, areasRes] = await Promise.all([
                    reportAPI.getReportTemplates(),
                    protectedAreaAPI.getProtectedAreas()
                ]);

                setTemplates(templatesRes.data || []);
                setAreas(areasRes.data || []);

                if (isEdit) {
                    const reportRes = await reportAPI.getReport(id);
                    const r = reportRes.data;
                    setSelectedReportAlerts(r.alerts || []);
                    setFormData({
                        ...r,
                        title: getTranslated(r.title),
                        description: getTranslated(r.description),
                        start_date: r.start_date?.split('T')[0] || '',
                        end_date: r.end_date?.split('T')[0] || '',
                        alert_ids: (r.alerts || []).map(a => a.id),
                        alert_types: r.parameters?.alert_types || []
                    });
                }
            } catch (err) {
                console.error('Fetch error:', err);
                showToast(t('common.error_loading'), 'error');
            } finally {
                setFetching(false);
            }
        };
        fetchMetadata();
    }, [id, isEdit, t]);

    // Handle initial alert query parameter for new reports
    useEffect(() => {
        const fetchInitialAlert = async () => {
            const search = new URLSearchParams(window.location.search);
            const aid = search.get('alert_id');
            const atype = search.get('alert_type');
            if (aid && !isEdit) {
                const idInt = parseInt(aid);
                try {
                    const alertRes = await alertAPI.getAlert(idInt);
                    if (alertRes.data) {
                        setSelectedReportAlerts([alertRes.data]);
                        setFormData(prev => ({
                            ...prev,
                            alert_ids: [idInt],
                            alert_types: atype && !prev.alert_types.includes(atype) ? [...prev.alert_types, atype] : prev.alert_types
                        }));
                    }
                } catch (err) {
                    console.error('Error fetching query-param alert:', err);
                }
            }
        };
        fetchInitialAlert();
    }, [isEdit]);

    // Dynamically query alerts from the backend based on filters & search
    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const params = {
                    limit: 1000,
                    search: debouncedSearchTerm || null,
                };
                if (formData.alert_types.length > 0) {
                    params.type = formData.alert_types.join(',');
                }
                if (userCountry?.id && currentUser?.role !== 'admin') {
                    params.country_id = userCountry.id;
                }

                const response = await alertAPI.getAlerts(params);
                const fetchedAlerts = response.data?.items || response.data || [];

                // Merge fetched alerts with already selected alerts so currently selected ones are never lost
                const mergedAlertsMap = new Map();
                selectedReportAlerts.forEach(a => mergedAlertsMap.set(a.id, a));
                fetchedAlerts.forEach(a => mergedAlertsMap.set(a.id, a));

                setAlerts(Array.from(mergedAlertsMap.values()));
            } catch (err) {
                console.error('Error fetching alerts:', err);
            }
        };

        fetchAlerts();
    }, [debouncedSearchTerm, selectedReportAlerts, formData.alert_types, userCountry?.id, currentUser?.role]);

    // Perform client-side alert type category filtering on fetched results
    useEffect(() => {
        let filtered = alerts;
        if (formData.alert_types.length > 0) {
            filtered = filtered.filter(a => formData.alert_types.includes(a.type));
        }
        setFilteredAlerts(filtered);
    }, [formData.alert_types, alerts]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.title.trim()) newErrors.title = t('reports.form.title_required');
        if (formData.alert_ids.length === 0) newErrors.alert_ids = t('reports.form.alerts_required');
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        setLoading(true);
        try {
            const payload = {
                ...formData,
                area_id: formData.area_id ? parseInt(formData.area_id) : null,
                country_id: userCountry?.id
            };
            if (isEdit) await reportAPI.updateReport(id, payload);
            else await reportAPI.generateReport(payload);
            setSuccess(true);
            showToast(t('common.created_success'), 'success');
            setTimeout(() => navigate('/reports'), 2500);
        } catch (error) {
            showToast(t('common.error_saving'), 'error');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) return (
        <div className="flex flex-col justify-center items-center h-[70vh] space-y-6">
            <div className="w-16 h-16 border-4 border-slate-200 border-t-primary rounded-full animate-spin"></div>
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground animate-pulse">{t('common.loading', 'Synchronizing Reports...')}</p>
        </div>
    );

    if (success) return (
        <div className="max-w-xl mx-auto py-40 text-center animate-in fade-in zoom-in-95 duration-700">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-10 shadow-2xl">
                <MdCheckCircle className="text-5xl text-primary" />
            </div>
            <h2 className="text-4xl lg:text-5xl font-black font-display text-foreground uppercase tracking-tighter mb-6 leading-none">{t('reports.form.created', 'Mission Report Ready')}</h2>
            <p className="text-muted-foreground font-medium mb-12 text-lg leading-relaxed">{t('reports.form.created_message', 'The intelligence dossier has been compiled successfully. Redirecting...')}</p>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="h-full bg-primary animate-progress"></div>
            </div>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto pb-16 px-4">
            {/* ── TACTICAL HEADER ── */}
            <div className="flex items-center gap-4 mb-8 animate-in fade-in slide-in-from-left-4 duration-500">
                <button
                    onClick={() => navigate('/reports')}
                    className="w-9 h-9 bg-white shadow-md rounded-xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-95 border border-border/40 group/back hover:border-primary/20"
                >
                    <MdChevronLeft className="text-xl group-hover/back:-translate-x-0.5 transition-transform" />
                </button>
                <div className="space-y-0.5">
                    <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary mb-0">{isEdit ? t('common.edit') : t('common.new')}</p>
                    <h1 className="text-xl lg:text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-tight">
                        {t('reports.intel_title', 'Intelligence')} <span className="text-primary">{t('reports.title')}</span>
                    </h1>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 animate-in fade-in slide-in-from-bottom-6 duration-700">

                {/* ── ANALYTICS PARAMETERS ── */}
                <div className="lg:col-span-8 space-y-6">

                    {/* Executive Summary Input */}
                    <div className="bg-white border border-border/40 rounded-2xl p-6 lg:p-8 shadow-sm space-y-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-[0.02] pointer-events-none">
                            <MdDescription className="text-[8rem]" />
                        </div>

                        <div className="flex items-center gap-4 relative z-10 border-b border-border/10 pb-4">
                            <div className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center text-lg shadow-md">
                                <MdDescription />
                            </div>
                            <div className="space-y-0.5">
                                <h3 className="text-[11px] font-black text-foreground uppercase tracking-wider m-0">{t('reports.form.report_info', 'Executive Metadata')}</h3>
                                <p className="text-[8px] font-black text-muted-foreground/50 uppercase tracking-widest m-0">{t('reports.form.dossier_subtitle', 'Strategic dossier identification')}</p>
                            </div>
                        </div>

                        <div className="space-y-5 relative z-10">
                            <div className="space-y-1.5 focus-within:translate-x-1 transition-transform">
                                <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-0.5">{t('reports.form.report_title')}</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    className="w-full bg-primary-50 border border-border/20 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-4 focus:ring-primary/5 text-xs font-bold transition-all"
                                    placeholder={t('reports.form.title_placeholder')}
                                />
                                {errors.title && <p className="text-[8px] font-black uppercase text-red-500 ml-1 tracking-widest flex items-center gap-1.5"><MdWarning /> {errors.title}</p>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-1.5">
                                    <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-0.5">{t('reports.form.report_type_template')}</label>
                                    <div className="relative group">
                                        <select
                                            name="report_type"
                                            value={formData.report_type}
                                            onChange={handleInputChange}
                                            className="w-full bg-slate-50 border border-border/20 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-4 focus:ring-primary/5 text-[9px] font-black uppercase tracking-widest appearance-none cursor-pointer"
                                        >
                                            {templates.map(tmp => (
                                                <option key={tmp.id} value={tmp.id}>{getTranslated(tmp.name)}</option>
                                            ))}
                                            <option value="monthly_summary">{t('reports_page.filters.monthly')}</option>
                                            <option value="area_analysis">{t('reports_page.filters.area')}</option>
                                            <option value="alert_trends">{t('reports_page.filters.trends')}</option>
                                            <option value="ecosystem_health">{t('reports_page.filters.health')}</option>
                                        </select>
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-30">
                                            <MdTimeline className="text-base text-primary" />
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-0.5">{t('reports.form.output_format')}</label>
                                    <div className="flex gap-1 bg-slate-50 p-1 rounded-xl border border-border/20">
                                        {['pdf', 'csv', 'json'].map(fmt => (
                                            <button
                                                key={fmt}
                                                type="button"
                                                onClick={() => setFormData(p => ({ ...p, format: fmt }))}
                                                className={`flex-1 py-2 border rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${formData.format === fmt ? 'bg-primary/10 border-primary text-primary shadow-sm' : 'text-muted-foreground hover:bg-white/50'}`}

                                            // w-full p-2.5 rounded-xl border text-left flex items-center gap-3 transition-all active:scale-[0.98] ${formData.format === fmt ? 'bg-primary/5 border-primary shadow-sm' : 'bg-slate-50 border-transparent hover:bg-slate-100'}
                                            >
                                                {fmt}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-0.5">{t('reports.form.notes')}</label>
                                <textarea
                                    name="description"
                                    value={formData.description === 'null' ? '' : formData.description}
                                    onChange={handleInputChange}
                                    rows="4"
                                    className="w-full bg-slate-50 border border-border/20 rounded-xl p-4 focus:outline-none focus:ring-4 focus:ring-primary/5 text-xs font-medium transition-all placeholder:text-muted-foreground/30 resize-none leading-relaxed"
                                    placeholder={t('reports.form.notes_placeholder')}
                                ></textarea>
                            </div>
                        </div>
                    </div>

                    {/* Telemetry Selection Grid */}
                    <div className="bg-white border border-border/40 rounded-2xl p-6 lg:p-8 shadow-sm space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/10 pb-4">
                            <h3 className="text-[11px] font-black text-foreground uppercase tracking-wider m-0">{t('reports.form.select_alerts')}</h3>
                            <div className="relative w-full sm:max-w-[200px]">
                                <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-primary opacity-30" />
                                <input
                                    type="text"
                                    placeholder={t('common.search')}
                                    value={alertSearchTerm}
                                    onChange={e => setAlertSearchTerm(e.target.value)}
                                    className="w-full bg-slate-50 border border-border/20 rounded-lg py-2 pl-9 pr-3 text-[9px] font-black uppercase tracking-widest focus:ring-4 focus:ring-primary/5 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-5">
                            {/* Tactical Category Presets */}
                            <div className="flex flex-wrap gap-1.5">
                                {[
                                    { id: 'fire', icon: <MdLocalFireDepartment />, label: t('alerts.fire') },
                                    { id: 'deforestation', icon: <MdOutlineForest />, label: t('alerts.deforestation') },
                                    { id: 'pollution', icon: <MdWater />, label: t('alerts.pollution') },
                                    { id: 'mining', icon: <MdConstruction />, label: t('alerts.mining') },
                                    { id: 'inland_fishing_risk', icon: <MdAnchor />, label: t('alerts.inland_fishing') },
                                    { id: 'fishing', icon: <MdAnchor />, label: t('alerts.coastal_fishing') },
                                ].map(cat => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setFormData(p => ({
                                            ...p,
                                            alert_types: p.alert_types.includes(cat.id) ? p.alert_types.filter(t => t !== cat.id) : [...p.alert_types, cat.id]
                                        }))}
                                        className={`px-3 py-2 rounded-lg border flex items-center gap-2 transition-all active:scale-95 ${formData.alert_types.includes(cat.id) ? 'bg-primary border-primary text-white shadow-md' : 'bg-white border-border/40 text-muted-foreground hover:border-primary/20'}`}
                                    >
                                        <span className="text-sm">{cat.icon}</span>
                                        <span className="text-[8px] font-black uppercase tracking-widest leading-none">{cat.label}</span>
                                    </button>
                                ))}
                            </div>

                            {/* Mission Data Stream */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[350px] overflow-y-auto pr-1 no-scrollbar">
                                {filteredAlerts.length === 0 ? (
                                    <div className="col-span-full py-12 text-center bg-slate-50/50 rounded-xl border border-dashed border-border/20">
                                        <MdSearch className="text-3xl text-muted-foreground/10 mx-auto mb-3" />
                                        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/30">{t('alerts.no_alerts_found')}</p>
                                    </div>
                                ) : filteredAlerts.map(alert => (
                                    <button
                                        key={alert.id}
                                        type="button"
                                        onClick={() => setFormData(p => ({
                                            ...p,
                                            alert_ids: p.alert_ids.includes(alert.id) ? p.alert_ids.filter(i => i !== alert.id) : [...p.alert_ids, alert.id]
                                        }))}
                                        className={`p-3 rounded-xl border text-left flex gap-3 transition-all active:scale-[0.98] ${formData.alert_ids.includes(alert.id) ? 'bg-primary/5 border-primary shadow-sm' : 'bg-white border-border/20 hover:bg-slate-50'}`}
                                    >
                                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0 transition-all ${formData.alert_ids.includes(alert.id) ? 'bg-primary text-white shadow-md' : 'bg-slate-50 text-muted-foreground/30'}`}>
                                            {getAlertTypeIcon(alert.type)}
                                        </div>
                                        <div className="space-y-0.5 min-w-0 flex-1">
                                            <p className="text-[8px] font-black tracking-widest text-primary m-0 uppercase opacity-60">#TS-{alert.id}</p>
                                            <p className="text-[10px] font-bold text-foreground truncate m-0">{getTranslated(alert.location_name) || getTranslated(alert.region)}</p>
                                            <p className="text-[8px] text-muted-foreground font-black uppercase tracking-tight m-0 opacity-40">{new Date(alert.timestamp).toLocaleDateString()}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                            {errors.alert_ids && <p className="text-[8px] font-black uppercase text-red-500 ml-1 tracking-widest flex items-center gap-1.5"><MdWarning /> {errors.alert_ids}</p>}
                        </div>
                    </div>
                </div>

                {/* ── OPERATION PROTOCOLS (SIDEBAR) ── */}
                <div className="lg:col-span-4 space-y-6">

                    {/* Temporal Scope */}
                    <div className="bg-white border border-border/40 rounded-2xl p-6 shadow-sm space-y-5 relative overflow-hidden group/time">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.02] group-hover/time:translate-x-1 transition-transform pointer-events-none">
                            <MdEvent className="text-[6rem]" />
                        </div>
                        <div className="flex items-center gap-2.5 relative z-10 border-b border-border/10 pb-3">
                            <MdEvent className="text-primary text-base" />
                            <label className="text-[10px] font-black uppercase tracking-widest text-foreground m-0">{t('reports.form.time_period')}</label>
                        </div>

                        <div className="space-y-4 relative z-10">
                            <div className="space-y-1.5">
                                <label className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/50 ml-0.5">{t('reports.form.start_date')}</label>
                                <input type="date" name="start_date" value={formData.start_date} onChange={handleInputChange} className="w-full bg-slate-50 border border-border/20 rounded-lg py-2 px-3 text-[9px] font-black focus:ring-4 focus:ring-primary/5" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/50 ml-0.5">{t('reports.form.end_date')}</label>
                                <input type="date" name="end_date" value={formData.end_date} onChange={handleInputChange} className="w-full bg-slate-50 border border-border/20 rounded-lg py-2 px-3 text-[9px] font-black focus:ring-4 focus:ring-primary/5" />
                            </div>
                        </div>
                    </div>

                    {/* Visibility Clearance */}
                    <div className="bg-white border border-border/40 rounded-2xl p-6 shadow-sm space-y-5">
                        <div className="flex items-center gap-2.5 border-b border-border/10 pb-3">
                            <MdPublic className="text-slate-500 text-base" />
                            <label className="text-[10px] font-black uppercase tracking-widest text-foreground m-0">{t('common.visibility')}</label>
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                            {[
                                { id: 'public', icon: <MdPublic />, label: t('alerts.declare.public') },
                                { id: 'organization', icon: <MdGroups />, label: t('alerts.declare.organization') },
                                { id: 'private', icon: <MdLock />, label: t('alerts.declare.private') },
                            ].map(option => (
                                <button
                                    key={option.id}
                                    type="button"
                                    onClick={() => setFormData(p => ({ ...p, visibility: option.id }))}
                                    className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-3 transition-all active:scale-[0.98] ${formData.visibility === option.id ? 'bg-primary/5 border-primary shadow-sm' : 'bg-slate-50 border-transparent hover:bg-slate-100'}`}
                                >
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg transition-all ${formData.visibility === option.id ? 'bg-primary text-white shadow-md' : 'bg-white text-muted-foreground border border-border/10'}`}>
                                        {option.icon}
                                    </div>
                                    <div className="space-y-0.5">
                                        <p className={`text-[9px] font-black uppercase tracking-wider m-0 ${formData.visibility === option.id ? 'text-primary' : 'text-foreground'}`}>{option.label}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* EXECUTION TERMINAL */}
                    <div className="space-y-3 pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-premium py-4 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2.5 active:scale-95 transition-all shadow-lg shadow-primary/10"
                        >
                            {loading ? (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    {t('reports.form.create_report_btn')}
                                    <MdOutlineSave className="text-lg" />
                                </>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate('/reports')}
                            className="w-full py-3.5 bg-white text-muted-foreground rounded-xl text-[9px] font-black uppercase tracking-widest border border-border/40 hover:bg-slate-50 transition-all active:scale-95"
                        >
                            {t('common.cancel')}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default ReportForm;