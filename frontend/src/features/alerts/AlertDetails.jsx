import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    MdChevronLeft,
    MdLocationOn,
    MdAccessTime,
    MdInfo,
    MdEdit,
    MdDelete,
    MdLocalFireDepartment,
    MdOutlineForest,
    MdWater,
    MdPets,
    MdNotificationsActive,
    MdOutlineAnalytics,
    MdWarning,
    MdCheckCircle,
    MdRefresh,
    MdShare,
    MdOutlineShield
} from 'react-icons/md';
import { alertAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useTranslation } from 'react-i18next';

const AlertDetails = () => {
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
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const { showToast } = useToast();
    const [alert, setAlert] = useState(null);
    const [loading, setLoading] = useState(true);

    const handleShare = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url).then(() => {
            showToast('success', t('common.link_copied', 'Link copied to clipboard!'));
        }).catch(() => {
            const el = document.createElement('textarea');
            el.value = url;
            document.body.appendChild(el);
            el.select();
            document.execCommand('copy');
            document.body.removeChild(el);
            showToast('success', t('common.link_copied', 'Link copied to clipboard!'));
        });
    };

    useEffect(() => {
        const fetchAlert = async () => {
            try {
                setLoading(true);
                const response = await alertAPI.getAlert(id);
                setAlert(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Failed to fetch alert details", error);
                setLoading(false);
            }
        };

        if (id) {
            fetchAlert();
        }
    }, [id]);

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center h-[70vh] relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-primary/5 rounded-full blur-[100px] animate-pulse"></div>
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-24 h-24 relative mb-10">
                        <div className="absolute inset-0 border-[3px] border-primary/20 rounded-full animate-ping"></div>
                        <div className="absolute inset-0 border-t-[3px] border-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <MdNotificationsActive className="text-3xl text-primary animate-pulse-soft" />
                        </div>
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground mt-4 pl-1">{t('common.loading', 'Loading...')}</p>
                </div>
            </div>
        );
    }

    const getAlertTypeIcon = (type) => {
        switch (type) {
            case 'fire': return <MdLocalFireDepartment className="text-error" />;
            case 'deforestation': return <MdOutlineForest className="text-warning" />;
            case 'pollution': return <MdWater className="text-info" />;
            case 'poaching': return <MdPets className="text-secondary" />;
            default: return <MdWarning className="text-warning" />;
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'active':
                return <span className="px-4 py-1.5 bg-error/10 text-error text-[10px] font-black uppercase tracking-[0.2em] rounded-full flex items-center gap-2 border border-error/10"><MdNotificationsActive className="text-lg" /> {t('dashboard_sub.alert_status.active', 'High Priority')}</span>;
            case 'investigating':
                return <span className="px-4 py-1.5 bg-warning/10 text-warning text-[10px] font-black uppercase tracking-[0.2em] rounded-full flex items-center gap-2 border border-warning/10"><MdInfo className="text-lg" /> {t('dashboard_sub.alert_status.investigating', 'Checking')}</span>;
            case 'verified':
                return <span className="px-4 py-1.5 bg-info/10 text-info text-[10px] font-black uppercase tracking-[0.2em] rounded-full flex items-center gap-2 border border-info/10"><MdCheckCircle className="text-lg" /> {t('dashboard_sub.alert_status.confirmed', 'Verified')}</span>;
            case 'resolved':
                return <span className="px-4 py-1.5 bg-success/10 text-success text-[10px] font-black uppercase tracking-[0.2em] rounded-full flex items-center gap-2 border border-success/10"><MdCheckCircle className="text-lg" /> {t('dashboard_sub.alert_status.resolved', 'Resolved')}</span>;
            default:
                return <span className="px-4 py-1.5 bg-muted text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] rounded-full">{status}</span>;
        }
    };

    const handleStatusChange = async (newStatus) => {
        try {
            await alertAPI.updateAlertStatus(id, { status: newStatus });
            setAlert(prev => ({ ...prev, status: newStatus }));
        } catch (error) {
            console.error("Failed to update status", error);
            showToast("Failed to update status. Please try again.", "error");
        }
    };

    const getSeverityColor = (severity, type) => {
        const typeColorMap = {
            fire: { high: 'bg-red-600', medium: 'bg-red-400', low: 'bg-red-200' },
            deforestation: { high: 'bg-emerald-700', medium: 'bg-emerald-500', low: 'bg-emerald-300' },
            pollution: { high: 'bg-cyan-700', medium: 'bg-cyan-500', low: 'bg-cyan-300' },
            fishing: { high: 'bg-blue-700', medium: 'bg-blue-500', low: 'bg-blue-300' },
            inland_fishing_risk: { high: 'bg-sky-700', medium: 'bg-sky-500', low: 'bg-sky-300' },
            mining: { high: 'bg-amber-700', medium: 'bg-amber-500', low: 'bg-amber-300' },
        };
        const colorSet = typeColorMap[type] || { high: 'bg-slate-600', medium: 'bg-slate-400', low: 'bg-slate-300' };
        return colorSet[severity] || 'bg-muted';
    };

    const handleVisibilityChange = async (newVisibility) => {
        try {
            await alertAPI.updateAlert(id, { visibility: newVisibility });
            setAlert(prev => ({ ...prev, visibility: newVisibility }));
        } catch (error) {
            console.error("Failed to update visibility", error);
            showToast("Failed to update privacy settings.", "error");
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 lg:py-12 animate-visible">
            {/* Header Navigation */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8 lg:mb-12">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/alerts')}
                        className="w-10 h-10 lg:w-12 lg:h-12 bg-white shadow-xl rounded-xl lg:rounded-2xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90 border border-border/50"
                    >
                        <MdChevronLeft className="text-2xl lg:text-3xl" />
                    </button>
                    <div>
                        <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-1">{t('alerts_page.title', 'Overview')}</p>
                        <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">{t('alerts_page.alert', 'Alert')} <span className="text-primary italic">#{alert.id.toString().padStart(4, '0')}</span></h1>
                    </div>
                </div>

                <div className="flex gap-3 lg:gap-4 w-full lg:w-auto">
                    {(currentUser?.role?.toLowerCase() === 'admin' || (currentUser?.role?.toLowerCase() === 'investigator' && alert.owner_id === currentUser?.id)) && (
                        <div className="flex gap-2 w-full lg:w-auto">
                            <button
                                onClick={() => navigate(`/alerts/edit/${alert.id}`)}
                                className="flex-1 lg:flex-none bg-white p-3 lg:p-4 rounded-xl lg:rounded-2xl text-primary shadow-xl border border-border/30 hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2 group"
                            >
                                <MdEdit className="text-xl group-hover:rotate-12 transition-transform" />
                                <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap">{t('alerts_page.edit_alert', 'Edit Alert')}</span>
                            </button>
                            <button
                                onClick={() => navigate(`/reports/new?alert_id=${alert.id}&alert_type=${alert.type}`)}
                                className="flex-1 lg:flex-none btn-premium p-3 lg:p-4 rounded-xl lg:rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 group"
                            >
                                <MdOutlineAnalytics className="text-xl group-hover:scale-110 transition-transform" />
                                <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap">{t('dashboard.actions.report', 'Report This Alert')}</span>
                            </button>
                        </div>
                    )}
                    <button
                        onClick={handleShare}
                        title={t('common.share', 'Share / Copy Link')}
                        className="w-11 h-11 lg:w-14 lg:h-14 bg-white rounded-xl lg:rounded-2xl text-muted-foreground shadow-xl border border-border/30 flex items-center justify-center hover:text-primary transition-all active:scale-90"
                    >
                        <MdShare className="text-xl" />
                    </button>
                </div>
            </div>
            <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10">
                {/* Main Alert Body */}
                <div className="lg:col-span-2 space-y-6 lg:space-y-10">
                    {/* Primary View Card */}
                    <div className="bg-white shadow-[0_30px_80px_rgba(0,0,0,0.05)] rounded-[2rem] lg:rounded-[3rem] overflow-hidden border border-border/30 relative">
                        <div className={`absolute top-0 left-0 w-full h-1.5 lg:h-2 ${getSeverityColor(alert.severity, alert.type)}`}></div>
                        <div className="p-6 lg:p-10">
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-8 lg:mb-10">
                                <div className="flex items-center gap-4 lg:gap-6">
                                    <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-[1.5rem] lg:rounded-[2rem] bg-slate-50 flex items-center justify-center text-3xl lg:text-4xl shadow-lg transition-transform hover:scale-105 duration-500">
                                        {getAlertTypeIcon(alert.type)}
                                    </div>
                                    <div>
                                        <h2 className="text-xl lg:text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-tight">{t(`alerts_page.types.${alert.type}`, alert.type)}</h2>
                                        <div className="flex items-center gap-2 text-muted-foreground mt-1.5 lg:mt-2">
                                            <MdLocationOn className="text-primary text-xl" />
                                            <span className="text-[10px] lg:text-xs font-black uppercase tracking-widest">{getTranslated(alert.region, lang) || getTranslated(alert.location_name, lang) || t('common.unknown_location', 'Unknown Location')}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="w-full sm:w-auto">
                                    {getStatusBadge(alert.status)}
                                </div>
                            </div>

                            <div className="space-y-6 lg:space-y-8">
                                <div className="flex items-center gap-3">
                                    <div className="h-0.5 w-6 lg:w-8 bg-primary/30 rounded-full"></div>
                                    <h3 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-primary">{t('alerts_page.details', 'Details')}</h3>
                                </div>
                                <div className="relative p-6 lg:p-8 bg-slate-50/50 rounded-[1.5rem] lg:rounded-[2.5rem] border border-border/10 italic">
                                    <p className="text-muted-foreground text-base lg:text-lg font-medium leading-[1.8] m-0">
                                        "{getTranslated(alert.description, lang)}"
                                    </p>
                                    <MdOutlineAnalytics className="absolute top-4 right-4 text-2xl lg:text-3xl text-primary/10" />
                                </div>
                            </div>

                            {/* Status Action Terminal */}
                            {(currentUser?.role?.toLowerCase() === 'admin' || (currentUser?.role?.toLowerCase() === 'investigator' && alert.owner_id === currentUser?.id)) && (
                                <div className="mt-8 lg:mt-12 p-6 lg:p-8 bg-slate-900 rounded-[1.5rem] lg:rounded-[2.5rem] text-white overflow-hidden relative group">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-colors"></div>
                                    <h4 className="flex items-center gap-3 text-sm lg:text-base font-black font-display uppercase tracking-[0.2em] mb-6 lg:mb-8 relative z-10">
                                        <MdRefresh className="text-lg animate-spin-slow" /> {t('alerts_page.action_menu', 'Action Menu')}
                                    </h4>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4 relative z-10">
                                        {alert.status === 'active' && (
                                            <>
                                                <button onClick={() => handleStatusChange('investigating')} className="w-full py-3.5 lg:py-4 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl lg:rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest transition-all">
                                                    {t('dashboard_sub.alert_status.investigating', 'Start Checking')}
                                                </button>
                                                <button onClick={() => handleStatusChange('resolved')} className="w-full py-3.5 lg:py-4 bg-success rounded-xl lg:rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest shadow-xl shadow-success/20 hover:scale-[1.02] transition-all">
                                                    {t('dashboard_sub.alert_status.resolved', 'Resolve Alert')}
                                                </button>
                                            </>
                                        )}
                                        {alert.status === 'investigating' && (
                                            <>
                                                <button onClick={() => handleStatusChange('verified')} className="w-full py-3.5 lg:py-4 bg-info rounded-xl lg:rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest shadow-xl shadow-info/20 hover:scale-[1.02] transition-all">
                                                    {t('dashboard_sub.alert_status.confirmed', 'Verify Issue')}
                                                </button>
                                                <button onClick={() => handleStatusChange('resolved')} className="w-full py-3.5 lg:py-4 bg-success rounded-xl lg:rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest shadow-xl shadow-success/20 hover:scale-[1.02] transition-all">
                                                    {t('dashboard_sub.alert_status.resolved', 'Resolve Alert')}
                                                </button>
                                            </>
                                        )}
                                        {alert.status === 'verified' && (
                                            <button onClick={() => handleStatusChange('resolved')} className="col-span-full w-full py-4 lg:py-5 bg-success rounded-xl lg:rounded-2xl text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-success/30 hover:scale-[1.01] transition-all">
                                                {t('dashboard_sub.alert_status.resolved', 'Mark as Resolved')}
                                            </button>
                                        )}
                                        {alert.status === 'resolved' && (
                                            <button onClick={() => handleStatusChange('active')} className="col-span-full w-full py-4 lg:py-5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl lg:rounded-2xl text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] transition-all">
                                                {t('dashboard_sub.alert_status.active', 'Re-activate Alert')}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30 overflow-hidden relative">
                        <div className="flex items-center gap-3 mb-6 lg:mb-8">
                            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
                            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">{t('alerts_page.location_info', 'Location Info')}</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                            <div className="space-y-4">
                                <div className="p-4 lg:p-6 bg-slate-50 rounded-[1.25rem] lg:rounded-2xl border border-border/30 hover:border-primary/30 transition-colors group">
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1 group-hover:text-primary transition-colors">{t('alerts_page.area_name', 'Area Name')}</p>
                                    <p className="text-sm font-bold m-0">{getTranslated(alert.region, lang) || getTranslated(alert.location_name, lang) || t('common.unknown_location', 'Unknown Location')}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-3 lg:gap-4">
                                    <div className="p-4 lg:p-6 bg-slate-50 rounded-[1.25rem] lg:rounded-2xl border border-border/30">
                                        <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{t('common.latitude', 'Latitude')}</p>
                                        <p className="text-sm font-mono font-bold m-0">{alert.latitude || alert.location?.lat || 'N/A'}</p>
                                    </div>
                                    <div className="p-4 lg:p-6 bg-slate-50 rounded-[1.25rem] lg:rounded-2xl border border-border/30">
                                        <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{t('common.longitude', 'Longitude')}</p>
                                        <p className="text-sm font-mono font-bold m-0">{alert.longitude || alert.location?.lng || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-muted min-h-[160px] lg:min-h-[220px] rounded-[1.5rem] lg:rounded-[2rem] border border-border/30 flex flex-col items-center justify-center text-muted-foreground/30 gap-4 p-6 lg:p-8 text-center bg-nature-gradient opacity-80 relative overflow-hidden group">
                                <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors"></div>
                                <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-white flex items-center justify-center text-primary shadow-2xl relative z-10 transition-transform group-hover:scale-110">
                                    <MdLocationOn className="text-2xl lg:text-3xl" />
                                </div>
                                <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.3em] relative z-10 text-foreground/50">{t('map_page.map_style', 'Map')}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Analytics */}
                <div className="space-y-6 lg:space-y-8">
                    <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-8 border border-border/30 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1.5 lg:w-2 h-full bg-primary/20"></div>
                        <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-foreground mb-6 lg:mb-8 pl-2">{t('alerts_page.summary_label', 'Summary')}</h4>
                        <div className="space-y-5 lg:space-y-6">
                            <div className="flex items-center gap-4 group">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                    <MdAccessTime className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">{t('alerts_page.date_time_label', 'Date & Time')}</p>
                                    <p className="text-xs font-bold">{new Date(alert.timestamp).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 group">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                    <MdInfo className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">{t('alerts_page.reported_by', 'Reported By')}</p>
                                    <p className="text-xs font-bold">{getTranslated(alert.source, lang)}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 group">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                    <MdOutlineAnalytics className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">{t('map_page.severity', 'Priority Level')}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className={`h-1.5 w-10 lg:w-12 rounded-full ${getSeverityColor(alert.severity, alert.type)}`}></div>
                                        <span className="text-[9px] lg:text-[10px] font-black uppercase text-foreground">{t(`alerts_page.severity.${alert.severity}`, alert.severity)}</span>
                                    </div>
                                </div>
                            </div>

                            {alert.created_by && (
                                <div className="flex items-center gap-4 group">
                                    <div className="w-10 h-10 rounded-[0.75rem] flex items-center justify-center text-primary group-hover:scale-110 transition-transform bg-primary/10">
                                        <div className="w-full h-full rounded-[0.75rem] flex items-center justify-center font-black text-[14px]">
                                            {alert.created_by?.full_name?.charAt(0) || 'S'}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">{t('alerts_page.investigator_assigned', 'Investigator')}</p>
                                        <p className="text-xs font-bold">{alert.created_by?.full_name || t('alerts_page.system', 'System')}</p>
                                    </div>
                                </div>
                            )}

                            {/* Visibility Classification Selector */}
                            {(currentUser?.role === 'admin' || (currentUser?.role === 'investigator' && alert.owner_id === currentUser?.id)) && (
                                <div className="pt-4 border-t border-border/30 group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                            <MdOutlineShield className="text-xl" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1 group-hover:text-primary transition-colors">{t('common.visibility_settings', 'Visibility Settings')}</p>
                                            <select
                                                value={alert.visibility || 'public'}
                                                onChange={(e) => handleVisibilityChange(e.target.value)}
                                                className="w-full bg-transparent border-none p-0 text-xs font-bold focus:ring-0 cursor-pointer uppercase tracking-wider text-foreground select-none"
                                            >
                                                <option value="public">{t('common.public', 'Public')}</option>
                                                <option value="organization">{t('common.my_organization', 'My Organization')}</option>
                                                <option value="private">{t('common.private_visibility', 'Private')}</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* System Warning Card */}
                    <div className="bg-error/5 rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-8 border border-error/10 text-error shadow-sm">
                        <div className="flex items-center gap-3 mb-4 lg:mb-6">
                            <MdWarning className="text-xl lg:text-2xl" />
                            <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em]">{t('alerts_page.important', 'Important!')}</h4>
                        </div>
                        <p className="text-[11px] lg:text-xs font-medium leading-relaxed m-0 opacity-80">
                            {t('alerts_page.warning_message', 'This issue needs to be checked carefully. Please make sure all details are correct before taking action.')}
                        </p>
                    </div>

                    {/* Action Log */}
                    <div className="bg-white shadow-xl rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-8 border border-border/30">
                        <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground mb-5 lg:mb-6">{t('alerts_page.activity_log', 'Activity Log')}</h4>
                        <div className="space-y-4">
                            <div className="flex items-start gap-4">
                                <div className="w-1 h-8 bg-success/30 rounded-full mt-1"></div>
                                <div>
                                    <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-success m-0">{t('alerts_page.reported', 'Reported')}</p>
                                    <p className="text-[9px] lg:text-[10px] font-bold text-muted-foreground m-0">{t('alerts_page.issue_reported', 'The issue was reported by')} {getTranslated(alert.source, lang)}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-1 h-8 bg-primary/30 rounded-full mt-1"></div>
                                <div>
                                    <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-primary m-0">{t('alerts_page.system_log', 'System Log')}</p>
                                    <p className="text-[9px] lg:text-[10px] font-bold text-muted-foreground m-0">{t('alerts_page.saved_db', 'Details saved to our database')}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default AlertDetails;
