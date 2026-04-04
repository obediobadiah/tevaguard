import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    MdChevronLeft,
    MdLocationOn,
    MdAccessTime,
    MdPerson,
    MdVerified,
    MdInfo,
    MdEdit,
    MdDelete,
    MdLocalFireDepartment,
    MdOutlineForest,
    MdWater,
    MdPets,
    MdPhotoCamera,
    MdShare,
    MdNotificationsActive,
    MdOutlineAnalytics,
    MdWarning,
    MdCheckCircle,
    MdHourglassEmpty,
    MdCancel,
    MdPrint,
    MdFileDownload,
    MdOutlineShield
} from 'react-icons/md';

import { reportAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useTranslation } from 'react-i18next';

const ReportDetails = () => {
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
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Inline Edit State
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        const fetchReport = async () => {
            setLoading(true);
            try {
                const response = await reportAPI.getReport(id);
                const reportData = response.data;

                // Map to UI-friendly structure
                setReport({
                    id: reportData.id,
                    type: reportData.report_type,
                    title: reportData.title,
                    description: reportData.description,
                    status: reportData.status,
                    created_at: reportData.created_at,
                    file_format: reportData.file_format,
                    parameters: reportData.parameters || {},
                    file_path: reportData.file_path,
                    visibility: reportData.visibility || 'public',
                    owner_id: reportData.created_by_id, // For ownership check
                    created_by: reportData.created_by,
                    alerts: reportData.alerts || []
                });
                setEditTitle(getTranslated(reportData.title, lang));
                setError(null);
            } catch (err) {
                console.error('Error fetching report details:', err);
                setError(t('reports.details.error_load', 'Failed to load report from the archive'));
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchReport();
        }
    }, [id]);

    if (error) {
        return (
            <div className="flex flex-col justify-center items-center h-[70vh]">
                <MdWarning className="text-5xl text-error mb-4" />
                <h3 className="text-xl font-black uppercase text-foreground">{t('common.error', 'Error')}</h3>
                <p className="text-muted-foreground mt-2">{error}</p>
                <button
                    onClick={() => navigate('/reports')}
                    className="mt-8 btn-premium py-3 px-8 rounded-xl text-[10px] font-black uppercase tracking-widest"
                >
                    {t('reports.details.back_to_reports', 'Back to Reports')}
                </button>
            </div>
        );
    }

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
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground mt-4 pl-1">{t('common.loading', 'Loading...')}</p>
                </div>
            </div>
        );
    }

    const getReportTypeIcon = (type) => {
        switch (type) {
            case 'fire': return <MdLocalFireDepartment className="text-error" />;
            case 'deforestation': return <MdOutlineForest className="text-warning" />;
            case 'pollution': return <MdWater className="text-info" />;
            case 'poaching': return <MdPets className="text-secondary" />;
            default: return <MdInfo />;
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'completed':
            case 'verified':
                return (
                    <div className="px-4 py-2 bg-success/5 text-success rounded-full border border-success/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                        <MdCheckCircle className="text-lg" /> {t('reports_page.status.finished', 'Completed')}
                    </div>
                );
            case 'processing':
            case 'pending':
                return (
                    <div className="px-4 py-2 bg-warning/5 text-warning rounded-full border border-warning/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                        <MdHourglassEmpty className="text-lg" /> {t('reports_page.status.preparing', 'Processing')}
                    </div>
                );
            case 'failed':
            case 'rejected':
                return (
                    <div className="px-4 py-2 bg-error/5 text-error rounded-full border border-error/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                        <MdCancel className="text-lg" /> {t('reports_page.status.failed', 'Failed')}
                    </div>
                );
            default:
                return (
                    <div className="px-4 py-2 bg-muted/5 text-muted-foreground rounded-full border border-muted/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                        <MdInfo className="text-lg" /> {t(`reports_page.status.${status}`, status)}
                    </div>
                );
        }
    };

    const handleVisibilityChange = async (newVisibility) => {
        try {
            await reportAPI.updateReport(id, { visibility: newVisibility });
            setReport(prev => ({ ...prev, visibility: newVisibility }));
            showToast(t('reports.details.visibility_updated', 'Report set as ') + newVisibility, "success");
        } catch (error) {
            console.error("Failed to update visibility", error);
            showToast(t('reports.details.visibility_update_failed', 'Failed to update privacy settings'), "error");
        }
    };

    const handleUpdateTitle = async () => {
        if (!editTitle.trim()) return;
        setUpdating(true);
        try {
            await reportAPI.updateReport(id, { title: editTitle });
            setReport(prev => ({ ...prev, title: editTitle }));
            setIsEditing(false);
            showToast(t('reports.details.title_updated', 'Report title updated'), "success");
        } catch (error) {
            console.error("Failed to update title", error);
            showToast(t('reports.form.error_submit', 'Failed to update report'), "error");
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 lg:py-16 animate-visible">
            {/* Header / Actions Row */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-12 lg:mb-20">
                <div className="flex items-center gap-4 lg:gap-6">
                    <button
                        onClick={() => navigate('/reports')}
                        className="w-10 h-10 lg:w-12 lg:h-12 bg-white shadow-xl rounded-xl lg:rounded-2xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90 border border-border/50"
                    >
                        <MdChevronLeft className="text-2xl lg:text-3xl" />
                    </button>
                    <div>
                        <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-1">{t('reports.details.title', 'Details')}</p>
                        <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">{t('reports.details.report_prefix', 'Report')} <span className="text-primary italic">{t('reports.details.report_suffix', 'Summary')}</span> #{report.id.toString().padStart(4, '0')}</h1>
                    </div>
                </div>

                <div className="flex gap-3 lg:gap-4 w-full lg:w-auto">
                    {report.status === 'completed' && (
                        <a
                            href={`${process.env.REACT_APP_API_URL || ''}/api/reports/download/${report.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 lg:flex-none btn-premium rounded-xl lg:rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center group shadow-2xl shadow-primary/20"
                        >
                            <MdFileDownload className="text-xl group-hover:translate-y-0.5 transition-transform" />
                        </a>
                    )}
                    {(currentUser?.role === 'admin' || report.created_by_id === currentUser?.id) && (
                        <button
                            onClick={() => navigate(`/reports/edit/${report.id}`)}
                            className="w-11 h-11 lg:w-14 lg:h-14 bg-white rounded-xl lg:rounded-2xl text-muted-foreground shadow-xl border border-border/30 flex items-center justify-center hover:text-primary transition-all active:scale-90"
                            title={t('common.edit', 'Full Edit')}
                        >
                            <MdEdit className="text-xl" />
                        </button>
                    )}
                    <button
                        onClick={() => window.print()}
                        className="w-11 h-11 lg:w-14 lg:h-14 bg-white rounded-xl lg:rounded-2xl text-muted-foreground shadow-xl border border-border/30 flex items-center justify-center hover:text-primary transition-all active:scale-90"
                    >
                        <MdPrint className="text-xl" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10">
                {/* Main Intelligence Body */}
                <div className="lg:col-span-2 space-y-6 lg:space-y-10">
                    {/* Primary View */}
                    <div className="bg-white shadow-[0_30px_80px_rgba(0,0,0,0.05)] rounded-[2rem] lg:rounded-[3rem] overflow-hidden border border-border/30">
                        <div className="h-2 bg-gradient-to-r from-primary via-secondary to-primary"></div>
                        <div className="p-6 lg:p-10">
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-8 lg:mb-10">
                                <div className="flex items-center gap-4 lg:gap-6">
                                    <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-[1.5rem] lg:rounded-[2rem] bg-slate-50 flex items-center justify-center text-3xl lg:text-4xl shadow-lg transition-transform hover:scale-105 duration-500 text-primary">
                                        <MdOutlineAnalytics />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <h2 className="text-xl lg:text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-tight">{getTranslated(report.title, lang)}</h2>
                                        </div>
                                        <div className="flex items-center gap-2 text-muted-foreground mt-1.5 lg:mt-2">
                                            <span className="text-[10px] lg:text-xs font-black uppercase tracking-widest text-primary italic">{t(`report_templates.${report.type}`, report.type)} {t('reports.details.type_suffix', 'type')}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="w-full sm:w-auto">
                                    {getStatusBadge(report.status)}
                                </div>
                            </div>

                            <div className="space-y-6 lg:space-y-8">
                                <div className="flex items-center gap-3">
                                    <div className="h-0.5 w-6 lg:w-8 bg-primary/30 rounded-full"></div>
                                    <h3 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-primary">{t('reports.details.summary', 'Summary')}</h3>
                                </div>
                                <div className="relative p-6 lg:p-8 bg-slate-50/50 rounded-[1.5rem] lg:rounded-[2.5rem] border border-border/10 italic">
                                    <p className="text-muted-foreground text-base lg:text-lg font-medium leading-[1.8] m-0">
                                        "{getTranslated(report.description, lang) || t('reports.details.summary_placeholder', { type: t(`report_templates.${report.type}`, report.type.replace('_', ' ')) })}"
                                    </p>
                                    <MdOutlineAnalytics className="absolute top-4 right-4 text-2xl lg:text-3xl text-primary/10" />
                                </div>
                            </div>

                            <div className="mt-8 lg:mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {report.created_by && (
                                    <div className="p-5 lg:p-6 bg-slate-50 rounded-2xl lg:rounded-3xl border border-border/20">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-black text-xs">
                                                {report.created_by?.full_name?.charAt(0) || 'U'}
                                            </div>
                                            <p className="font-bold text-foreground text-sm m-0">{report.created_by?.full_name || t('alerts_page.system', 'System')}</p>
                                        </div>
                                    </div>
                                )}
                                <div className="p-5 lg:p-6 bg-slate-50 rounded-2xl lg:rounded-3xl border border-border/20">
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{t('reports.details.created_at', 'Created At')}</p>
                                    <div className="flex items-center gap-3">
                                        <MdAccessTime className="text-primary text-xl" />
                                        <p className="font-bold text-foreground text-sm m-0">{new Date(report.created_at).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Linked Alerts */}
                    <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
                        <div className="flex items-center gap-3 mb-8 lg:mb-10">
                            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
                            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">{t('reports.details.included_alerts', 'Included Alerts')} ({report.alerts?.length || 0})</h3>
                        </div>

                        {report.alerts && report.alerts.length > 0 ? (
                            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 no-scrollbar">
                                {report.alerts.map(alert => (
                                    <div key={alert.id} className="p-4 lg:p-6 bg-slate-50 rounded-2xl border border-border/20 hover:border-primary/30 transition-all group">
                                        <div className="flex justify-between items-start gap-4">
                                            <div className="flex items-start gap-4">
                                                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-white border border-border/50 flex items-center justify-center text-xl lg:text-2xl text-primary shadow-sm group-hover:scale-110 transition-transform">
                                                    {getReportTypeIcon(alert.type)}
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">#{alert.id}</p>
                                                    <h4 className="text-sm font-bold text-foreground line-clamp-1">{getTranslated(alert.location_name) || getTranslated(alert.region) || t('common.unknown_location', 'Unknown Location')}</h4>
                                                    <div className="flex items-center gap-3 mt-1.5">
                                                        <div className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                                                            <MdAccessTime /> {new Date(alert.timestamp).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}
                                                        </div>
                                                        <div className="px-2 py-0.5 bg-white border border-border/50 rounded-md text-[8px] font-black uppercase tracking-widest text-muted-foreground italic">
                                                            {t(`alerts_page.types.${alert.type}`, alert.type)}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => navigate(`/alerts/${alert.id}`)}
                                                className="px-3 py-1.5 bg-white border border-border/50 rounded-lg text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary hover:border-primary transition-all"
                                            >
                                                {t('reports.details.view_details', 'View')}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-10 bg-slate-50 rounded-3xl border border-dashed border-border/50 text-center">
                                <p className="text-xs font-bold text-muted-foreground opacity-50">{t('reports.details.no_alerts', 'No specific alerts linked to this report.')}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6 lg:space-y-8">
                    {/* Document Stats Card */}
                    <div className="bg-slate-900 rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-8 text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-colors"></div>
                        <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-white/40 mb-6 lg:mb-8 flex items-center gap-2">
                            {t('reports.details.summary_info', 'Summary Info')}
                        </h4>
                        <div className="space-y-6 relative z-10">
                            <div className="flex justify-between items-end border-b border-white/10 pb-4">
                                <div>
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-primary mb-1">{t('reports.details.file_format', 'File Format')}</p>
                                    <p className="text-xl font-bold m-0">{report.file_format?.toUpperCase() || 'DATA'}</p>
                                </div>
                                <MdFileDownload className="text-3xl text-white/20" />
                            </div>
                            <div className="flex justify-between items-end border-b border-white/10 pb-4">
                                <div>
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-primary mb-1">{t('reports.details.charts_included', 'Charts Included')}</p>
                                    <p className="text-xl font-bold m-0">{report.parameters.include_charts ? t('common.yes', 'YES') : t('common.no', 'NO')}</p>
                                </div>
                                <MdOutlineAnalytics className="text-3xl text-white/20" />
                            </div>
                        </div>
                        {report.status === 'completed' && (
                            <button
                                onClick={() => window.open(`${process.env.REACT_APP_API_URL || ''}/api/reports/download/${report.id}`)}
                                className="w-full mt-8 py-3.5 lg:py-4 bg-primary text-white rounded-xl lg:rounded-2xl text-[10px] lg:text-[11px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all relative z-10"
                            >
                                {t('reports.details.download_report', 'Download Report')}
                            </button>
                        )}
                    </div>

                    {/* Metadata Detail */}
                    <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-8 border border-border/30 relative">
                        <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-foreground mb-6 lg:mb-8">{t('reports.details.statut', 'Statut')}</h4>
                        <div className="space-y-5 lg:space-y-6">
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('reports.details.report_state_label', 'Report State')}</span>
                                <span className="text-[10px] font-black uppercase text-foreground">{t(`reports_page.status.${report.status === 'processing' ? 'preparing' : report.status === 'completed' ? 'finished' : report.status}`, report.status)}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('reports.details.security_layer', 'Security')}</span>
                                <span className="text-[10px] font-black uppercase text-foreground">{t('reports.details.active_state', 'Active')}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('reports.details.encryption_layer', 'Encryption')}</span>
                                <span className="text-[10px] font-black uppercase text-foreground">{t('reports.details.secure_state', 'Secure')}</span>
                            </div>

                            {/* Visibility Classification Selector */}
                            {(currentUser?.role === 'admin' || (currentUser?.role === 'investigator' && report.created_by_id === currentUser?.id)) && (
                                <div className="pt-4 group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                            <MdOutlineShield className="text-lg" />
                                        </div>
                                         <div className="flex-1">
                                             <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground mb-0.5 group-hover:text-primary transition-colors">{t('alerts.declare.who_can_see', 'Visibility')}</p>
                                            <select
                                                value={report.visibility || 'public'}
                                                onChange={(e) => handleVisibilityChange(e.target.value)}
                                                className="w-full bg-transparent border-none p-0 text-[10px] font-bold focus:ring-0 cursor-pointer uppercase tracking-wider text-foreground select-none"
                                            >
                                                <option value="public">{t('alerts.declare.public', 'Everyone')}</option>
                                                <option value="organization">{t('alerts.declare.organization', 'My Group')}</option>
                                                <option value="private">{t('alerts.declare.private', 'Only Me')}</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* System Warning */}
                    <div className="p-6 lg:p-8 bg-error/5 border border-error/10 rounded-[1.75rem] lg:rounded-[2.5rem] flex items-start gap-3 lg:gap-4">
                        <MdWarning className="text-xl lg:text-2xl text-error mt-0.5" />
                        <div>
                            <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-error mb-2">{t('alerts_page.important', 'Important!')}</h4>
                            <p className="text-[11px] lg:text-xs font-medium leading-relaxed m-0 text-error/80">
                                {t('reports.details.warning_message', 'These reports contain sensitive information. Please make sure you have the right to share this data before doing so.')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportDetails;
