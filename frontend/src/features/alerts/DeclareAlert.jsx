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
    MdConstruction
} from 'react-icons/md';
import { alertAPI } from '../../utils/api';
import { useTranslation } from 'react-i18next';

const DeclareAlert = () => {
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
                    setLoading(false);
                } catch (error) {
                    console.error("Failed to fetch alert", error);
                    setLoading(false);
                }
            };
            fetchAlert();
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
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground pl-1">{t('common.loading', 'Loading...')}</p>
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
        if (!formData.description) newErrors.description = t('alerts.declare.error_desc', 'Description is required');
        if (!formData.location.name) newErrors['location.name'] = t('alerts.declare.error_loc', 'Location name is required');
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
                visibility: formData.visibility || 'public',
                timestamp: formData.timestamp || new Date().toISOString()
            };

            if (isEdit) {
                await alertAPI.updateAlert(id, payload);
            } else {
                await alertAPI.createAlert(payload);
            }

            setSuccess(true);
            setTimeout(() => navigate('/alerts'), 3000);
        } catch (error) {
            console.error("Submit error:", error);
            setErrors({ submit: t('alerts.declare.error_submit', 'Failed to create alert. Please try again.') });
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
                    <h2 className="text-4xl font-black font-display text-foreground mb-4 uppercase tracking-tight">{t('alerts.common.created', 'Alert Created')}</h2>
                    <p className="text-xl text-muted-foreground mb-12 font-medium">{t('alerts.common.created_message', 'The alert has been successfully shared with the community.')}</p>
                    <div className="flex items-center justify-center gap-3 text-primary font-black uppercase tracking-widest text-xs">
                        <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                        {t('common.saving', 'Saving...')}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 lg:px-6 py-8 lg:py-12 animate-visible">
            {/* Header */}
            <div className="flex items-center justify-between mb-8 lg:mb-12">
                <button
                    onClick={() => navigate('/alerts')}
                    className="w-10 h-10 lg:w-12 lg:h-12 bg-white shadow-xl rounded-xl lg:rounded-2xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90 border border-border/50"
                >
                    <MdChevronLeft className="text-2xl lg:text-3xl" />
                </button>
                <div className="text-right">
                    <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-1 pl-1">{t('alerts_page.title', 'Alert Details')}</p>
                    <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-tight">
                        {isEdit ? t('alerts.declare.update_title', 'Update Alert') : <>{t('alerts.declare.create_prefix', 'Create')} <span className="text-primary italic">{t('alerts.declare.create_suffix', 'New Alert')}</span></>}
                    </h1>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 lg:space-y-8 pb-12">
                {/* Alert Details */}
                <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-primary opacity-50"></div>

                    <div className="flex items-center gap-3 mb-8 lg:mb-10">
                        <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
                        <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">{t('map_page.issue_type', 'Type of Issue')}</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                        <div className="space-y-3">
                            <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('alerts.declare.source_label', 'Alert Type')}</label>
                            <div className="relative">
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-5 lg:px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold shadow-sm transition-all appearance-none cursor-pointer"
                                >
                                    <option value="fire">{t('alerts_page.types.fire', 'Fire / Heat')}</option>
                                    <option value="deforestation">{t('alerts_page.types.deforestation', 'Deforestation')}</option>
                                    <option value="pollution">{t('alerts_page.types.pollution', 'Pollution')}</option>
                                    <option value="poaching">{t('alerts_page.types.poaching', 'Hunting')}</option>
                                    <option value="fishing">{t('alerts_page.types.fishing', 'Coastal Fishing')}</option>
                                    <option value="inland_fishing_risk">{t('alerts_page.types.inland_fishing_risk', 'Illegal Fishing')}</option>
                                    <option value="mining">{t('alerts_page.types.mining', 'Illegal Mining')}</option>
                                </select>
                                <div className="absolute right-4 lg:right-5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground/50">
                                    <MdOutlineAnalytics className="text-xl lg:text-2xl" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('map_page.severity', 'Priority')}</label>
                            <select
                                name="severity"
                                value={formData.severity}
                                onChange={handleInputChange}
                                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-5 lg:px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold shadow-sm transition-all appearance-none cursor-pointer"
                            >
                                <option value="low">{t('alerts_page.severity.low', 'Low')}</option>
                                <option value="medium">{t('alerts_page.severity.medium', 'Medium')}</option>
                                <option value="high">{t('alerts_page.severity.high', 'Urgent')}</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Additional Details */}
                <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
                    <div className="flex items-center gap-3 mb-8 lg:mb-10">
                        <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
                        <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">{t('alerts_page.details', 'Description')}</h3>
                    </div>

                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows="5"
                        className="w-full bg-slate-50 border border-border/50 rounded-[1.5rem] lg:rounded-[2rem] py-5 lg:py-6 px-6 lg:px-8 focus:outline-none focus:ring-4 focus:ring-primary/10 text-sm font-medium shadow-sm transition-all placeholder:text-muted-foreground/30 leading-relaxed"
                        placeholder={t('alerts_page.placeholder_description', 'Describe what you observed...')}
                    ></textarea>
                    {errors.description && <p className="mt-3 text-[9px] lg:text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors.description}</p>}
                </div>

                {/* Location */}
                <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
                    <div className="flex items-center gap-3 mb-8 lg:mb-10">
                        <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
                        <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">{t('alerts_page.where_is_it', 'Where is it?')}</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 mb-6 lg:mb-8">
                        <div className="space-y-3">
                            <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('alerts_page.area_name', 'Location Name')}</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    name="location.name"
                                    value={formData.location.name}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-12 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold shadow-sm transition-all"
                                    placeholder={t('alerts_page.placeholder_location', 'e.g. Virunga Park, North Sector')}
                                />
                                <MdLocationOn className="absolute left-4 lg:left-5 top-1/2 -translate-y-1/2 text-primary text-xl lg:text-2xl" />
                            </div>
                            {errors['location.name'] && <p className="mt-2 text-[9px] lg:text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors['location.name']}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-3 lg:gap-4">
                            <div className="space-y-3">
                                <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('common.latitude', 'Latitude')}</label>
                                <input
                                    type="number"
                                    step="0.0001"
                                    name="location.lat"
                                    value={formData.location.lat}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-4 lg:px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-mono shadow-sm"
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('common.longitude', 'Longitude')}</label>
                                <input
                                    type="number"
                                    step="0.0001"
                                    name="location.lng"
                                    value={formData.location.lng}
                                    onChange={handleInputChange}
                                    className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-4 lg:px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-mono shadow-sm"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="p-5 lg:p-6 bg-primary/5 rounded-[1.5rem] lg:rounded-[2rem] border border-primary/10 flex items-center gap-4">
                        <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-[1rem] lg:rounded-2xl bg-white flex items-center justify-center text-primary text-xl lg:text-2xl shadow-sm flex-shrink-0">
                            <MdLocationOn />
                        </div>
                        <div>
                            <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-primary/70 m-0">{t('alerts_page.location_info', 'Location Info')}</p>
                            <p className="text-[11px] lg:text-xs font-bold text-foreground mt-0.5 leading-tight">{t('alerts.declare.location_help', 'Your coordinates help us see exactly where the issue is.')}</p>
                        </div>
                    </div>
                </div>

                {/* Alert Status */}
                <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
                    <div className="flex items-center gap-3 mb-8 lg:mb-10">
                        <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
                        <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">{t('map_page.status', 'Status')}</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                        <div className="space-y-3">
                            <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('alerts.declare.current_status', 'Current Status')}</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleInputChange}
                                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-5 lg:px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold shadow-sm transition-all appearance-none cursor-pointer"
                            >
                                <option value="active">{t('dashboard_sub.alert_status.active', 'Active')}</option>
                                <option value="investigating">{t('dashboard_sub.alert_status.investigating', 'Reviewing')}</option>
                                <option value="verified">{t('dashboard_sub.alert_status.confirmed', 'Verified')}</option>
                                <option value="resolved">{t('dashboard_sub.alert_status.resolved', 'Resolved')}</option>
                            </select>
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('alerts.declare.who_can_see', 'Visibility')}</label>
                            <select
                                name="visibility"
                                value={formData.visibility || 'public'}
                                onChange={handleInputChange}
                                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-5 lg:px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold shadow-sm transition-all appearance-none cursor-pointer"
                            >
                                <option value="public">{t('alerts.declare.public', 'Everyone')}</option>
                                <option value="organization">{t('alerts.declare.organization', 'My Group')}</option>
                                <option value="private">{t('alerts.declare.private', 'Only Me')}</option>
                            </select>
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">{t('alerts.declare.source_label', 'Source')}</label>
                            <input
                                type="text"
                                name="source"
                                value={formData.source}
                                onChange={handleInputChange}
                                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-5 lg:px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold shadow-sm"
                                placeholder={t('alerts.declare.source_placeholder', 'e.g. Eyewitness, Local news...')}
                            />
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-col sm:flex-row justify-between items-center bg-white shadow-2xl shadow-black/[0.05] p-6 lg:p-8 rounded-[2rem] lg:rounded-[2.5rem] border border-border/30 gap-6">
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                        <div className="w-10 h-10 lg:w-12 lg:h-12 bg-success/10 rounded-xl lg:rounded-2xl flex items-center justify-center text-success flex-shrink-0">
                            <MdOutlineAnalytics className="text-xl lg:text-2xl" />
                        </div>
                        <div>
                            <p className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground m-0">{t('map_page.status', 'Status')}</p>
                            <p className="text-[11px] lg:text-xs font-bold text-success m-0">{t('common.saving', 'Saving...')}</p>
                        </div>
                    </div>

                    <div className="flex gap-3 lg:gap-4 w-full sm:w-auto">
                        <button
                            type="button"
                            onClick={() => navigate('/alerts')}
                            className="flex-1 sm:flex-none btn-outline glass py-3 lg:py-4 px-6 lg:px-10 rounded-xl lg:rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-[0.3em] !border-none !bg-muted/30 hover:!bg-muted transition-all"
                        >
                            {t('common.cancel', 'Cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-[2] sm:flex-none btn-premium py-3 lg:py-4 px-8 lg:px-12 rounded-xl lg:rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-[0.3em] shadow-xl shadow-primary/30 active:scale-95 transition-all"
                        >
                            {loading ? (
                                <div className="flex items-center justify-center gap-3">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span className="hidden lg:inline">{t('common.saving', 'Saving...')}</span>
                                    <span className="lg:hidden">{t('common.wait', 'Wait...')}</span>
                                </div>
                            ) : (
                                <div className="flex items-center justify-center gap-2">
                                    {isEdit ? t('common.save', 'Save Changes') : t('alerts.declare.create_suffix', 'Create Alert')} <MdSend className="text-lg" />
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
