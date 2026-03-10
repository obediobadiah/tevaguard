import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    MdLocalFireDepartment,
    MdOutlineForest,
    MdWater,
    MdPets,
    MdLocationOn,
    MdChevronLeft,
    MdSend,
    MdOutlineAnalytics,
    MdInfo,
    MdWarning,
    MdCheckCircle,
    MdNotificationsActive
} from 'react-icons/md';

const DeclareAlert = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [isEdit, setIsEdit] = useState(false);

    const [formData, setFormData] = useState({
        type: 'fire',
        severity: 'medium',
        description: '',
        location: { name: '', lat: -1.6734, lng: 29.2386 },
        status: 'active',
        source: 'Manual Entry',
        timestamp: new Date().toISOString()
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (id) {
            setIsEdit(true);
            setLoading(true);
            // Simulating a fetch of the specific alert details
            setTimeout(() => {
                const mockAlerts = [
                    {
                        id: '1',
                        type: 'fire',
                        severity: 'high',
                        description: 'Active forest fire detected via satellite in the northern section. Multiple thermal anomalies identified.',
                        location: { name: 'Northern Virunga Forest', lat: -1.6834, lng: 29.2486 },
                        status: 'active',
                        source: 'NASA FIRMS',
                        timestamp: new Date().toISOString()
                    },
                    {
                        id: '2',
                        type: 'deforestation',
                        severity: 'medium',
                        description: 'Suspicious vegetation loss detected over 5 hectares. Logistical patterns suggest unauthorized clearing.',
                        location: { name: 'Western Forest Border', lat: -1.6634, lng: 29.2286 },
                        status: 'active',
                        source: 'Global Forest Watch',
                        timestamp: new Date(Date.now() - 86400000).toISOString()
                    }
                ];

                const alertToEdit = mockAlerts.find(a => a.id === id) || mockAlerts[0];
                setFormData(alertToEdit);
                setLoading(false);
            }, 1000);
        }
    }, [id]);

    if (loading && isEdit) {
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
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground pl-1">Retrieving Incident Data...</p>
                </div>
            </div>
        );
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name.startsWith('location.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                location: {
                    ...prev.location,
                    [field]: (field === 'lat' || field === 'lng') ? parseFloat(value) || 0 : value
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.description) newErrors.description = 'Operational briefing required';
        if (!formData.location.name) newErrors['location.name'] = 'Sector identifier required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        setLoading(true);

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            setSuccess(true);
            setTimeout(() => navigate('/alerts'), 3000);
        } catch (error) {
            setErrors({ submit: 'Uplink failure. Protocol aborted.' });
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="max-w-3xl mx-auto py-24 animate-visible">
                <div className="bg-white shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] rounded-[3rem] p-16 text-center border-none relative overflow-hidden">
                    <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-primary/20 animate-bounce">
                        <MdCheckCircle className="text-5xl text-white" />
                    </div>
                    <h2 className="text-4xl font-black font-display text-foreground mb-4 uppercase tracking-tight">Protocol Authenticated</h2>
                    <p className="text-xl text-muted-foreground mb-12 font-medium">The threat vector has been successfully integrated into the global monitoring matrix.</p>
                    <div className="flex items-center justify-center gap-3 text-primary font-black uppercase tracking-widest text-xs">
                        <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                        Finalizing Matrix Synchronization...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-6 py-12 animate-visible">
            {/* Header */}
            <div className="flex items-center justify-between mb-12">
                <button
                    onClick={() => navigate('/alerts')}
                    className="w-12 h-12 bg-white shadow-xl rounded-2xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90 border border-border/50"
                >
                    <MdChevronLeft className="text-3xl" />
                </button>
                <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-1 pl-1">Threat Assessment Matrix</p>
                    <h1 className="text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight">
                        {isEdit ? 'Modify Incident' : 'Declare <span className="text-primary italic">Global Risk</span>'}
                    </h1>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 pb-12">
                {/* Core Parameters */}
                <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2.5rem] p-10 border border-border/30 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-primary opacity-50"></div>

                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-1.5 h-8 bg-primary rounded-full"></div>
                        <h3 className="text-sm font-black text-foreground uppercase tracking-widest">Incident Classification</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Threat Biome</label>
                            <div className="relative">
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-50 border border-border/50 rounded-2xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-sm font-bold shadow-sm transition-all appearance-none cursor-pointer"
                                >
                                    <option value="fire">Thermal / Fire Breach</option>
                                    <option value="deforestation">Vegetation Extraction</option>
                                    <option value="pollution">Chemical Contaminant</option>
                                    <option value="poaching">Biometry Alert (Poaching)</option>
                                </select>
                                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                                    <MdOutlineAnalytics className="text-xl" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Impact Severity</label>
                            <select
                                name="severity"
                                value={formData.severity}
                                onChange={handleInputChange}
                                className="w-full bg-slate-50 border border-border/50 rounded-2xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-sm font-bold shadow-sm transition-all appearance-none cursor-pointer"
                            >
                                <option value="low">Minimal Ecosystem Impact</option>
                                <option value="medium">Standard Operational Risk</option>
                                <option value="high">Critical Sector Breakdown</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Intelligence Briefing */}
                <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2.5rem] p-10 border border-border/30">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-1.5 h-8 bg-primary rounded-full"></div>
                        <h3 className="text-sm font-black text-foreground uppercase tracking-widest">Tactical Briefing</h3>
                    </div>

                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows="5"
                        className="w-full bg-slate-50 border border-border/50 rounded-[2rem] py-6 px-8 focus:outline-none focus:ring-4 focus:ring-primary/10 text-sm font-medium shadow-sm transition-all placeholder:text-muted-foreground/30"
                        placeholder="Provide comprehensive details of the detected anomaly, scale of impact, and immediate environmental stressors..."
                    ></textarea>
                    {errors.description && <p className="mt-3 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors.description}</p>}
                </div>

                {/* Geospatial locator */}
                <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2.5rem] p-10 border border-border/30">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-1.5 h-8 bg-primary rounded-full"></div>
                        <h3 className="text-sm font-black text-foreground uppercase tracking-widest">Geospatial Locator</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                        <div className="space-y-3">
                            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Sector Identifier</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    name="location.name"
                                    value={formData.location.name}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-50 border border-border/50 rounded-2xl py-4 px-12 focus:outline-none focus:ring-4 focus:ring-primary/10 text-sm font-bold shadow-sm transition-all"
                                    placeholder="e.g. Sector-V Grid 24/B"
                                />
                                <MdLocationOn className="absolute left-5 top-1/2 -translate-y-1/2 text-primary text-xl" />
                            </div>
                            {errors['location.name'] && <p className="mt-1 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors['location.name']}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Satellite LAT</label>
                                <input
                                    type="number"
                                    step="0.0001"
                                    name="location.lat"
                                    value={formData.location.lat}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-50 border border-border/50 rounded-2xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-sm font-mono shadow-sm"
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Satellite LNG</label>
                                <input
                                    type="number"
                                    step="0.0001"
                                    name="location.lng"
                                    value={formData.location.lng}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-50 border border-border/50 rounded-2xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-sm font-mono shadow-sm"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-primary text-2xl shadow-sm">
                            <MdLocationOn />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary/70 m-0">Synchronized Targeting</p>
                            <p className="text-xs font-bold text-foreground mt-0.5">Coordinates will be cross-referenced with satellite telemetry.</p>
                        </div>
                    </div>
                </div>

                {/* Operational Status */}
                <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2.5rem] p-10 border border-border/30">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-1.5 h-8 bg-primary rounded-full"></div>
                        <h3 className="text-sm font-black text-foreground uppercase tracking-widest">Operational Protocol</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Initial Intel State</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleInputChange}
                                className="w-full bg-slate-50 border border-border/50 rounded-2xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-sm font-bold shadow-sm transition-all appearance-none cursor-pointer"
                            >
                                <option value="active">Immediate Active</option>
                                <option value="investigating">Processing Analysis</option>
                                <option value="verified">Verified Anomaly</option>
                                <option value="resolved">Neutralized Area</option>
                            </select>
                        </div>
                        <div className="space-y-3">
                            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Intelligence Relay</label>
                            <input
                                type="text"
                                name="source"
                                value={formData.source}
                                onChange={handleInputChange}
                                className="w-full bg-slate-50 border border-border/50 rounded-2xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-sm font-bold shadow-sm"
                                placeholder="Source Uplink (Satellite/Drone)"
                            />
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-col sm:flex-row justify-between items-center bg-white shadow-2xl shadow-black/[0.05] p-8 rounded-[2.5rem] border border-border/30 gap-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-success/10 rounded-2xl flex items-center justify-center text-success">
                            <MdOutlineAnalytics className="text-2xl" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground m-0">Link Integrity</p>
                            <p className="text-xs font-bold text-success m-0">Secure Uplink Verified</p>
                        </div>
                    </div>

                    <div className="flex gap-4 w-full sm:w-auto">
                        <button
                            type="button"
                            onClick={() => navigate('/alerts')}
                            className="flex-1 sm:flex-none btn-outline glass py-4 px-10 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] !border-none !bg-muted/30 hover:!bg-muted"
                        >
                            Abort Protocol
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 sm:flex-none btn-premium py-4 px-12 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-primary/30 active:scale-95 transition-all"
                        >
                            {loading ? (
                                <div className="flex items-center gap-3">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Synchronizing...
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    Initiate Sector Lock <MdSend className="text-lg" />
                                </div>
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default DeclareAlert;
