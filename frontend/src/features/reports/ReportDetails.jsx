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
    MdWarning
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
                    reporter: 'Park Ranger Delta',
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

    return (
        <div className="max-w-5xl mx-auto px-6 py-12 animate-visible">
            {/* Header Navigation */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/reports')}
                        className="w-12 h-12 bg-white shadow-xl rounded-2xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90 border border-border/50"
                    >
                        <MdChevronLeft className="text-3xl" />
                    </button>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-1">Intelligence Archive</p>
                        <h1 className="text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight">Report Vector <span className="text-primary italic">#{report.id.toString().padStart(6, '0')}</span></h1>
                    </div>
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                    <button
                        onClick={() => navigate(`/reports/edit/${report.id}`)}
                        className="flex-1 md:flex-none bg-white p-4 rounded-2xl text-primary shadow-xl border border-border/30 hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2 group"
                    >
                        <MdEdit className="text-xl group-hover:rotate-12 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Modify Intelligence</span>
                    </button>
                    <button className="w-14 h-14 bg-white rounded-2xl text-muted-foreground shadow-xl border border-border/30 flex items-center justify-center hover:text-primary transition-all">
                        <MdShare className="text-xl" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Main Intelligence Body */}
                <div className="lg:col-span-2 space-y-10">
                    {/* Primary View */}
                    <div className="bg-white shadow-[0_30px_80px_rgba(0,0,0,0.05)] rounded-[3rem] overflow-hidden border border-border/30">
                        <div className="h-2 bg-gradient-to-r from-primary via-secondary to-primary"></div>
                        <div className="p-10">
                            <div className="flex justify-between items-start mb-8">
                                <div className="flex items-center gap-6">
                                    <div className="w-20 h-20 rounded-[2rem] bg-slate-50 flex items-center justify-center text-4xl shadow-xl">
                                        {getReportTypeIcon(report.type)}
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight">{report.type} Breach Detected</h2>
                                        <div className="flex items-center gap-2 text-muted-foreground mt-2">
                                            <MdLocationOn className="text-primary text-xl" />
                                            <span className="text-xs font-black uppercase tracking-widest">{report.location.name}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="px-4 py-2 bg-success/5 text-success rounded-full border border-success/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                                    <MdVerified className="text-lg" /> Intelligence Verified
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <div className="h-0.5 w-6 bg-primary/30 rounded-full"></div>
                                    <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Tactical Briefing</h3>
                                </div>
                                <p className="text-muted-foreground text-lg font-medium leading-[1.8] italic">
                                    "{report.description}"
                                </p>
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
                    <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2.5rem] p-10 border border-border/30 overflow-hidden relative">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-1.5 h-8 bg-primary rounded-full"></div>
                            <h3 className="text-sm font-black text-foreground uppercase tracking-widest">Geospatial Telemetry</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <div className="p-6 bg-slate-50 rounded-2xl border border-border/30">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Operational Sector</p>
                                    <p className="text-sm font-bold m-0">{report.location.name}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-6 bg-slate-50 rounded-2xl border border-border/30">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Latitude</p>
                                        <p className="text-sm font-mono font-bold m-0">{report.location.lat}</p>
                                    </div>
                                    <div className="p-6 bg-slate-50 rounded-2xl border border-border/30">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Longitude</p>
                                        <p className="text-sm font-mono font-bold m-0">{report.location.lng}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-muted min-h-[200px] rounded-3xl border border-border/50 flex flex-col items-center justify-center text-muted-foreground/40 gap-4 p-8 text-center bg-nature-pattern bg-cover">
                                <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-primary shadow-2xl">
                                    <MdLocationOn className="text-3xl" />
                                </div>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em]">Interactive Mapping Interface Initializing...</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-8">
                    {/* Metadata Card */}
                    <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2.5rem] p-8 border border-border/30 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-2 h-full bg-primary/20"></div>
                        <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-foreground mb-8 pl-2">Sync Parameters</h4>
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary">
                                    <MdAccessTime className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">Time of Occurrence</p>
                                    <p className="text-xs font-bold">{new Date(report.timestamp).toLocaleString()}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary">
                                    <MdPerson className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">Reporting Officer</p>
                                    <p className="text-xs font-bold">{report.reporter}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary">
                                    <MdOutlineAnalytics className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-0.5">Impact Severity</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className={`h-2 w-12 rounded-full ${report.severity === 'high' ? 'bg-error' : report.severity === 'medium' ? 'bg-warning' : 'bg-info'}`}></div>
                                        <span className="text-[10px] font-black uppercase text-foreground">{report.severity}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Logic */}
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/40 transition-colors"></div>
                        <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-white/50 mb-8">Authentication Logic</h4>
                        <div className="space-y-4">
                            <div className="p-5 bg-white/5 rounded-2xl border border-white/10">
                                <p className="text-[9px] font-black uppercase tracking-widest text-white/40 mb-1">ID Card</p>
                                <p className="text-sm font-bold truncate">{report.contact.name}</p>
                            </div>
                            <div className="p-5 bg-white/5 rounded-2xl border border-white/10">
                                <p className="text-[9px] font-black uppercase tracking-widest text-white/40 mb-1">Secure Email</p>
                                <p className="text-sm font-bold truncate font-mono">{report.contact.email}</p>
                            </div>
                        </div>
                        <button className="w-full mt-6 py-4 bg-primary rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/30 hover:scale-105 transition-all">
                            Contact Liaison
                        </button>
                    </div>

                    {/* System Warning */}
                    <div className="p-6 bg-error/5 border border-error/10 rounded-3xl flex items-start gap-4">
                        <MdWarning className="text-error text-2xl mt-1" />
                        <p className="text-xs font-medium text-muted-foreground leading-relaxed m-0">
                            Unauthorized modification of intelligence bytes is logged and cross-referenced with regional proxy signatures.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportDetails;
