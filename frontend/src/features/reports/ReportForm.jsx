import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MdChevronLeft,
  MdOutlineAnalytics,
  MdCheckCircle,
  MdInfo,
  MdWarning,
  MdSend,
  MdFilterList,
  MdAccessTime,
  MdShowChart,
  MdOutlineForest,
  MdLocalFireDepartment,
  MdWater,
  MdPets
} from 'react-icons/md';
import { reportAPI, protectedAreaAPI } from '../../utils/api';

const ReportForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [success, setSuccess] = useState(false);

  const [templates, setTemplates] = useState([]);
  const [areas, setAreas] = useState([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    report_type: 'monthly_summary',
    start_date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
    area_id: '',
    alert_types: [],
    format: 'pdf',
    visibility: 'public',
    include_charts: true
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchMetadata = async () => {
      setFetching(true);
      try {
        const [templatesRes, areasRes] = await Promise.all([
          reportAPI.getReportTemplates(),
          protectedAreaAPI.getProtectedAreas()
        ]);
        setTemplates(templatesRes.data || []);
        setAreas(areasRes.data || []);
      } catch (err) {
        console.error('Failed to fetch protocol metadata:', err);
        setErrors({ submit: 'Failed to synchronize with Archive Control' });
      } finally {
        setFetching(false);
      }
    };
    fetchMetadata();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAlertTypesChange = (type) => {
    setFormData(prev => {
      const current = prev.alert_types;
      const updated = current.includes(type)
        ? current.filter(t => t !== type)
        : [...current, type];
      return { ...prev, alert_types: updated };
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required for protocol identification';
    if (!formData.area_id) newErrors.area_id = 'Target sector must be defined';
    if (new Date(formData.start_date) > new Date(formData.end_date)) {
      newErrors.date_range = 'Start sequence must precede termination sequence';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        report_type: formData.report_type,
        start_date: formData.start_date,
        end_date: formData.end_date,
        area_id: formData.area_id ? parseInt(formData.area_id) : null,
        alert_types: formData.alert_types,
        format: formData.format,
        visibility: formData.visibility || 'public',
        include_charts: formData.include_charts
      };

      await reportAPI.generateReport(payload);
      setSuccess(true);
      setTimeout(() => navigate('/reports'), 3000);
    } catch (error) {
      console.error("Transmission failure:", error);
      setErrors({ submit: 'Uplink failure. Calculation protocol aborted.' });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex flex-col justify-center items-center h-[60vh]">
        <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Synchronizing Archive Protocols...</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center animate-visible">
        <div className="w-24 h-24 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
          <MdCheckCircle className="text-5xl" />
        </div>
        <h2 className="text-3xl font-black font-display text-foreground uppercase tracking-tight mb-4">Protocol Initiated</h2>
        <p className="text-muted-foreground font-medium mb-10 italic">
          High-fidelity analysis has been queued for processing. You will be redirected to the Analysis Archive momentarily.
        </p>
        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div className="h-full bg-success animate-progress"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-0 py-8 lg:py-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12 lg:mb-16 animate-visible">
        <div className="flex items-center gap-4 lg:gap-6">
          <button
            onClick={() => navigate('/reports')}
            className="w-10 h-10 lg:w-12 lg:h-12 bg-white shadow-xl rounded-xl lg:rounded-2xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90 border border-border/50"
          >
            <MdChevronLeft className="text-2xl lg:text-3xl" />
          </button>
          <div>
            <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-1">Analytical Intelligence</p>
            <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">Generate <span className="text-primary italic">Report</span></h1>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 lg:space-y-8 pb-12">
        {/* Basic Parameters */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-primary opacity-50"></div>

          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Protocol Metadata</h3>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Report Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold shadow-sm transition-all"
                placeholder="Declare identifying title for this analysis..."
              />
              {errors.title && <p className="mt-1 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Report Configuration</label>
                <select
                  name="report_type"
                  value={formData.report_type}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold appearance-none cursor-pointer"
                >
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                  {templates.length === 0 && (
                    <>
                      <option value="monthly_summary">Monthly Preservation Summary</option>
                      <option value="area_analysis">Global Sector Analysis</option>
                      <option value="alert_trends">Environmental Trend Matrix</option>
                      <option value="ecosystem_health">Bio-Health Protocol</option>
                    </>
                  )}
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Output Format</label>
                <select
                  name="format"
                  value={formData.format}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold appearance-none cursor-pointer"
                >
                  <option value="pdf">Secured PDF Document</option>
                  <option value="csv">Raw CSV Data Matrix</option>
                  <option value="json">JSON Intelligence Byte</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Situational Classification</label>
                <select
                  name="visibility"
                  value={formData.visibility || 'public'}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold appearance-none cursor-pointer text-primary"
                >
                  <option value="public">Public Access</option>
                  <option value="organization">Internal Only (Org)</option>
                  <option value="private">Restricted Access (Private)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Temporal Matrix */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Temporal Matrix</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Analysis Start</label>
              <input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Analysis Termination</label>
              <input
                type="date"
                name="end_date"
                value={formData.end_date}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold"
              />
            </div>
          </div>
          {errors.date_range && <p className="mt-4 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors.date_range}</p>}
        </div>

        {/* Geospatial Focus */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Geospatial Focus</h3>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Target Sector</label>
            <select
              name="area_id"
              value={formData.area_id}
              onChange={handleInputChange}
              className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold appearance-none cursor-pointer"
            >
              <option value="">Select Protected Sector...</option>
              {areas.map(area => (
                <option key={area.id} value={area.id}>{area.name}</option>
              ))}
            </select>
            {errors.area_id && <p className="mt-1 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors.area_id}</p>}
          </div>
        </div>

        {/* Threat Selection */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Threat Vectors</h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { id: 'fire', icon: <MdLocalFireDepartment />, label: 'Thermal' },
              { id: 'deforestation', icon: <MdOutlineForest />, label: 'Vegetation' },
              { id: 'pollution', icon: <MdWater />, label: 'Pollution' },
              { id: 'poaching', icon: <MdPets />, label: 'Poaching' }
            ].map(type => (
              <button
                key={type.id}
                type="button"
                onClick={() => handleAlertTypesChange(type.id)}
                className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${formData.alert_types.includes(type.id)
                  ? 'bg-primary/10 border-primary text-primary'
                  : 'bg-slate-50 border-border/50 text-muted-foreground'
                  }`}
              >
                <div className="text-xl">{type.icon}</div>
                <span className="text-[10px] font-black uppercase tracking-widest">{type.label}</span>
              </button>
            ))}
          </div>
          {errors.alert_types && <p className="mt-4 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors.alert_types}</p>}
        </div>

        {/* Briefing Text */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Operational Directive</h3>
          </div>
          <textarea
            name="description"
            rows="4"
            value={formData.description}
            onChange={handleInputChange}
            className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-medium shadow-sm transition-all"
            placeholder="Analytical context and operational guidance for this archive..."
          ></textarea>
        </div>

        {/* Submit Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-6">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 btn-premium py-4 lg:py-5 px-8 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 flex items-center justify-center gap-3 group disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <MdSend className="text-xl group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                Initiate Analysis
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('/reports')}
            className="px-10 py-4 lg:py-5 bg-white border border-border/50 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-all"
          >
            Abort Protocol
          </button>
        </div>

        {errors.submit && (
          <div className="p-4 bg-error/5 border border-error/10 rounded-xl flex items-center gap-3 text-error animate-visible">
            <MdWarning className="text-xl" />
            <p className="text-[10px] font-black uppercase tracking-widest">{errors.submit}</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default ReportForm;