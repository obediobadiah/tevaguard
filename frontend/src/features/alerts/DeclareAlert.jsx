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
    MdNotificationsActive,
    MdAnchor,
    MdConstruction,
    MdPublic,
    MdGroups,
    MdLock,
    MdRadar,
    MdHistory,
    MdLayers,
    MdExplore,
    MdOutlineVerifiedUser,
    MdCloudUpload,
    MdOutlineShield,
    MdMap,
    MdEditLocationAlt
} from 'react-icons/md';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { alertAPI } from '../../utils/api';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';

// Fix for default marker icon in Leaflet + Repack
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const DeclareAlert = () => {
    const { t, i18n } = useTranslation();
    const { showToast } = useToast();
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = !!id;

    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(isEdit);
    const [success, setSuccess] = useState(false);
    const [locationMode, setLocationMode] = useState('map'); // 'map', 'manual'

    const [formData, setFormData] = useState({
        type: 'fire',
        severity: 'medium',
        description: '',
        location: { name: '', lat: -1.6734, lng: 29.2386 },
        status: 'active',
        source: 'Manual Entry',
        visibility: 'public',
        timestamp: new Date().toISOString()
    });

    const [errors, setErrors] = useState({});

    // --- HELPER FUNCTIONS ---
    const getTranslated = (val, langCode = i18n.language?.split('-')[0] || 'en') => {
        if (!val) return '';
        if (typeof val === 'object') return val[langCode] || val['en'] || Object.values(val)[0];
        try {
            const parsed = JSON.parse(val);
            return parsed[langCode] || parsed['en'] || Object.values(parsed)[0];
        } catch { return val; }
    };

    const updateCoords = (lat, lng) => {
        setFormData(prev => ({
            ...prev,
            location: {
                ...prev.location,
                lat: parseFloat(lat.toFixed(6)),
                lng: parseFloat(lng.toFixed(6))
            }
        }));
    };

    const MapClickHandler = () => {
        useMapEvents({
            click(e) {
                if (locationMode === 'map') {
                    updateCoords(e.latlng.lat, e.latlng.lng);
                }
            },
        });
        return null;
    };

    // --- EFFECTS ---
    useEffect(() => {
        if (isEdit) {
            const fetchAlert = async () => {
                try {
                    const response = await alertAPI.getAlert(id);
                    const a = response.data;
                    setFormData({
                        ...a,
                        description: getTranslated(a.description),
                        source: getTranslated(a.source),
                        location: {
                            name: getTranslated(a.region) || getTranslated(a.location_name) || '',
                            lat: a.latitude || -1.6834,
                            lng: a.longitude || 29.2486
                        }
                    });
                } catch (error) {
                    console.error("Failed to fetch alert", error);
                    showToast(t('common.error_loading'), 'error');
                } finally {
                    setPageLoading(false);
                }
            };
            fetchAlert();
        }
    }, [id, isEdit, t]);

    // Territory Snapping: Center map on user's home country if new alert
    useEffect(() => {
        if (!isEdit && currentUser?.country_lat && currentUser?.country_lng) {
            setFormData(prev => ({
                ...prev,
                location: {
                    ...prev.location,
                    lat: currentUser.country_lat,
                    lng: currentUser.country_lng
                }
            }));
        }
    }, [currentUser, isEdit]);

    // --- HANDLERS ---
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
        if (!formData.description) newErrors.description = t('alerts.declare.error_desc');
        if (!formData.location.name) newErrors['location.name'] = t('alerts.declare.error_loc');
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        setLoading(true);

        try {
            const payload = {
                type: formData.type,
                severity: formData.severity,
                description: formData.description,
                status: formData.status,
                source: formData.source,
                location_name: formData.location.name,
                latitude: formData.location.lat,
                longitude: formData.location.lng,
                visibility: formData.visibility,
                timestamp: formData.timestamp
            };

            if (isEdit) {
                await alertAPI.updateAlert(id, payload);
                showToast(t('common.updated_success'), 'success');
            } else {
                await alertAPI.createAlert(payload);
                showToast(t('common.created_success'), 'success');
            }

            setSuccess(true);
            setTimeout(() => navigate('/alerts'), 2500);
        } catch (error) {
            console.error("Submit error:", error);
            const detail = error.response?.data?.detail;
            showToast(detail || t('common.error_saving'), 'error');
        } finally {
            setLoading(false);
        }
    };

    if (pageLoading) return (
        <div className="flex flex-col justify-center items-center h-[70vh] space-y-6">
            <div className="w-16 h-16 border-4 border-slate-200 border-t-primary rounded-full animate-spin"></div>
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground animate-pulse">{t('common.loading', 'Synchronizing Terminals...')}</p>
        </div>
    );

    if (success) return (
        <div className="max-w-xl mx-auto py-40 text-center animate-in fade-in zoom-in-95 duration-700">
            <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-10 shadow-[0_20px_50px_rgba(16,185,129,0.3)] border-4 border-white">
                <MdCheckCircle className="text-5xl text-white" />
            </div>
            <h2 className="text-4xl lg:text-5xl font-black font-display text-foreground uppercase tracking-tighter mb-4 leading-none">
                {isEdit ? t('common.updated_success') : t('common.created_success')}
            </h2>
            <p className="text-muted-foreground font-medium mb-12 text-lg">{t('common.redirecting', 'Redirecting to mission overview...')}</p>
            <div className="flex items-center justify-center gap-4">
                <div className="w-3 h-3 rounded-full bg-primary animate-bounce"></div>
                <div className="w-3 h-3 rounded-full bg-primary animate-bounce delay-100"></div>
                <div className="w-3 h-3 rounded-full bg-primary animate-bounce delay-200"></div>
            </div>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto pb-16 px-4 animate-visible">
            {/* ── TACTICAL HEADER ── */}
            <div className="flex items-center gap-4 mb-8">
                <button
                    onClick={() => navigate('/alerts')}
                    className="w-9 h-9 bg-white shadow-md rounded-xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-95 border border-border/40 group/back hover:border-primary/20"
                >
                    <MdChevronLeft className="text-xl group-hover/back:-translate-x-0.5 transition-transform" />
                </button>
                <div className="space-y-0.5">
                    <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary mb-0">{isEdit ? t('common.edit') : t('common.new')}</p>
                    <h1 className="text-xl lg:text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-tight">
                        {isEdit ? t('alerts.edit_mode', 'Update Incident') : t('alerts.new_incident', 'New Incident')}
                    </h1>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">

                {/* ── MISSION INTELLIGENCE BLOCK ── */}
                <div className="lg:col-span-12 space-y-6">

                    {/* Incident Parameters */}
                    <div className="bg-white border border-border/30 rounded-2xl p-6 lg:p-8 shadow-sm space-y-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-[0.02] pointer-events-none">
                            <MdOutlineAnalytics className="text-[8rem]" />
                        </div>
                        <div className="flex items-center gap-4 relative z-10 border-b border-border/10 pb-4">
                            <div className="w-9 h-9 rounded-lg bg-slate-950 text-white flex items-center justify-center text-lg shadow-md">
                                <MdOutlineAnalytics />
                            </div>
                            <div className="space-y-0.5">
                                <h3 className="text-[11px] font-black text-foreground uppercase tracking-wider m-0">{t('alerts_page.details', 'Briefing')}</h3>
                                <p className="text-[8px] font-black text-muted-foreground/50 uppercase tracking-widest m-0">{t('alerts.declare.intel_subtitle', 'Target data parameters')}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 relative z-10">
                            <div className="space-y-1.5">
                                <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-0.5">{t('alerts.declare.source_label', 'Incident Type')}</label>
                                <div className="relative group">
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleInputChange}
                                        className="w-full bg-slate-50 border border-border/20 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-4 focus:ring-primary/5 text-[9px] font-black uppercase tracking-widest appearance-none cursor-pointer"
                                    >
                                        <option value="fire">{t('alerts_page.types.fire')}</option>
                                        <option value="deforestation">{t('alerts_page.types.deforestation')}</option>
                                        <option value="pollution">{t('alerts_page.types.pollution')}</option>
                                        <option value="mining">{t('alerts_page.types.mining')}</option>
                                        <option value="poaching">{t('alerts_page.types.poaching')}</option>
                                        <option value="inland_fishing_risk">{t('alerts_page.types.inland_fishing_risk')}</option>
                                        <option value="fishing">{t('alerts_page.types.fishing')}</option>
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-30">
                                        <MdLayers className="text-base text-primary" />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-0.5">{t('map_page.severity')}</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['low', 'medium', 'high'].map(sev => (
                                        <button
                                            key={sev}
                                            type="button"
                                            onClick={() => setFormData(p => ({ ...p, severity: sev }))}
                                            className={`py-2 rounded-lg text-[8px] font-black uppercase tracking-widest border transition-all active:scale-95 ${formData.severity === sev ? 'bg-primary border-primary text-white shadow-md' : 'bg-slate-50 border-border/20 text-muted-foreground hover:bg-slate-100'}`}
                                        >
                                            {t(`alerts_page.severity.${sev}`)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1.5 relative z-10">
                            <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-0.5">{t('common.description')}</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows="4"
                                className="w-full bg-slate-50 border border-border/20 rounded-xl p-4 focus:outline-none focus:ring-4 focus:ring-primary/5 text-xs font-medium transition-all placeholder:text-muted-foreground/30 resize-none leading-relaxed"
                                placeholder={t('alerts_page.placeholder_description')}
                            ></textarea>
                            {errors.description && <p className="text-[8px] font-black uppercase text-red-500 ml-1 tracking-widest flex items-center gap-1.5 animate-pulse"><MdWarning /> {errors.description}</p>}
                        </div>
                    </div>

                    {/* Geolocation Uplink */}
                    <div className="bg-white border border-border/30 rounded-2xl p-6 lg:p-8 shadow-sm space-y-6">
                        <div className="flex items-center gap-4 border-b border-border/10 pb-4">
                            <div className="w-9 h-9 rounded-lg bg-emerald-500 text-white flex items-center justify-center text-lg shadow-md">
                                <MdLocationOn />
                            </div>
                            <div className="space-y-0.5">
                                <h3 className="text-[11px] font-black text-foreground uppercase tracking-wider m-0">{t('alerts_page.where_is_it', 'Geometry')}</h3>
                                <p className="text-[8px] font-black text-muted-foreground/50 uppercase tracking-widest m-0">{t('alerts.declare.geo_subtitle', 'Target coordinate sync')}</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Area Name Input */}
                            <div className="space-y-1.5">
                                <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-0.5">{t('alerts_page.area_name')}</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        name="location.name"
                                        value={formData.location.name}
                                        onChange={handleInputChange}
                                        className="w-full bg-slate-50 border border-border/20 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-4 focus:ring-primary/5 text-[9px] font-black uppercase tracking-widest transition-all"
                                        placeholder={t('alerts_page.placeholder_location')}
                                    />
                                    <MdExplore className="absolute right-3 top-1/2 -translate-y-1/2 text-base text-primary opacity-30" />
                                </div>
                                {errors['location.name'] && <p className="text-[8px] font-black uppercase text-red-500 ml-1 tracking-widest flex items-center gap-1.5 animate-pulse"><MdWarning /> {errors['location.name']}</p>}
                            </div>

                            {/* Location Mode Selector */}
                            <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-2xl border border-slate-200">
                                {[
                                    { id: 'map', icon: <MdMap />, label: t('alerts.declare.mode_map', 'Map Picker') },
                                    { id: 'manual', icon: <MdEditLocationAlt />, label: t('alerts.declare.mode_manual', 'Manual Grid') }
                                ].map(mode => (
                                    <button
                                        key={mode.id}
                                        type="button"
                                        onClick={() => setLocationMode(mode.id)}
                                        className={`flex flex-col items-center justify-center gap-1 py-3 rounded-xl transition-all ${locationMode === mode.id ? 'bg-white shadow-md text-primary' : 'text-muted-foreground hover:bg-white/50'}`}
                                    >
                                        <span className="text-lg">{mode.icon}</span>
                                        <span className="text-[7px] font-black uppercase tracking-widest">{mode.label}</span>
                                    </button>
                                ))}
                            </div>

                            {/* Dynamic Content based on Mode */}
                            <div className="space-y-4">
                                {(locationMode === 'map') && (
                                    <div className="space-y-2">
                                        <div className="h-64 rounded-2xl overflow-hidden border border-border/20 shadow-inner relative z-0">
                                            <MapContainer
                                                center={[formData.location.lat, formData.location.lng]}
                                                zoom={13}
                                                style={{ height: '100%', width: '100%' }}
                                                className="tactical-map"
                                            >
                                                <TileLayer
                                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                                />
                                                <MapClickHandler />
                                                <Marker position={[formData.location.lat, formData.location.lng]} />
                                            </MapContainer>
                                            <div className="absolute bottom-4 right-4 z-[1000] bg-white/90 backdrop-blur-md border border-border/20 px-3 py-1.5 rounded-lg shadow-sm">
                                                <p className="text-[8px] font-black uppercase tracking-widest text-primary m-0 animate-pulse">
                                                    {t('alerts.interactive_recon_active', 'Interactive Recon Active')}
                                                </p>
                                            </div>
                                        </div>
                                        <p className="text-[8px] font-medium text-muted-foreground text-center italic">
                                            {t('alerts.map_instruction', 'Click anywhere on the map to drop the incident marker')}
                                        </p>
                                    </div>
                                )}

                                {/* Always show manual coords (Read-only if in Map/GPS mode, Editable if in Manual) */}
                                <div className="grid grid-cols-2 gap-5 pt-2">
                                    <div className="space-y-1.5">
                                        <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-0.5">{t('common.latitude')}</label>
                                        <input
                                            type="number"
                                            step="0.000001"
                                            name="location.lat"
                                            value={formData.location.lat}
                                            onChange={handleInputChange}
                                            disabled={locationMode !== 'manual'}
                                            className={`w-full bg-slate-50 border border-border/20 rounded-lg py-2 px-3 text-[11px] font-mono font-black ${locationMode !== 'manual' ? 'opacity-50 cursor-not-allowed' : 'focus:ring-2 focus:ring-primary/20'}`}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 ml-0.5">{t('common.longitude')}</label>
                                        <input
                                            type="number"
                                            step="0.000001"
                                            name="location.lng"
                                            value={formData.location.lng}
                                            onChange={handleInputChange}
                                            disabled={locationMode !== 'manual'}
                                            className={`w-full bg-slate-50 border border-border/20 rounded-lg py-2 px-3 text-[11px] font-mono font-black ${locationMode !== 'manual' ? 'opacity-50 cursor-not-allowed' : 'focus:ring-2 focus:ring-primary/20'}`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Protocols & Meta */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white border border-border/30 rounded-2xl p-6 shadow-sm space-y-4">
                            <div className="flex items-center gap-3 border-b border-border/10 pb-3">
                                <MdOutlineShield className="text-primary text-base" />
                                <label className="text-[10px] font-black uppercase tracking-widest text-foreground m-0">{t('common.visibility')}</label>
                            </div>
                            <div className="space-y-1.5">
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

                        <div className="bg-white border border-border/30 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 border-b border-border/10 pb-3">
                                    <MdRadar className="text-primary text-base" />
                                    <label className="text-[10px] font-black uppercase tracking-widest text-foreground m-0">{t('common.status')}</label>
                                </div>
                                <div className="relative group">
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleInputChange}
                                        className="w-full bg-slate-50 border border-border/20 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-4 focus:ring-primary/5 text-[9px] font-black uppercase tracking-widest appearance-none cursor-pointer"
                                    >
                                        <option value="active">{t('dashboard_sub.alert_status.active')}</option>
                                        <option value="investigating">{t('dashboard_sub.alert_status.investigating')}</option>
                                        <option value="verified">{t('dashboard_sub.alert_status.confirmed')}</option>
                                        <option value="resolved">{t('dashboard_sub.alert_status.resolved')}</option>
                                    </select>
                                    <MdOutlineVerifiedUser className="absolute right-3 top-1/2 -translate-y-1/2 text-base text-slate-400 opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-border/10">
                                <div className="flex items-center justify-between px-1">
                                    <span className="text-[7px] font-black uppercase tracking-widest text-muted-foreground/60">{t('common.date')}</span>
                                    <span className="text-[9px] font-mono font-black text-foreground/40">
                                        {new Date(formData.timestamp).toLocaleDateString(i18n.language, { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* EXECUTION ACTION HUB */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                        <button
                            type="button"
                            onClick={() => navigate('/alerts')}
                            className="w-full py-4 bg-white text-muted-foreground rounded-2xl text-[9px] font-black uppercase tracking-widest border border-border/40 hover:bg-slate-50 transition-all active:scale-95"
                        >
                            {t('common.cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-premium py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center justify-center gap-3 active:scale-95 transition-all"
                        >
                            {loading ? (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    {isEdit ? t('common.save') : t('common.submit')}
                                    <MdCloudUpload className="text-xl" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default DeclareAlert;
