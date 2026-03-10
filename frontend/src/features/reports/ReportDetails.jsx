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
    MdPrint
} from 'react-icons/md';

const ReportDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulating fetching report details
        setTimeout(() => {
            const mockReports = [
                {
                    id: '1',
                    type: 'fire',
                    description: 'Wildfire spotted in the northern section of the reserve. Approximately 2 hectares affected. Tactical suppression required immediately to prevent perimeter breach of the core conservation zone.',
                    location: { name: 'Northern Virunga Reserve', lat: -1.6834, lng: 29.2486 },
                    status: 'verified',
                    severity: 'high',
                    timestamp: new Date(Date.now() - 1800000).toISOString(),
                    reporter_name: 'Park Ranger Delta',
                    images: ['https://images.unsplash.com/photo-1542156822-6924d1a71aba?q=80&w=1000&auto=format&fit=crop'],
                    contact: { name: 'Delta Seven', email: 'd.seven@parkhq.org', phone: '+243 898 000 00' }
                }
            ];

            const foundReport = mockReports.find(r => r.id === id) || mockReports[0];
            setReport(foundReport);
            setLoading(false);
        }, 1200);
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

    return (
        <div className="max-w-5xl mx-auto px-4 lg:px-6 py-8 lg:py-12 animate-visible">
            {/* Header Navigation */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8 lg:mb-12">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/reports')}
                        className="w-10 h-10 lg:w-12 lg:h-12 bg-white shadow-xl rounded-xl lg:rounded-2xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90 border border-border/50"
                    >
                        <MdChevronLeft className="text-2xl lg:text-3xl" />
                    </button>
                    <div>
                        <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-1">Intelligence Database</p>
                        <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">Field <span className="text-primary italic">Detail</span> #{report.id.toString().padStart(4, '0')}</h1>
                    </div>
                </div>

                <div className="flex gap-3 lg:gap-4 w-full lg:w-auto">
                    <button
                        onClick={() => window.print()}
                        className="flex-1 lg:flex-none bg-white p-3 lg:p-4 rounded-xl lg:rounded-2xl text-muted-foreground shadow-xl border border-border/30 hover:text-primary transition-all flex items-center justify-center gap-2 group"
                    >
                        <MdPrint className="text-xl group-hover:scale-110 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap">Tactical Print</span>
                    </button>
                    <button className="w-11 h-11 lg:w-14 lg:h-14 bg-white rounded-xl lg:rounded-2xl text-muted-foreground shadow-xl border border-border/30 flex items-center justify-center hover:text-primary transition-all active:scale-90">
                        <MdShare className="text-xl" />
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
                                    <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-[1.5rem] lg:rounded-[2rem] bg-slate-50 flex items-center justify-center text-3xl lg:text-4xl shadow-lg transition-transform hover:scale-105 duration-500">
                                        {getReportTypeIcon(report.type)}
                                    </div>
                                    <div>
                                        <h2 className="text-xl lg:text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-tight">{report.type} Transmission</h2>
                                        <div className="flex items-center gap-2 text-muted-foreground mt-1.5 lg:mt-2">
                                            <MdLocationOn className="text-primary text-xl" />
                                            <span className="text-[10px] lg:text-xs font-black uppercase tracking-widest">{report.location.name}</span>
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
                                    <h3 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-primary">Intelligence Briefing</h3>
                                </div>
                                <div className="relative p-6 lg:p-8 bg-slate-50/50 rounded-[1.5rem] lg:rounded-[2.5rem] border border-border/10 italic">
                                    <p className="text-muted-foreground text-base lg:text-lg font-medium leading-[1.8] m-0">
                                        "{report.description}"
                                    </p>
                                    <MdOutlineAnalytics className="absolute top-4 right-4 text-2xl lg:text-3xl text-primary/10" />
                                </div>
                            </div>

                            <div className="mt-8 lg:mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="p-5 lg:p-6 bg-slate-50 rounded-2xl lg:rounded-3xl border border-border/20">
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Reporting Officer</p>
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-black text-xs">
                                            {report.reporter_name.charAt(0)}
                                        </div>
                                        <p className="font-bold text-foreground text-sm m-0">{report.reporter_name}</p>
                                    </div>
                                </div>
                                <div className="p-5 lg:p-6 bg-slate-50 rounded-2xl lg:rounded-3xl border border-border/20">
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Observation Date</p>
                                    <div className="flex items-center gap-3">
                                        <MdAccessTime className="text-primary text-xl" />
                                        <p className="font-bold text-foreground text-sm m-0">{new Date(report.timestamp).toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>

                            {report.images && report.images.length > 0 && (
                                <div className="mt-12 space-y-6">
                                    <div className="flex items-center gap-3">
                                        <div className="h-0.5 w-6 bg-primary/30 rounded-full"></div>
                                        <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Visual Artifacts</h3>
                                    </div>
                                    <div className="grid grid-cols-1 gap-4">
                                        {report.images.map((img, idx) => (
                                            <div key={idx} className="relative group rounded-[2.5rem] overflow-hidden shadow-2xl">
                                                <img src={img} alt="Field Documentation" className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-1000" />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                                                <div className="absolute bottom-8 left-8 flex items-center gap-3 text-white">
                                                    <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                                                        <MdPhotoCamera className="text-xl" />
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest">Sensor Capture • Sector Link Alpha</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Location Details */}
                    <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30 overflow-hidden relative">
                        <div className="flex items-center gap-3 mb-6 lg:mb-8">
                            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
                            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Geospatial Telemetry</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                            <div className="space-y-4">
                                <div className="p-4 lg:p-6 bg-slate-50 rounded-[1.25rem] lg:rounded-2xl border border-border/30 hover:border-primary/30 transition-colors group">
                                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1 group-hover:text-primary transition-colors">Target Sector</p>
                                    <p className="text-sm font-bold m-0">{report.location.name}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-3 lg:gap-4">
                                    <div className="p-4 lg:p-6 bg-slate-50 rounded-[1.25rem] lg:rounded-2xl border border-border/30">
                                        <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">LAT Node</p>
                                        <p className="text-sm font-mono font-bold m-0">{report.location.lat}</p>
                                    </div>
                                    <div className="p-4 lg:p-6 bg-slate-50 rounded-[1.25rem] lg:rounded-2xl border border-border/30">
                                        <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">LNG Node</p>
                                        <p className="text-sm font-mono font-bold m-0">{report.location.lng}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-muted min-h-[160px] lg:min-h-[220px] rounded-[1.5rem] lg:rounded-[2rem] border border-border/30 flex flex-col items-center justify-center text-muted-foreground/30 gap-4 p-6 lg:p-8 text-center bg-nature-gradient opacity-80 relative overflow-hidden group">
                                <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors"></div>
                                <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-white flex items-center justify-center text-primary shadow-2xl relative z-10 transition-transform group-hover:scale-110">
                                    <MdLocationOn className="text-2xl lg:text-3xl" />
                                </div>
                                <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.3em] relative z-10 text-foreground/50">Targeting Synchronization...</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6 lg:space-y-8">
                    {/* Reporter Card */}
                    <div className="bg-slate-900 rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-8 text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-colors"></div>
                        <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-white/40 mb-6 lg:mb-8 flex items-center gap-2">
                            Uplink Authenticated
                        </h4>
                        <div className="flex items-center gap-5 mb-8 lg:mb-10 relative z-10">
                            <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-[1.25rem] lg:rounded-2xl bg-white/10 flex items-center justify-center text-2xl lg:text-3xl border border-white/20">
                                <MdPerson className="text-white" />
                            </div>
                            <div>
                                <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-primary mb-1">Field Intelligence Unit</p>
                                <p className="text-lg lg:text-xl font-bold m-0">{report.reporter_name}</p>
                            </div>
                        </div>
                        <button className="w-full py-3.5 lg:py-4 bg-primary text-white rounded-xl lg:rounded-2xl text-[10px] lg:text-[11px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all relative z-10">
                            Establish Comms Link
                        </button>
                    </div>

                    {/* Metadata Detail */}
                    <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-8 border border-border/30 relative">
                        <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.3em] text-foreground mb-6 lg:mb-8">Sync parameters</h4>
                        <div className="space-y-5 lg:space-y-6">
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Impact Level</span>
                                <div className="flex items-center gap-2">
                                    <div className={`h-1.5 w-8 lg:w-10 rounded-full ${report.severity === 'high' ? 'bg-error' : report.severity === 'medium' ? 'bg-warning' : 'bg-info'}`}></div>
                                    <span className="text-[10px] font-black uppercase text-foreground">{report.severity}</span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Protocol State</span>
                                <span className="text-[10px] font-black uppercase text-foreground">{report.status}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-border/50">
                                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Encryption</span>
                                <span className="text-[10px] font-black uppercase text-foreground">Verified</span>
                            </div>
                        </div>
                    </div>

                    {/* System Warning */}
                    <div className="p-6 lg:p-8 bg-error/5 border border-error/10 rounded-[1.75rem] lg:rounded-[2.5rem] flex items-start gap-3 lg:gap-4">
                        <MdWarning className="text-xl lg:text-2xl text-error mt-0.5" />
                        <div>
                            <h4 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-error mb-2">Protocol Warning</h4>
                            <p className="text-[11px] lg:text-xs font-medium leading-relaxed m-0 text-error/80">
                                Intelligence logs are immutable once verified. Unauthorized attempts to modify telemetry data are logged by Sentinel-Core.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportDetails;
