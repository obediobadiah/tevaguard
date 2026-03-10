import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MdLocalFireDepartment,
  MdOutlineForest,
  MdWater,
  MdPets,
  MdLocationOn,
  MdPhotoCamera,
  MdDeleteOutline,
  MdSend,
  MdArrowBack,
  MdInfo,
  MdChevronLeft,
  MdOutlineAnalytics,
  MdCheckCircle,
  MdNotificationsActive
} from 'react-icons/md';

const ReportForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [formData, setFormData] = useState({
    type: 'fire',
    description: '',
    location: { name: '', lat: -1.6734, lng: 29.2386 },
    images: [],
    contact: { name: '', email: '', phone: '' },
    severity: 'medium'
  });

  const [errors, setErrors] = useState({});

  const reportTypes = [
    { id: 'fire', name: 'Thermal Vector', icon: <MdLocalFireDepartment />, description: 'Wildfires or heat anomalies' },
    { id: 'deforestation', name: 'Vegetation Loss', icon: <MdOutlineForest />, description: 'Illegal logging or clearing' },
    { id: 'pollution', name: 'Contam. Plume', icon: <MdWater />, description: 'Liquid/Chemical discharge' },
    { id: 'poaching', name: 'Fauna Breach', icon: <MdPets />, description: 'Poaching or illegal entry' }
  ];

  useEffect(() => {
    if (id) {
      setIsEdit(true);
      setFetching(true);
      // Simulating fetching report details for editing
      setTimeout(() => {
        const mockReports = [
          {
            id: '1',
            type: 'fire',
            description: 'Wildfire spotted in the northern section of the reserve. Approximately 2 hectares affected. Tactical suppression required immediately.',
            location: { name: 'Northern Virunga Reserve', lat: -1.6834, lng: 29.2486 },
            status: 'verified',
            severity: 'high',
            timestamp: new Date(Date.now() - 1800000).toISOString(),
            reporter: 'Park Ranger Delta',
            images: [],
            contact: { name: 'Delta Seven', email: 'd.seven@parkhq.org', phone: '+243 898 000 00' }
          }
        ];

        const reportToEdit = mockReports.find(r => r.id === id) || mockReports[0];
        setFormData(reportToEdit);
        setFetching(false);
      }, 1000);
    }
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: (child === 'lat' || child === 'lng') ? parseFloat(value) || 0 : value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: (file.size / 1024).toFixed(1) + ' KB',
      preview: URL.createObjectURL(file)
    }));
    setFormData(prev => ({ ...prev, images: [...prev.images, ...newImages] }));
  };

  const removeImage = (id) => {
    setFormData(prev => ({ ...prev, images: prev.images.filter(img => img.id !== id) }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.type) newErrors.type = 'Select a threat classification';
    if (!formData.description) newErrors.description = 'Provide tactical briefing';
    if (!formData.location.name) newErrors['location.name'] = 'Sector identifier required';
    if (!formData.contact.name) newErrors['contact.name'] = 'Specify reporting officer name';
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
      setTimeout(() => navigate('/reports'), 3000);
    } catch (error) {
      setErrors({ submit: 'Uplink failure. Protocol aborted.' });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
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
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground pl-1">Retrieving Intelligence Matrix...</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-3xl mx-auto py-24 animate-visible">
        <div className="bg-white shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] rounded-[3rem] p-16 text-center border-none relative overflow-hidden">
          <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-primary/20 animate-bounce">
            <MdCheckCircle className="text-5xl text-white" />
          </div>
          <h2 className="text-4xl font-black font-display text-foreground mb-4 uppercase tracking-tight">Transmission Authenticated</h2>
          <p className="text-xl text-muted-foreground mb-12 font-medium">The intelligence report has been successfully integrated into the global defense network.</p>
          <div className="flex items-center justify-center gap-3 text-primary font-black uppercase tracking-widest text-xs">
            <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
            Synchronizing Biosphere State...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-8 lg:py-12 animate-visible">
      {/* Header */}
      <div className="flex flex-row items-center justify-between mb-8 lg:mb-12">
        <button
          onClick={() => navigate('/reports')}
          className="w-10 h-10 lg:w-12 lg:h-12 bg-white shadow-xl rounded-xl lg:rounded-2xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90 border border-border/50"
        >
          <MdChevronLeft className="text-2xl lg:text-3xl" />
        </button>
        <div className="text-right">
          <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-1 pl-1">Field Intelligence Submission</p>
          <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">
            {isEdit ? 'Modify Incident' : <>Declare <span className="text-primary italic">New Risk</span></>}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 lg:space-y-8 pb-12">
        {/* Classification */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-secondary to-primary opacity-50"></div>

          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Incident Classification</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {reportTypes.map(type => (
              <button
                type="button"
                key={type.id}
                className={`p-5 lg:p-6 rounded-2xl lg:rounded-3xl flex flex-row lg:flex-col items-center lg:text-center transition-all duration-500 border group gap-4 lg:gap-0 ${formData.type === type.id
                  ? 'bg-slate-900 border-slate-900 text-white shadow-2xl shadow-slate-900/20 lg:-translate-y-2'
                  : 'bg-white border-border/50 text-muted-foreground hover:bg-slate-50'
                  }`}
                onClick={() => setFormData(prev => ({ ...prev, type: type.id }))}
              >
                <div className={`text-2xl lg:text-3xl lg:mb-4 transition-transform group-hover:scale-110 flex-shrink-0 ${formData.type === type.id ? 'text-primary' : 'text-primary/60'}`}>
                  {type.icon}
                </div>
                <div className="text-left lg:text-center">
                  <span className="text-[10px] font-black uppercase tracking-widest block mb-0.5 lg:mb-1">{type.name}</span>
                  <span className={`text-[8px] font-bold uppercase tracking-widest leading-tight block ${formData.type === type.id ? 'text-white/40' : 'text-muted-foreground/30'}`}>
                    {type.description}
                  </span>
                </div>
              </button>
            ))}
          </div>
          {errors.type && <p className="mt-4 text-[10px] font-black uppercase text-error ml-2 tracking-widest">{errors.type}</p>}
        </div>

        {/* Tactical Briefing */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Tactical Briefing</h3>
          </div>
          <textarea
            name="description"
            rows="5"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Provide comprehensive details of the detected anomaly, scale of impact, and immediate environmental stressors..."
            className="w-full bg-slate-50 border border-border/50 rounded-[1.5rem] lg:rounded-[2rem] py-5 lg:py-6 px-6 lg:px-8 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-medium shadow-sm transition-all placeholder:text-muted-foreground/30 leading-relaxed"
          ></textarea>
          {errors.description && <p className="mt-3 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors.description}</p>}
        </div>

        {/* Geospatial Locator */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Geospatial Locator</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 mb-8">
            <div className="space-y-3">
              <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Sector Identifier</label>
              <div className="relative">
                <input
                  type="text"
                  name="location.name"
                  value={formData.location.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Virunga Sector-7 Alpha"
                  className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 pl-12 lg:pl-16 pr-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold shadow-sm transition-all"
                />
                <MdLocationOn className="absolute left-4 lg:left-5 top-1/2 -translate-y-1/2 text-primary text-xl lg:text-2xl" />
              </div>
              {errors['location.name'] && <p className="mt-1 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors['location.name']}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Satellite LAT</label>
                <input
                  type="number"
                  step="0.0001"
                  name="location.lat"
                  value={formData.location.lat}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-5 lg:px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-mono shadow-sm"
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Satellite LNG</label>
                <input
                  type="number"
                  step="0.0001"
                  name="location.lng"
                  value={formData.location.lng}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-5 lg:px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-mono shadow-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Visual Artifacts */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Visual Evidence</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <label className="md:col-span-1 cursor-pointer group">
              <div className="h-32 lg:h-44 bg-slate-50 border-2 border-dashed border-border/50 rounded-[1.5rem] lg:rounded-[2.5rem] flex flex-col items-center justify-center transition-all group-hover:bg-primary/5 group-hover:border-primary/30">
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl bg-white flex items-center justify-center text-primary text-2xl lg:text-3xl shadow-sm mb-3 lg:mb-4 group-hover:scale-110 transition-transform">
                  <MdPhotoCamera />
                </div>
                <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Upload Artifacts</span>
              </div>
            </label>

            <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {formData.images.map(image => (
                <div key={image.id} className="relative group aspect-square">
                  <img src={image.preview || image} alt="" className="w-full h-full object-cover rounded-[1.25rem] lg:rounded-[2rem] border border-border/50 shadow-sm" />
                  <button
                    type="button"
                    onClick={() => removeImage(image.id)}
                    className="absolute -top-2 -right-2 w-8 h-8 lg:w-10 lg:h-10 bg-white shadow-xl rounded-full flex items-center justify-center text-error lg:opacity-0 group-hover:opacity-100 transition-all hover:scale-110 border border-border/30 active:scale-90"
                  >
                    <MdDeleteOutline className="text-lg lg:text-xl" />
                  </button>
                </div>
              ))}
              {formData.images.length === 0 && (
                <div className="col-span-full h-full flex items-center justify-center p-6 lg:p-8 bg-slate-50 rounded-[1.5rem] lg:rounded-[2rem] border border-border/20 border-dashed">
                  <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground/30 m-0 text-center">No satellite imagery or drone captures attached</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Officer Authentication */}
        <div className="bg-white shadow-2xl shadow-black/[0.03] rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 border border-border/30">
          <div className="flex items-center gap-3 mb-8 lg:mb-10">
            <div className="w-1.5 h-6 lg:h-8 bg-primary rounded-full"></div>
            <h3 className="text-xs lg:text-sm font-black text-foreground uppercase tracking-widest">Officer Authentication</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <div className="space-y-3">
              <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Reporting Officer Credentials</label>
              <input
                type="text"
                name="contact.name"
                value={formData.contact.name}
                onChange={handleInputChange}
                placeholder="Declare identifying credentials..."
                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold shadow-sm"
              />
              {errors['contact.name'] && <p className="mt-1 text-[10px] font-black uppercase text-error ml-4 tracking-widest">{errors['contact.name']}</p>}
            </div>
            <div className="space-y-3">
              <label className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-foreground/60 ml-1">Secure Uplink Email</label>
              <input
                type="email"
                name="contact.email"
                value={formData.contact.email}
                onChange={handleInputChange}
                placeholder="liaison@tevaguard.org"
                className="w-full bg-slate-50 border border-border/50 rounded-xl lg:rounded-2xl py-3.5 lg:py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-bold shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-center bg-white shadow-2xl shadow-black/[0.05] p-6 lg:p-8 rounded-[2rem] lg:rounded-[2.5rem] border border-border/30 gap-6">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-success/10 rounded-xl lg:rounded-2xl flex items-center justify-center text-success">
              <MdOutlineAnalytics className="text-xl lg:text-2xl" />
            </div>
            <div>
              <p className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground m-0">Protocol Readiness</p>
              <p className="text-[10px] lg:text-xs font-bold text-success m-0">Synchronized for Uplink</p>
            </div>
          </div>

          <div className="flex gap-4 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="flex-1 lg:flex-none btn-outline glass py-3 lg:py-4 px-6 lg:px-10 rounded-xl lg:rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-[0.3em] !border-none !bg-muted/30 hover:!bg-muted"
            >
              Abort
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 lg:flex-none btn-premium py-3 lg:py-4 px-8 lg:px-12 rounded-xl lg:rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-primary/30 active:scale-95 transition-all"
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Uplinking...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  Authorize Protocol <MdSend className="text-lg" />
                </div>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ReportForm;