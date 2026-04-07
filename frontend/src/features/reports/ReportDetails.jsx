import React, { useState, useEffect, useRef } from 'react';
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

    // Ref for the printable section
    const printRef = useRef(null);

    const handlePrint = () => {
        if (!report) return;
        const printContents = printRef.current?.innerHTML;
        const win = window.open('', '_blank', 'width=960,height=720');
        const reportTitle = getTranslated(report.title, lang) || 'Report';
        const generatedDate = new Date().toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US');
        const authorName = report.created_by?.full_name || 'System';
        const createdAt = new Date(report.created_at).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US');
        const logoUrl = `${window.location.origin}/images/tevaguard-logo.svg`;

        // Build alert rows HTML
        const alertRows = (report.alerts || []).map(alert => `
            <tr>
                <td style="font-family:monospace;color:#6b7280;">#${alert.id}</td>
                <td><span class="badge badge-${alert.type || 'default'}">${alert.type || '?'}</span></td>
                <td>${getTranslated(alert.location_name) || alert.region || '—'}</td>
                <td><span class="status-badge status-${alert.status || 'active'}">${alert.status || '—'}</span></td>
                <td style="font-weight:700;color:${alert.severity === 'high' ? '#dc2626' : alert.severity === 'medium' ? '#d97706' : '#0369a1'}">${alert.severity || '—'}</td>
                <td style="color:#6b7280;">${alert.timestamp ? new Date(alert.timestamp).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US') : '—'}</td>
            </tr>
        `).join('');

        win.document.write(`<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="UTF-8" />
    <title>TevaGuard — ${reportTitle}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; color: #0f172a; background: #fff; font-size: 13px; }

        /* ── Header ──────────────────────────────────────── */
        .print-header {
            background: linear-gradient(135deg, #0b4d2e 0%, #166534 60%, #15803d 100%);
            padding: 28px 40px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            color: white;
        }
        .header-left { display: flex; align-items: center; gap: 16px; }
        .logo-wrap { width: 50px; height: 50px; background: #fff; border-radius: 14px; display: flex; align-items: center; justify-content: center; padding: 8px; flex-shrink: 0; }
        .logo-wrap img { width: 100%; height: 100%; object-fit: contain; }
        .brand-name { font-size: 22px; font-weight: 900; letter-spacing: -0.03em; text-transform: uppercase; line-height: 1; }
        .brand-tagline { font-size: 9px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.25em; color: rgba(255,255,255,0.6); margin-top: 4px; }
        .header-right { text-align: right; }
        .report-label { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.2em; color: rgba(255,255,255,0.5); }
        .report-id { font-size: 20px; font-weight: 900; font-family: monospace; color: rgba(255,255,255,0.9); }

        /* ── Meta strip ──────────────────────────────────── */
        .meta-strip {
            background: #f8fafc;
            border-bottom: 2px solid #e2e8f0;
            padding: 16px 40px;
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 24px;
        }
        .meta-item { }
        .meta-label { font-size: 8px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.2em; color: #94a3b8; margin-bottom: 4px; }
        .meta-value { font-size: 12px; font-weight: 700; color: #1e293b; }

        /* ── Body ────────────────────────────────────────── */
        .print-body { padding: 32px 40px; }
        .section-title {
            font-size: 9px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25em;
            color: #15803d; margin-bottom: 12px; padding-bottom: 8px;
            border-bottom: 2px solid #dcfce7; display: flex; align-items: center; gap: 8px;
        }
        .section-title::before { content: ''; width: 4px; height: 14px; background: #15803d; border-radius: 4px; display: inline-block; }

        .summary-box {
            background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;
            padding: 20px 24px; margin-bottom: 28px; font-style: italic;
            color: #475569; font-size: 13px; line-height: 1.8; position: relative;
        }
        .summary-box::before { content: '"'; font-size: 60px; color: #dcfce7; position: absolute; top: -10px; left: 16px; font-family: Georgia, serif; line-height: 1; }
        .summary-box p { padding-left: 24px; }

        /* ── Table ───────────────────────────────────────── */
        table { width: 100%; border-collapse: collapse; border-radius: 12px; overflow: hidden; margin-bottom: 32px; }
        thead tr { background: #0b4d2e; color: white; }
        th { padding: 10px 14px; font-size: 8px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.2em; text-align: left; }
        tbody tr { border-bottom: 1px solid #f1f5f9; }
        tbody tr:nth-child(even) { background: #f8fafc; }
        td { padding: 10px 14px; font-size: 11.5px; vertical-align: middle; }

        .badge { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 8px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.12em; border: 1px solid; }
        .badge-fire { background:#fef2f2; color:#dc2626; border-color:#fecaca; }
        .badge-deforestation { background:#ecfdf5; color:#047857; border-color:#a7f3d0; }
        .badge-pollution { background:#ecfeff; color:#0e7490; border-color:#a5f3fc; }
        .badge-fishing, .badge-inland_fishing_risk { background:#eff6ff; color:#1d4ed8; border-color:#bfdbfe; }
        .badge-mining { background:#fffbeb; color:#b45309; border-color:#fde68a; }
        .badge-default { background:#f8fafc; color:#475569; border-color:#e2e8f0; }

        .status-badge { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 8px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.12em; }
        .status-active { background:#fef2f2; color:#dc2626; }
        .status-resolved { background:#f0fdf4; color:#16a34a; }
        .status-investigating { background:#fffbeb; color:#d97706; }
        .status-confirmed,.status-verified { background:#eff6ff; color:#2563eb; }

        .no-alerts { padding: 32px; text-align: center; background: #f8fafc; border-radius: 12px; color: #94a3b8; font-size: 12px; font-weight: 600; }

        /* ── Footer ──────────────────────────────────────── */
        .print-footer {
            background: #0b4d2e;
            color: rgba(255,255,255,0.7);
            padding: 18px 40px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 9px;
            font-weight: 600;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            position: fixed;
            bottom: 0;
            left: 0;
            width: 100%;
        }
        .footer-brand { color: white; font-weight: 900; letter-spacing: 0.15em; }
        .footer-confidential { 
            background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); 
            padding: 3px 10px; border-radius: 999px; color: rgba(255,255,255,0.8); 
        }

        @media print {
            body { font-size: 11px; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
            .print-header { background: linear-gradient(135deg, #0b4d2e, #15803d) !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            .meta-strip { background: #f8fafc !important; }
            .section-title { color: #15803d !important; border-bottom-color: #dcfce7 !important; }
            .summary-box { background: #f8fafc !important; }
            thead tr { background: #0b4d2e !important; color: white !important; }
            tbody tr:nth-child(even) { background: #f8fafc !important; }
            .print-footer { background: #0b4d2e !important; color: rgba(255,255,255,0.9) !important; position: fixed !important; bottom: 0 !important; }
            .badge, .status-badge { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            .badge-fire { background: #fef2f2 !important; color: #dc2626 !important; }
            .badge-deforestation { background: #ecfdf5 !important; color: #047857 !important; }
            .badge-pollution { background: #ecfeff !important; color: #0e7490 !important; }
            .badge-fishing, .badge-inland_fishing_risk { background: #eff6ff !important; color: #1d4ed8 !important; }
            .badge-mining { background: #fffbeb !important; color: #b45309 !important; }
            .badge-default { background: #f8fafc !important; color: #475569 !important; }
            .status-active { background: #fef2f2 !important; color: #dc2626 !important; }
            .status-resolved { background: #f0fdf4 !important; color: #16a34a !important; }
            .status-investigating { background: #fffbeb !important; color: #d97706 !important; }
            .status-confirmed, .status-verified { background: #eff6ff !important; color: #2563eb !important; }
            @page { margin: 0; size: A4; }
        }
    </style>
</head>
<body>
    <!-- Header -->
    <div class="print-header">
        <div class="header-left">
            <div class="logo-wrap">
                <img src="${logoUrl}" alt="TevaGuard" onerror="this.style.display='none'" />
            </div>
            <div>
                <div class="brand-name">TevaGuard</div>
                <div class="brand-tagline">Environmental Intelligence Platform</div>
            </div>
        </div>
        <div class="header-right">
            <div class="report-label">${lang === 'fr' ? 'Rapport' : 'Report'}</div>
            <div class="report-id">#${String(report.id).padStart(4, '0')}</div>
        </div>
    </div>

    <!-- Meta Strip -->
    <div class="meta-strip">
        <div class="meta-item">
            <div class="meta-label">${lang === 'fr' ? 'Auteur' : 'Author'}</div>
            <div class="meta-value">${authorName}</div>
        </div>
        <div class="meta-item">
            <div class="meta-label">${lang === 'fr' ? 'Créé le' : 'Created'}</div>
            <div class="meta-value">${createdAt}</div>
        </div>
        <div class="meta-item">
            <div class="meta-label">${lang === 'fr' ? 'Format' : 'Format'}</div>
            <div class="meta-value">${report.file_format?.toUpperCase() || 'DATA'}</div>
        </div>
        <div class="meta-item">
            <div class="meta-label">${lang === 'fr' ? 'Statut' : 'Status'}</div>
            <div class="meta-value">${report.status?.toUpperCase() || '—'}</div>
        </div>
    </div>

    <!-- Body -->
    <div class="print-body">
        <h2 style="font-size:20px;font-weight:900;text-transform:uppercase;letter-spacing:-0.02em;color:#0b4d2e;margin-bottom:8px;">${reportTitle}</h2>
        <p style="font-size:9px;color:#94a3b8;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;margin-bottom:24px;">${lang === 'fr' ? 'Rapport de synthèse environnementale' : 'Environmental Intelligence Report'}</p>

        ${report.description ? `
        <div class="section-title">${lang === 'fr' ? 'Résumé' : 'Summary'}</div>
        <div class="summary-box"><p>${getTranslated(report.description, lang)}</p></div>
        ` : ''}

        <div class="section-title">${lang === 'fr' ? 'Alertes incluses' : 'Included Alerts'} (${(report.alerts || []).length})</div>
        ${(report.alerts || []).length > 0 ? `
        <table>
            <thead>
                <tr>
                    <th>#</th>
                    <th>${lang === 'fr' ? 'Type' : 'Type'}</th>
                    <th>${lang === 'fr' ? 'Localisation' : 'Location'}</th>
                    <th>${lang === 'fr' ? 'Statut' : 'Status'}</th>
                    <th>${lang === 'fr' ? 'Priorité' : 'Severity'}</th>
                    <th>${lang === 'fr' ? 'Date' : 'Date'}</th>
                </tr>
            </thead>
            <tbody>${alertRows}</tbody>
        </table>
        ` : `<div class="no-alerts">${lang === 'fr' ? 'Aucune alerte liée à ce rapport.' : 'No alerts linked to this report.'}</div>`}
    </div>

    <!-- Footer -->
    <div class="print-footer">
        <span class="footer-brand">TevaGuard</span>
        <span>${lang === 'fr' ? 'Généré le' : 'Generated'}: ${generatedDate}</span>
        <span class="footer-confidential">${lang === 'fr' ? 'Confidentiel' : 'Confidential'}</span>
    </div>
</body>
</html>`);
        win.document.close();
        win.focus();
        setTimeout(() => { win.print(); }, 600);
    };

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
                        onClick={handleShare}
                        title={t('common.share', 'Share / Copy Link')}
                        className="w-11 h-11 lg:w-14 lg:h-14 bg-white rounded-xl lg:rounded-2xl text-muted-foreground shadow-xl border border-border/30 flex items-center justify-center hover:text-primary transition-all active:scale-90"
                    >
                        <MdShare className="text-xl" />
                    </button>
                    <button
                        onClick={handlePrint}
                        className="w-11 h-11 lg:w-14 lg:h-14 bg-white rounded-xl lg:rounded-2xl text-muted-foreground shadow-xl border border-border/30 flex items-center justify-center hover:text-primary transition-all active:scale-90"
                        title={t('reports.print_report', 'Print Report')}
                    >
                        <MdPrint className="text-xl" />
                    </button>
                </div>
            </div>

            {/* Printable Content section */}
            <div ref={printRef} style={{ display: 'none' }}>
                <h1 style={{ marginBottom: '1rem' }}>{getTranslated(report.title, lang)}</h1>
                <div className="section">
                    <p className="label">{t('reports.details.created_at', 'Created At')}</p>
                    <p className="value">{new Date(report.created_at).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}</p>
                </div>
                {report.created_by && (
                    <div className="section">
                        <p className="label">{t('alerts_page.investigator_assigned', 'Author')}</p>
                        <p className="value">{report.created_by?.full_name}</p>
                    </div>
                )}
                <div className="section">
                    <p className="label">{t('reports.details.summary', 'Summary')}</p>
                    <p className="value">{getTranslated(report.description, lang)}</p>
                </div>
                {report.alerts && report.alerts.length > 0 && (
                    <div className="section">
                        <h3 style={{ marginBottom: '1rem' }}>{t('reports.details.included_alerts', 'Included Alerts')} ({report.alerts.length})</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>{t('common.type', 'Type')}</th>
                                    <th>{t('common.location', 'Location')}</th>
                                    <th>{t('common.status', 'Status')}</th>
                                    <th>{t('map_page.severity', 'Severity')}</th>
                                    <th>{t('alerts_page.date_time_label', 'Date')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {report.alerts.map(alert => (
                                    <tr key={alert.id}>
                                        <td>#{alert.id}</td>
                                        <td>
                                            <span className={`badge badge-${alert.type || 'default'}`}>
                                                {t(`alerts_page.types.${alert.type}`, alert.type)}
                                            </span>
                                        </td>
                                        <td>{getTranslated(alert.location_name) || getTranslated(alert.region) || '—'}</td>
                                        <td>{t(`dashboard_sub.alert_status.${alert.status}`, alert.status)}</td>
                                        <td>{t(`alerts_page.severity.${alert.severity}`, alert.severity)}</td>
                                        <td>{new Date(alert.timestamp).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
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
                        <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-foreground mb-6 lg:mb-8">{t('reports.details.statut', 'Status')}</h4>
                        <div className="space-y-5 lg:space-y-6">
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('reports.details.report_state_label', 'Report State')}</span>
                                <span className="text-[10px] font-black uppercase text-foreground">{getStatusBadge(report.status)}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('reports.details.visibility_label', 'Visibility')}</span>
                                <span className="text-[10px] font-black uppercase text-foreground">{t(`common.${report.visibility || 'public'}`, report.visibility || 'Public')}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('reports.details.file_type_label', 'File Type')}</span>
                                <span className="text-[10px] font-black uppercase text-foreground">{report.file_format?.toUpperCase() || 'DATA'}</span>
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
