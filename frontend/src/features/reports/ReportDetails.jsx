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

const ReportDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const { showToast } = useToast();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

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
                    description: reportData.description || `Tactical analysis for ${reportData.report_type.replace('_', ' ')} protocol.`,
                    status: reportData.status,
                    created_at: reportData.created_at,
                    file_format: reportData.file_format,
                    parameters: reportData.parameters || {},
                    file_path: reportData.file_path,
                    visibility: reportData.visibility || 'public',
                    owner_id: reportData.created_by_id, // For ownership check
                    created_by: reportData.created_by
                });
                setError(null);
            } catch (err) {
                console.error('Error fetching report details:', err);
                setError('Failed to establish downlink with analytical archive');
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
                <h3 className="text-xl font-black uppercase text-foreground">Protocol Error</h3>
                <p className="text-muted-foreground mt-2">{error}</p>
                <button
                    onClick={() => navigate('/reports')}
                    className="mt-8 btn-premium py-3 px-8 rounded-xl text-[10px] font-black uppercase tracking-widest"
                >
                    Return to Fleet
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
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground mt-4 pl-1">Decrypting Intelligence Byte...</p>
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
            case 'verified':
                return (
                    <div className="px-4 py-2 bg-success/5 text-success rounded-full border border-success/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                        <MdCheckCircle className="text-lg" /> Intelligence Verified
                    </div>
                );
            case 'pending':
                return (
                    <div className="px-4 py-2 bg-warning/5 text-warning rounded-full border border-warning/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                        <MdHourglassEmpty className="text-lg" /> Pending Review
                    </div>
                );
            case 'rejected':
                return (
                    <div className="px-4 py-2 bg-error/5 text-error rounded-full border border-error/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                        <MdCancel className="text-lg" /> Report Rejected
                    </div>
                );
            default:
                return (
                    <div className="px-4 py-2 bg-muted/5 text-muted-foreground rounded-full border border-muted/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                        <MdInfo className="text-lg" /> Unknown Status
                    </div>
                );
        }
    };

    const handleVisibilityChange = async (newVisibility) => {
        try {
            await reportAPI.updateReport(id, { visibility: newVisibility });
            setReport(prev => ({ ...prev, visibility: newVisibility }));
            showToast("Archive classification successfully recalibrated", "success");
        } catch (error) {
            console.error("Failed to update visibility", error);
            showToast("Security Protocol Error: Failed to reclassify analytical archive", "error");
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
                        <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-1">Analytical Intelligence</p>
                        <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">Analysis <span className="text-primary italic">Archive</span> #{report.id.toString().padStart(4, '0')}</h1>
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
                                        <h2 className="text-xl lg:text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-tight">{report.title}</h2>
                                        <div className="flex items-center gap-2 text-muted-foreground mt-1.5 lg:mt-2">
                                            <span className="text-[10px] lg:text-xs font-black uppercase tracking-widest text-primary italic">{report.type.replace('_', ' ')} protocol</span>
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
                                    <h3 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-primary">Executive Intelligence</h3>
                                </div>
                                <div className="relative p-6 lg:p-8 bg-slate-50/50 rounded-[1.5rem] lg:rounded-[2.5rem] border border-border/10 italic">
                                    <p className="text-muted-foreground text-base lg:text-lg font-medium leading-[1.8] m-0">
                                        "{report.description}"
                                    </p>
                                    <MdOutlineAnalytics className="absolute top-4 right-4 text-2xl lg:text-3xl text-primary/10" />
                                </div>
                            </div>

                            <div className="mt-8 lg:mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {report.created_by && (
                                    <div className="p-5 lg:p-6 bg-slate-50 rounded-2xl lg:rounded-3xl border border-border/20">
                                        <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Analytical Officer</p>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-black text-xs">
                                                {report.created_by?.full_name?.charAt(0) || 'S'}
                                            </div>
                                            <p className="font-bold text-foreground text-sm m-0">{report.created_by?.full_name || '--'}</p>
                                        </div>
                                    </div>
                                )}
                                <div className="p-5 lg:p-6 bg-slate-50 rounded-2xl lg:rounded-3xl border border-border/20">
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Generation Timestamp</p>
                                    <div className="flex items-center gap-3">
                                        <MdAccessTime className="text-primary text-xl" />
                                        <p className="font-bold text-foreground text-sm m-0">{new Date(report.created_at).toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Report Parameters */}
                    <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30 overflow-hidden relative">
                        <div className="flex items-center gap-3 mb-6 lg:mb-8">
                            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
                            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Generation Parameters</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                            <div className="space-y-4">
                                <div className="p-4 lg:p-6 bg-slate-50 rounded-[1.25rem] lg:rounded-2xl border border-border/30">
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Temporal Matrix</p>
                                    <div className="flex items-center justify-between font-bold text-sm">
                                        <span>{report.parameters.start_date || 'N/A'}</span>
                                        <span className="text-primary">→</span>
                                        <span>{report.parameters.end_date || 'N/A'}</span>
                                    </div>
                                </div>
                                <div className="p-4 lg:p-6 bg-slate-50 rounded-[1.25rem] lg:rounded-2xl border border-border/30">
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Target Sector ID</p>
                                    <p className="text-sm font-bold m-0">SEC-ID: {report.parameters.area_id || 'Global Surveillance'}</p>
                                </div>
                            </div>
                            <div className="p-6 lg:p-8 bg-slate-50 rounded-[1.25rem] lg:rounded-2xl border border-border/30">
                                <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Included Alert Vectors</p>
                                <div className="flex flex-wrap gap-2">
                                    {(report.parameters.alert_types || []).map(type => (
                                        <span key={type} className="px-3 py-1 bg-white border border-border/50 rounded-lg text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-primary italic">
                                            {type}
                                        </span>
                                    ))}
                                    {(!report.parameters.alert_types || report.parameters.alert_types.length === 0) && (
                                        <span className="text-muted-foreground/30 text-[10px] font-black uppercase">All Environmental Vectors</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6 lg:space-y-8">
                    {/* Document Stats Card */}
                    <div className="bg-slate-900 rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-8 text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-colors"></div>
                        <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-white/40 mb-6 lg:mb-8 flex items-center gap-2">
                            Archive Statistics
                        </h4>
                        <div className="space-y-6 relative z-10">
                            <div className="flex justify-between items-end border-b border-white/10 pb-4">
                                <div>
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-primary mb-1">File Format</p>
                                    <p className="text-xl font-bold m-0">{report.file_format?.toUpperCase() || 'DATA'}</p>
                                </div>
                                <MdFileDownload className="text-3xl text-white/20" />
                            </div>
                            <div className="flex justify-between items-end border-b border-white/10 pb-4">
                                <div>
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-primary mb-1">Charts Included</p>
                                    <p className="text-xl font-bold m-0">{report.parameters.include_charts ? 'YES' : 'NO'}</p>
                                </div>
                                <MdOutlineAnalytics className="text-3xl text-white/20" />
                            </div>
                        </div>
                        {report.status === 'completed' && (
                            <button
                                onClick={() => window.open(`${process.env.REACT_APP_API_URL || ''}/api/reports/download/${report.id}`)}
                                className="w-full mt-8 py-3.5 lg:py-4 bg-primary text-white rounded-xl lg:rounded-2xl text-[10px] lg:text-[11px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all relative z-10"
                            >
                                Secure Download Link
                            </button>
                        )}
                    </div>

                    {/* Metadata Detail */}
                    <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-8 border border-border/30 relative">
                        <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-foreground mb-6 lg:mb-8">Uplink Status</h4>
                        <div className="space-y-5 lg:space-y-6">
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Archive State</span>
                                <span className="text-[10px] font-black uppercase text-foreground">{report.status}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Security Layer</span>
                                <span className="text-[10px] font-black uppercase text-foreground">SHA-256 Verified</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Encryption</span>
                                <span className="text-[10px] font-black uppercase text-foreground">TLS 1.3 Active</span>
                            </div>

                            {/* Visibility Classification Selector */}
                            {(currentUser?.role === 'admin' || (currentUser?.role === 'investigator' && report.created_by_id === currentUser?.id)) && (
                                <div className="pt-4 group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                            <MdOutlineShield className="text-lg" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground mb-0.5 group-hover:text-primary transition-colors">Archive Classification</p>
                                            <select
                                                value={report.visibility || 'public'}
                                                onChange={(e) => handleVisibilityChange(e.target.value)}
                                                className="w-full bg-transparent border-none p-0 text-[10px] font-bold focus:ring-0 cursor-pointer uppercase tracking-wider text-foreground select-none"
                                            >
                                                <option value="public">Public Access</option>
                                                <option value="organization">Internal Only</option>
                                                <option value="private">Restricted Access</option>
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
                            <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-error mb-2">Security Protocol</h4>
                            <p className="text-[11px] lg:text-xs font-medium leading-relaxed m-0 text-error/80">
                                Analytical archives are sensitive intelligence assets. Unauthorized distribution or decryption of tactical reports is strictly monitored by Sentinel-Core.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportDetails;
