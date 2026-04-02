import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { userAPI, geographyAPI } from '../../utils/api';
import {
  MdArrowBack,
  MdShield,
  MdPerson,
  MdEmail,
  MdBusiness,
  MdPublic,
  MdGTranslate,
  MdCheckCircle,
  MdCancel,
  MdDeleteForever,
  MdVerifiedUser,
  MdPendingActions,
  MdSecurity,
  MdWork,
  MdCategory,
  MdHistory,
  MdList,
  MdInfo,
  MdLanguage,
  MdExplore,
  MdSettings
} from 'react-icons/md';
import { useToast } from '../../contexts/ToastContext';

const UserDetail = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [countries, setCountries] = useState([]);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, countriesRes] = await Promise.all([
          userAPI.getUser(userId),
          geographyAPI.getCountries({ active_only: false })
        ]);
        const userData = userRes.data;
        setUser(userData);
        setEditForm({
          full_name: userData.full_name || '',
          email: userData.email || '',
          username: userData.username || '',
          role: userData.role || 'observer',
          organization: userData.organization || '',
          country_id: userData.country_id || '',
          reason: userData.reason || '',
          is_active: userData.is_active,
          sector: userData.sector || '',
          job_title: userData.job_title || '',
          state_province: userData.state_province || '',
          preferred_language: userData.preferred_language || 'English',
          usage_type: userData.usage_type || '',
          receive_updates: userData.receive_updates || false,
          test_features: userData.test_features || false
        });
        setCountries(countriesRes.data);
      } catch (err) {
        console.error(err);
        showToast("Failed to load personnel dossier.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId, showToast]);

  const handleUpdate = async () => {
    setIsSaving(true);
    try {
      await userAPI.updateStatus(userId, editForm);
      showToast("Personnel records updated successfully.", "success");
      // Refresh user data
      const updated = await userAPI.getUser(userId);
      setUser(updated.data);
    } catch (err) {
      console.error(err);
      showToast("Dossier update failed.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleApprovalToggle = async () => {
    const newStatus = !user.is_approved;
    try {
      await userAPI.updateStatus(userId, { is_approved: newStatus });
      showToast(newStatus ? "Clearance GRANTED." : "Clearance REVOKED.", "success");
      setUser({ ...user, is_approved: newStatus });
    } catch (err) {
      showToast("Operational status change failed.", "error");
    }
  };

  const handleDelete = async () => {
    if (window.confirm("CRITICAL: Are you sure you want to PERMANENTLY PURGE this personnel record?")) {
      try {
        await userAPI.deleteUser(userId);
        showToast("Personnel record purged.", "success");
        navigate('/admin/users');
      } catch (err) {
        showToast("Purge operation failed.", "error");
      }
    }
  };

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col justify-center items-center p-20 text-center">
        <div className="w-20 h-20 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-8 shadow-2xl"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.6em] text-primary/60">Decrypting Personnel Intelligence...</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-12 max-w-7xl mx-auto space-y-12 animate-visible">

      {/* Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <button
          onClick={() => navigate('/admin/users')}
          className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground hover:text-primary transition-all group w-fit"
        >
          <MdArrowBack className="text-2xl group-hover:-translate-x-2 transition-transform" />
          Strategic Roster
        </button>

        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end mr-4 hidden sm:flex">
            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Personnel Status</span>
            <span className={`text-[11px] font-bold uppercase tracking-widest ${user.is_approved ? 'text-success' : 'text-warning'}`}>
              {user.is_approved ? 'Level 4: Cleared' : 'Level 1: Verification Required'}
            </span>
          </div>
          <div className="h-10 w-px bg-border/50 hidden sm:block"></div>
          <div className="flex gap-3">
            <button
              onClick={handleApprovalToggle}
              className={`px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 shadow-xl shadow-black/5 flex items-center gap-3 ${user.is_approved
                ? 'bg-warning/10 text-warning border border-warning/20 hover:bg-warning hover:text-white'
                : 'bg-success text-white hover:bg-success-dark shadow-success/20'
                }`}
            >
              {user.is_approved ? <MdCancel className="text-lg" /> : <MdCheckCircle className="text-lg" />}
              {user.is_approved ? 'Revoke Clearance' : 'Grant Clearance'}
            </button>
            <button
              onClick={handleDelete}
              className="w-14 h-14 rounded-2xl bg-error/10 text-error flex items-center justify-center hover:bg-error hover:text-white transition-all shadow-xl shadow-error/5 active:scale-95"
              title="Purge Personnel Record"
            >
              <MdDeleteForever className="text-2xl" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Dossier Header */}
      <div className="glass-card overflow-hidden border-white/40">
        <div className="p-8 lg:p-12 -mt-0 flex flex-col lg:flex-row items-center justify-center gap-8">
          <div className="w-32 h-32 lg:w-44 lg:h-44 rounded-[3rem] bg-background border-[8px] border-white shadow-2xl flex items-center justify-center text-7xl text-slate-800 relative z-10 group overflow-hidden">
            <MdPerson className="group-hover:scale-110 transition-transform duration-500" />
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity bg-primary`}></div>
            <div className={`absolute bottom-2 right-2 w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${user.is_approved ? 'bg-success' : 'bg-warning'}`}>
              {user.is_approved ? <MdVerifiedUser className="text-2xl" /> : <MdPendingActions className="text-2xl" />}
            </div>
          </div>

          <div className="flex-1 space-y-4 text-center lg:text-left">
            <div className="space-y-1">
              <div className="flex items-center justify-center lg:justify-start gap-4 flex-wrap">
                <h1 className="text-4xl lg:text-5xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">
                  {user.full_name}
                </h1>
                <span className="px-3 py-1 rounded bg-slate-100 text-[10px] font-black text-slate-400 tracking-tighter uppercase">SERIAL: EXT-{user.id}</span>
              </div>
              <div className="flex items-center justify-center lg:justify-start gap-3 flex-wrap">
                <p className="text-[11px] font-black text-muted-foreground tracking-[0.3em] flex items-center gap-2 uppercase">
                  <MdShield className="text-primary text-base" /> {user.role}
                </p>
                <div className="w-1.5 h-1.5 rounded-full bg-border"></div>
                <p className="text-[11px] font-black text-primary tracking-[0.3em] flex items-center gap-2 uppercase">
                  <MdExplore className="text-base" /> {user.country_name || 'Global Reach'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-center lg:justify-start gap-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 shadow-sm">
                <MdHistory className="text-muted-foreground" />
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Joined Theater {new Date(user.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 shadow-sm">
                <MdEmail className="text-muted-foreground" />
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{user.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">

        {/* Sidebar Info & Stats */}
        <div className="space-y-10">
          <div className="glass-card p-8 border-white/40 space-y-8">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
              <MdList className="text-xl" /> Intelligence Matrix
            </h3>

            <div className="space-y-4">
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col gap-1 transition-all hover:border-primary/30 group">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground group-hover:text-primary transition-colors">Alerts Fielded</p>
                <div className="flex items-end justify-between">
                  <p className="text-4xl font-black font-display text-foreground leading-none">{user.alert_count || 0}</p>
                  <MdExplore className="text-2xl text-slate-200 group-hover:text-primary/20 transition-all shadow-sm" />
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col gap-1 transition-all hover:border-secondary/30 group">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground group-hover:text-secondary transition-colors">Verified Briefs</p>
                <div className="flex items-end justify-between">
                  <p className="text-4xl font-black font-display text-foreground leading-none">{user.report_count || 0}</p>
                  <MdHistory className="text-2xl text-slate-200 group-hover:text-secondary/20 transition-all shadow-sm" />
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-border/30 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Clearance Status</span>
                <span className={`text-[9px] font-black uppercase tracking-widest ${user.is_approved ? 'text-success' : 'text-warning'}`}>
                  {user.is_approved ? 'GRANTED' : 'PENDING'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Logistical Auth</span>
                <span className={`text-[9px] font-black uppercase tracking-widest ${user.is_active ? 'text-primary' : 'text-error'}`}>
                  {user.is_active ? 'ENABLED' : 'DISABLED'}
                </span>
              </div>
            </div>
          </div>

          <div className="p-9 rounded-[2.5rem] bg-slate-900 text-white space-y-6 shadow-2xl relative overflow-hidden group">
            <MdShield className="absolute -bottom-8 -right-8 text-[12rem] text-white/5 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
            <h4 className="text-[11px] font-black uppercase tracking-widest text-primary flex items-center gap-2 relative z-10">
              <MdSecurity className="text-lg" /> Command Protocol
            </h4>
            <p className="text-[10px] font-medium text-slate-400 leading-relaxed uppercase tracking-tighter relative z-10">
              This dossier is protected by Command Encryption. Unauthorized modifications are automatically flagged for judicial review.
            </p>
          </div>
        </div>

        {/* Content Form - Editable */}
        <div className="lg:col-span-3 space-y-12">

          {/* Core Personnel Identity */}
          <div className="glass-card p-8 lg:p-12 border-white/40 space-y-12">
            <div className="flex items-center justify-between border-b border-border/30 pb-8">
              <h3 className="text-xs font-black uppercase tracking-[0.4em] text-primary/70 flex items-center gap-3">
                <MdSecurity className="text-2xl" /> Verified Operational Identity
              </h3>
              <button
                onClick={handleUpdate}
                disabled={isSaving}
                className="px-10 py-4 bg-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 active:scale-95 transition-all disabled:opacity-50"
              >
                {isSaving ? 'Synchronizing...' : 'Sychronize Records'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-1">Identity Handle</label>
                <div className="relative group">
                  <MdPerson className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground text-2xl group-focus-within:text-primary transition-colors" />
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-3xl py-5 pl-14 pr-8 text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-1">Verified Communication Channel</label>
                <div className="relative group">
                  <MdEmail className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground text-2xl group-focus-within:text-primary transition-colors" />
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-3xl py-5 pl-14 pr-8 text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-1">Command Group / Agency</label>
                <div className="relative group">
                  <MdBusiness className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground text-2xl group-focus-within:text-primary transition-colors" />
                  <input
                    type="text"
                    value={editForm.organization}
                    onChange={(e) => setEditForm({ ...editForm, organization: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-3xl py-5 pl-14 pr-8 text-sm font-bold focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-1">Theater Jurisdiction (Country)</label>
                <div className="relative group">
                  <MdPublic className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground text-2xl group-focus-within:text-primary transition-colors" />
                  <select
                    value={editForm.country_id}
                    onChange={(e) => setEditForm({ ...editForm, country_id: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-3xl py-5 pl-14 pr-12 text-sm font-bold appearance-none focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  >
                    <option value="">Global Command Hub</option>
                    {countries.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-1">Clearance Tier</label>
                <div className="relative group">
                  <MdShield className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground text-2xl group-focus-within:text-primary transition-colors" />
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-3xl py-5 pl-14 pr-12 text-sm font-bold appearance-none focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  >
                    <option value="observer">Observer (Monitoring Only)</option>
                    <option value="investigator">Investigator (Active Duty)</option>
                    <option value="admin">Administrator (System Command)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-1">Protocol Status</label>
                <div className="relative group">
                  <MdSettings className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground text-2xl group-focus-within:text-primary transition-colors" />
                  <select
                    value={editForm.is_active ? 'active' : 'inactive'}
                    onChange={(e) => setEditForm({ ...editForm, is_active: e.target.value === 'active' })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-3xl py-5 pl-14 pr-12 text-sm font-bold appearance-none focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  >
                    <option value="active">Operational Authorized</option>
                    <option value="inactive">Authorization Suspended</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Extended Registration Information (Registrant Briefing) */}
          <div className="glass-card p-8 lg:p-12 border-white/40 space-y-12">
            <div className="flex items-center justify-between border-b border-border/30 pb-8">
              <h3 className="text-xs font-black uppercase tracking-[0.4em] text-primary/70 flex items-center gap-3">
                <MdInfo className="text-2xl" /> Personnel Briefing (Registration Information)
              </h3>
              <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground bg-slate-100 px-4 py-2 rounded-xl">Read-Only Archives</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Original Sector</p>
                <div className="flex items-center gap-3 text-sm font-bold text-foreground">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-primary text-xl"><MdCategory /></div>
                  {user.sector || 'N/A'}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Personnel Job Title</p>
                <div className="flex items-center gap-3 text-sm font-bold text-foreground">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-primary text-xl"><MdWork /></div>
                  {user.job_title || 'N/A'}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Regional Theater (State/Prov)</p>
                <div className="flex items-center gap-3 text-sm font-bold text-foreground">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-primary text-xl"><MdExplore /></div>
                  {user.state_province || 'Global Distribution'}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Communication Language</p>
                <div className="flex items-center gap-3 text-sm font-bold text-foreground">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-primary text-xl"><MdLanguage /></div>
                  {user.preferred_language || 'English (Standard)'}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Mission Intent (Usage)</p>
                <div className="flex items-center gap-3 text-sm font-bold text-foreground">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-primary text-xl"><MdInfo /></div>
                  {user.usage_type || 'Platform Exploration'}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Intelligence Feed Status</p>
                <div className="flex items-center gap-3 text-sm font-bold text-foreground">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${user.receive_updates ? 'bg-success/10 text-success' : 'bg-slate-100 text-slate-300'}`}><MdVerifiedUser /></div>
                  {user.receive_updates ? 'Update Authorized' : 'Opt-Out Briefings'}
                </div>
              </div>
            </div>

            <div className="space-y-5 pt-8 border-t border-border/30">
              <p className="text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
                <MdCategory /> Personnel Strategic Interests (Domains)
              </p>
              <div className="flex flex-wrap gap-3">
                {user.topics_interested && user.topics_interested.length > 0 ? (
                  user.topics_interested.map((topic, idx) => (
                    <span key={idx} className="px-6 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-[10px] font-black uppercase tracking-widest text-primary shadow-sm hover:shadow-md hover:border-primary/20 transition-all cursor-default">
                      {topic}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground italic flex items-center gap-2">
                    <MdInfo className="text-lg opacity-30" /> No specific intelligence domains identified at registration.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-4 p-10 rounded-[2rem] bg-slate-50 border border-slate-200 shadow-inner">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary"><MdInfo /></div>
                <p className="text-[11px] font-black uppercase tracking-[0.4em] text-primary">Full Mission Briefing & Justification</p>
              </div>
              <p className="text-base font-medium leading-relaxed italic text-slate-700 font-serif">
                "{user.reason || 'Personnel provided no additional mission context for evaluation.'}"
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetail;
