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
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 animate-visible">
      {/* Header Navigation */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/alerts')}
            className="w-9 h-9 bg-white shadow-md rounded-xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-95 border border-border/40 group/back hover:border-primary/20"
          >
            <MdChevronLeft className="text-xl group-hover/back:-translate-x-0.5 transition-transform" />
          </button>
          <div className="space-y-0.5">
            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary mb-0">{t('alerts_page.title', 'Overview')}</p>
            <h1 className="text-xl lg:text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">
              {t('alerts_page.alert', 'Alert')} <span className="text-primary">{t(`alerts_page.types.${alert.type}`, alert.type)}</span> <span className="text-muted-foreground/40 ml-1">#TS{alert.id.toString().padStart(4, '0')}</span>
            </h1>
          </div>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          {(currentUser?.role?.toLowerCase() === 'admin' || (currentUser?.role?.toLowerCase() === 'investigator' && alert.owner_id === currentUser?.id)) && (
            <div className="flex gap-2 flex-1 md:flex-none">
              <button
                onClick={() => navigate(`/alerts/edit/${alert.id}`)}
                className="w-9 h-9 bg-white rounded-xl text-muted-foreground shadow-md border border-border/30 flex items-center justify-center hover:text-primary transition-all active:scale-95"
                title={t('alerts_page.edit_alert', 'Edit')}
              >
                <MdEdit className="text-base" />
              </button>
              <button
                onClick={() => navigate(`/reports/new?alert_id=${alert.id}&alert_type=${alert.type}`)}
                className="flex-1 md:flex-none btn-premium py-2 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center group shadow-lg shadow-primary/10"
              >
                <MdOutlineAnalytics className="text-lg group-hover:scale-110 transition-transform" />
                <span className="ml-2 hidden lg:inline">{t('dashboard.actions.report', 'Generate Dossier')}</span>
              </button>
            </div>
          )}
          <button
            onClick={handleShare}
            className="w-9 h-9 bg-white rounded-xl text-muted-foreground shadow-md border border-border/30 flex items-center justify-center hover:text-primary transition-all active:scale-95"
            title={t('common.share', 'Share')}
          >
            <MdShare className="text-base" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Main Alert Body */}
        <div className="lg:col-span-8 space-y-6">
          {/* Primary View Card */}
          <div className="bg-white shadow-sm rounded-2xl overflow-hidden border border-border/30">
            <div className="p-6 lg:p-8">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6 pb-6 border-b border-border/10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-2xl shadow-inner text-primary">
                    {getAlertTypeIcon(alert.type)}
                  </div>
                  <div className="space-y-0.5">
                    <h2 className="text-lg font-black font-display text-foreground m-0 uppercase tracking-tight leading-tight">{t(`alerts_page.types.${alert.type}`, alert.type)}</h2>
                    <div className="flex items-center gap-1.5 text-muted-foreground text-[9px] font-black uppercase tracking-widest">
                      <MdLocationOn className="text-primary/60 text-base" />
                      <span>{getTranslated(alert.location_name, lang) || getTranslated(alert.region, lang) || t('common.unknown_location', 'Sector Alpha')}</span>
                    </div>
                  </div>
                </div>
                <div className="w-full sm:w-auto">
                  {getStatusBadge(alert.status)}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/60">{t('alerts_page.details', 'Incident Description')}</h3>
                </div>
                <div className="p-4 lg:p-6 bg-slate-50 border border-border/10 rounded-2xl italic">
                  <p className="text-muted-foreground text-xs lg:text-sm font-medium leading-relaxed m-0 opacity-80">
                    "{getTranslated(alert.description, lang)}"
                  </p>
                </div>
              </div>

              {/* Status Action Terminal */}
              {(currentUser?.role?.toLowerCase() === 'admin' || (currentUser?.role?.toLowerCase() === 'investigator' && alert.owner_id === currentUser?.id)) && (
                <div className="mt-8 p-4 bg-slate-950 rounded-2xl text-white relative group overflow-hidden shadow-xl">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-full blur-2xl"></div>
                  <div className="flex items-center justify-between mb-4 relative z-10 px-1 border-b border-white/5 pb-3">
                    <h4 className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-primary/80">
                      <MdRefresh className="text-base animate-spin-slow" /> {t('alerts_page.action_menu', 'Investigation Terminal')}
                    </h4>
                    <span className="text-[8px] font-mono text-white/20 uppercase tracking-widest">{t('common.active_session', 'LOCKED')}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 relative z-10">
                    {alert.status === 'active' && (
                      <>
                        <button onClick={() => handleStatusChange('investigating')} className="py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all">
                          {t('dashboard_sub.alert_status.investigating', 'Investigate')}
                        </button>
                        <button onClick={() => handleStatusChange('resolved')} className="py-2.5 bg-success/80 hover:bg-success border border-success/20 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all">
                          {t('dashboard_sub.alert_status.resolved', 'Resolve')}
                        </button>
                      </>
                    )}
                    {alert.status === 'investigating' && (
                      <>
                        <button onClick={() => handleStatusChange('verified')} className="py-2.5 bg-info/80 hover:bg-info border border-info/20 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all">
                          {t('dashboard_sub.alert_status.confirmed', 'Verify')}
                        </button>
                        <button onClick={() => handleStatusChange('resolved')} className="py-2.5 bg-success/80 hover:bg-success border border-success/20 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all">
                          {t('dashboard_sub.alert_status.resolved', 'Resolve')}
                        </button>
                      </>
                    )}
                    {alert.status === 'verified' && (
                      <button onClick={() => handleStatusChange('resolved')} className="col-span-full py-3 bg-success/80 hover:bg-success border border-success/20 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all">
                        {t('dashboard_sub.alert_status.resolved', 'Mark Resolved')}
                      </button>
                    )}
                    {alert.status === 'resolved' && (
                      <button onClick={() => handleStatusChange('active')} className="col-span-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all">
                        {t('dashboard_sub.alert_status.active', 'Re-activate')}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Geography Card */}
          <div className="bg-white shadow-sm rounded-2xl p-6 lg:p-8 border border-border/30">
            <div className="flex items-center gap-3 mb-6 border-b border-border/10 pb-4">
              <div className="w-1 h-4 bg-primary rounded-full"></div>
              <h3 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em]">{t('alerts_page.location_info', 'Geospatial Telemetry')}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-5 space-y-3">
                <div className="p-3 bg-slate-50/50 rounded-xl border border-border/10">
                  <p className="text-[7px] font-black uppercase tracking-widest text-muted-foreground/50 mb-1">{t('alerts_page.area_name', 'Sector')}</p>
                  <p className="text-[11px] font-black m-0 uppercase tracking-tight">{getTranslated(alert.region, lang) || getTranslated(alert.location_name, lang) || t('common.unknown_location', 'N/A')}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-slate-50/50 rounded-xl border border-border/10">
                    <p className="text-[7px] font-black uppercase tracking-widest text-muted-foreground/50 mb-1">LAT</p>
                    <p className="text-[10px] font-mono font-black m-0">{(alert.latitude || alert.location?.lat || 0).toFixed(4)}</p>
                  </div>
                  <div className="p-3 bg-slate-50/50 rounded-xl border border-border/10">
                    <p className="text-[7px] font-black uppercase tracking-widest text-muted-foreground/50 mb-1">LNG</p>
                    <p className="text-[10px] font-mono font-black m-0">{(alert.longitude || alert.location?.lng || 0).toFixed(4)}</p>
                  </div>
                </div>
              </div>
              <div className="md:col-span-7 bg-slate-50/50 min-h-[140px] rounded-2xl border border-border/10 flex flex-col items-center justify-center text-muted-foreground/20 gap-2 text-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-nature-gradient opacity-[0.03] group-hover:opacity-[0.07] transition-opacity"></div>
                <MdLocationOn className="text-3xl text-primary/20 group-hover:scale-110 transition-transform" />
                <p className="text-[8px] font-black uppercase tracking-[0.2em] text-foreground/30 relative z-10">{t('map_page.map_style', 'Satellite Uplink Active')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Analytics */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white shadow-sm rounded-2xl p-6 lg:p-7 border border-border/30">
            <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-foreground/40 mb-6">{t('alerts_page.summary_label', 'Intelligence Profile')}</h4>
            <div className="space-y-4">
              <div className="flex items-center gap-4 group/item">
                <div className="w-8 h-8 rounded-lg bg-slate-50 border border-border/10 flex items-center justify-center text-primary/40 group-hover/item:text-primary transition-colors">
                  <MdAccessTime className="text-base" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-[7px] font-black uppercase tracking-widest text-muted-foreground/50 m-0">{t('alerts_page.date_time_label', 'Recorded')}</p>
                  <p className="text-[10px] font-black uppercase tracking-tight m-0">{new Date(alert.timestamp).toLocaleString(lang === 'fr' ? 'fr' : 'en', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 group/item">
                <div className="w-8 h-8 rounded-lg bg-slate-50 border border-border/10 flex items-center justify-center text-primary/40 group-hover/item:text-primary transition-colors">
                  <MdInfo className="text-base" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-[7px] font-black uppercase tracking-widest text-muted-foreground/50 m-0">{t('alerts_page.reported_by', 'Source Agent')}</p>
                  <p className="text-[10px] font-black uppercase tracking-tight m-0">{getTranslated(alert.source, lang)}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 group/item">
                <div className="w-8 h-8 rounded-lg bg-slate-50 border border-border/10 flex items-center justify-center text-primary/40 group-hover/item:text-primary transition-colors">
                  <MdOutlineAnalytics className="text-base" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-[7px] font-black uppercase tracking-widest text-muted-foreground/50 m-0">{t('map_page.severity', 'Primary Priority')}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className={`h-1.5 w-8 rounded-full ${getSeverityColor(alert.severity, alert.type)} opacity-60`}></div>
                    <span className="text-[9px] font-black uppercase text-foreground">{t(`alerts_page.severity.${alert.severity}`, alert.severity)}</span>
                  </div>
                </div>
              </div>

              {/* Visibility Classification Selector */}
              {(currentUser?.role === 'admin' || (currentUser?.role === 'investigator' && alert.owner_id === currentUser?.id)) && (
                <div className="pt-4 border-t border-border/10">
                  <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-border/10 group/select">
                    <MdOutlineShield className="text-primary/40 text-lg group-hover/select:text-primary transition-colors" />
                    <div className="flex-1">
                      <p className="text-[7px] font-black uppercase tracking-widest text-muted-foreground/40 mb-0.5">{t('common.visibility_settings', 'Clearance')}</p>
                      <select
                        value={alert.visibility || 'public'}
                        onChange={(e) => handleVisibilityChange(e.target.value)}
                        className="w-full bg-transparent border-none p-0 text-[10px] font-black focus:ring-0 cursor-pointer uppercase tracking-tight text-foreground"
                      >
                        <option value="public">{t('common.public', 'Unrestricted')}</option>
                        <option value="organization">{t('common.my_organization', 'Authorized')}</option>
                        <option value="private">{t('common.private_visibility', 'Restricted')}</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* System Warning Card */}
          <div className="p-4 bg-red-50/50 border border-red-100 rounded-xl flex items-start gap-3">
            <MdWarning className="text-base text-red-500 mt-0.5" />
            <div>
              <h4 className="text-[8px] font-black uppercase tracking-widest text-red-600 mb-0.5">{t('alerts_page.important', 'Observation Protocol')}</h4>
              <p className="text-[9px] font-medium leading-relaxed m-0 text-red-500/70">
                {t('alerts_page.warning_message', 'Verify telemetry before field deployment.')}
              </p>
            </div>
          </div>

          {/* Action Log */}
          <div className="bg-white shadow-sm rounded-2xl p-5 border border-border/30">
            <div className="flex items-center gap-2 mb-4">
              <MdNotificationsActive className="text-primary/40 text-base" />
              <h4 className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 m-0">{t('alerts_page.activity_log', 'Activity Log')}</h4>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3 relative">
                <div className="absolute left-[3px] top-[18px] bottom-0 w-px bg-slate-100"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 relative z-10 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                <div className="space-y-0.5">
                  <p className="text-[9px] font-black uppercase tracking-widest text-emerald-600 m-0 leading-none">{t('alerts_page.reported', 'Registered')}</p>
                  <p className="text-[9px] font-medium text-muted-foreground/60 m-0 leading-tight">{t('alerts_page.issue_reported', 'Logged by')} {getTranslated(alert.source, lang)}</p>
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
