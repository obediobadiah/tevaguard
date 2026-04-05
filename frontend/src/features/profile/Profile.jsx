import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { authAPI, geographyAPI } from '../../utils/api';
import { useTranslation } from 'react-i18next';
import {
  MdPerson,
  MdEmail,
  MdSecurity,
  MdBusiness,
  MdFingerprint,
  MdShield,
  MdVerifiedUser,
  MdSettings,
  MdHistory,
  MdVpnKey,
  MdEdit,
  MdSave,
  MdCancel,
  MdLock,
  MdPublic,
  MdCheckCircle
} from 'react-icons/md';

const Profile = () => {
  const { t, i18n } = useTranslation();
  const { currentUser, updateProfile, userCountry, switchCountry } = useAuth();
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [countries, setCountries] = useState([]);
  const [selectedCountryId, setSelectedCountryId] = useState('');
  const [isSwitchingCountry, setIsSwitchingCountry] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    username: '',
    organization: '',
    reason: '',
    password: '',
    current_password: ''
  });

  // Helper for localized fields (JSONB or string)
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



  useEffect(() => {
    if (currentUser) {
      setFormData({
        full_name: currentUser.full_name || '',
        email: currentUser.email || '',
        username: currentUser.username || '',
        organization: currentUser.organization || '',
        reason: currentUser.reason || '',
        password: '',
        current_password: ''
      });
    }
    // Load countries for the switcher
    const loadCountries = async () => {
      try {
        const res = await geographyAPI.getCountries();
        setCountries(res.data || []);
      } catch (e) { /* ignore */ }
    };
    loadCountries();
  }, [currentUser]);

  if (!currentUser) return null;

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      // Clean up password if empty
      const payload = { ...formData };

      // If either password field is empty string, we set to null/delete to satisfy backend expectations
      if (!payload.password) delete payload.password;
      if (!payload.current_password) delete payload.current_password;

      const hasNewPassword = !!payload.password;
      const hasCurrentPassword = !!payload.current_password;

      if (hasNewPassword && hasCurrentPassword && payload.password === payload.current_password) {
        showToast(t('profile_page.form.password_match_error', 'New password must be different from your current one.'), "error");
        setIsSaving(false);
        return;
      }

      const hasPasswordChange = !!payload.password;
      const res = await updateProfile(payload);
      if (res.success) {
        setIsEditing(false);
        if (hasPasswordChange) {
          showToast(t('profile_page.form.password_success', "Password updated. Please log in again with your new password."), "success");
          setTimeout(() => {
            window.localStorage.removeItem('token');
            window.location.href = '/login';
          }, 2000);
        } else {
          showToast(t('profile_page.form.update_success', "Profile updated successfully."), "success");
        }
      } else {
        throw new Error(res.error);
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || t('profile_page.form.update_error', "Failed to update profile. Please try again."), "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCountrySwitch = async () => {
    if (!selectedCountryId) return;
    const chosen = countries.find(c => c.id === parseInt(selectedCountryId));
    if (!chosen) return;
    setIsSwitchingCountry(true);
    const result = await switchCountry(chosen.id, chosen.name);
    if (result.success) {
      showToast(`${t('profile_page.base_country_changed', 'Base country changed to')} ${getTranslated(chosen.name)}.`, 'success');
      setSelectedCountryId('');
    } else {
      showToast(result.error || t('profile_page.base_country_error', 'Failed to switch country.'), 'error');
    }
    setIsSwitchingCountry(false);
  };

  const initials = currentUser.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) || 'TU';

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Profile Header Card */}
      <div className="glass-card overflow-hidden border-white/40 shadow-2xl relative group">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -mr-48 -mt-48 group-hover:bg-primary/10 transition-colors duration-1000"></div>

        <div className="p-8 lg:p-12 relative z-10">
          <div className="flex flex-col lg:flex-row gap-8 lg:items-center">
            {/* Avatar Section */}
            <div className="relative">
              <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-[2.5rem] bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-3xl lg:text-5xl font-black shadow-2xl shadow-primary/20 ring-4 ring-white/50">
                {initials}
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-white shadow-xl flex items-center justify-center text-primary text-xl ring-4 ring-background">
                <MdFingerprint />
              </div>
            </div>

            {/* Identity Info */}
            <div className="space-y-4 flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl lg:text-5xl font-black font-display text-foreground tracking-tight m-0">
                    {currentUser.full_name}
                  </h1>
                  <p className="text-[10px] lg:text-xs font-black uppercase tracking-[0.4em] text-primary mt-2">
                    {t('profile_page.user_id')}: <span className="text-muted-foreground">{currentUser.id?.toString().padStart(6, '0')}</span>
                  </p>
                </div>

                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white border border-border/50 text-[10px] font-black uppercase tracking-widest hover:shadow-lg transition-all active:scale-95 text-primary group"
                  >
                    <MdEdit className="text-lg transition-transform group-hover:rotate-12" /> {t('profile_page.edit_profile')}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <div className="px-4 py-1.5 rounded-full bg-muted/50 border border-border/50 text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <MdBusiness className="text-sm" /> {currentUser.organization || t('profile_page.independent')}
                </div>
                <div className="px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <MdSecurity className="text-sm" /> {currentUser.role || 'User'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isEditing ? (
        <form onSubmit={handleUpdate} className="space-y-8 max-w-5xl">
          <div className="glass-card p-8 lg:p-12 border-white/40 shadow-2xl space-y-8 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black uppercase tracking-[0.2em] text-foreground flex items-center gap-3">
                <MdSettings className="text-2xl text-primary" /> {t('profile_page.form.edit_title')}
              </h2>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                title={t('common.cancel')}
              >
                <MdCancel className="text-2xl" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">{t('profile_page.form.full_name')}</label>
                  <div className="relative group">
                    <MdPerson className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg group-focus-within:text-primary transition-colors" />
                    <input
                      type="text"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl py-4 pl-12 pr-6 focus:ring-4 focus:ring-primary/10 text-sm font-bold transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">{t('profile_page.form.username')}</label>
                  <div className="relative group">
                    <MdFingerprint className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg group-focus-within:text-primary transition-colors" />
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl py-4 pl-12 pr-6 focus:ring-4 focus:ring-primary/10 text-sm font-bold transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">{t('profile_page.form.email')}</label>
                  <div className="relative group">
                    <MdEmail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg group-focus-within:text-primary transition-colors" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl py-4 pl-12 pr-6 focus:ring-4 focus:ring-primary/10 text-sm font-bold transition-all"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">{t('profile_page.form.organization')}</label>
                  <div className="relative group">
                    <MdBusiness className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg group-focus-within:text-primary transition-colors" />
                    <input
                      type="text"
                      value={formData.organization}
                      onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl py-4 pl-12 pr-6 focus:ring-4 focus:ring-primary/10 text-sm font-bold transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary block ml-1">{t('profile_page.form.current_password')}</label>
                  <div className="relative group">
                    <MdLock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg group-focus-within:text-primary transition-colors" />
                    <input
                      type="password"
                      placeholder={t('profile_page.form.verify_password')}
                      value={formData.current_password}
                      onChange={(e) => setFormData({ ...formData, current_password: e.target.value })}
                      className="w-full bg-primary/[0.03] border border-primary/20 rounded-xl py-4 pl-12 pr-6 focus:ring-4 focus:ring-primary/10 text-sm font-bold transition-all placeholder:font-medium placeholder:italic"
                      required={!!formData.password}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">{t('profile_page.form.new_password')}</label>
                  <div className="relative group">
                    <MdVpnKey className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-lg group-focus-within:text-primary transition-colors" />
                    <input
                      type="password"
                      placeholder={t('profile_page.form.new_password_placeholder', 'Enter new password...')}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl py-4 pl-12 pr-6 focus:ring-4 focus:ring-primary/10 text-sm font-bold transition-all placeholder:font-medium placeholder:italic"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">{t('profile_page.about_me')}</label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder={t('profile_page.form.placeholder_about')}
                    className="w-full bg-slate-50 border-none rounded-xl py-4 px-6 focus:ring-4 focus:ring-primary/10 text-sm font-bold transition-all resize-none"
                    rows="3"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-8 py-3.5 rounded-2xl border border-border/50 text-[11px] font-black uppercase tracking-widest hover:bg-white transition-all active:scale-95"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 px-10 py-3.5 rounded-2xl bg-primary text-white text-[11px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
              >
                {isSaving ? <MdHistory className="text-xl animate-spin" /> : <MdSave className="text-xl" />}
                {isSaving ? t('profile_page.form.saving') : t('profile_page.form.save_changes')}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <>
          {/* Stats Quick Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 border-white/40 flex items-center gap-4 hover:border-primary/20 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary text-xl group-hover:bg-primary group-hover:text-white transition-all duration-500">
                <MdSecurity />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground leading-none mb-1.5">{t('common.role')}</p>
                <p className="text-lg font-black font-display text-foreground leading-none">{currentUser.role?.toUpperCase() || 'MEMBER'}</p>
              </div>
            </div>
            <div className="glass-card p-6 border-white/40 flex items-center gap-4 hover:border-primary/20 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-success/5 flex items-center justify-center text-success text-xl group-hover:bg-success group-hover:text-white transition-all duration-500">
                <MdVerifiedUser />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground leading-none mb-1.5">{t('common.status')}</p>
                <p className="text-lg font-black font-display text-foreground leading-none">{t('common.active')}</p>
              </div>
            </div>
            <div className="glass-card p-6 border-white/40 flex items-center gap-4 hover:border-primary/20 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary text-xl group-hover:bg-primary group-hover:text-white transition-all duration-500">
                <MdShield className={currentUser.is_approved ? 'text-success' : 'text-warning'} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground leading-none mb-1.5">{t('common.approved')}</p>
                <p className="text-lg font-black font-display text-foreground leading-none">{currentUser.is_approved ? t('common.approved') : t('common.pending')}</p>
              </div>
            </div>
          </div>

          {/* Detailed Info Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Contact/Identity Details */}
            <div className="glass-card border-white/40 shadow-xl overflow-hidden">
              <div className="px-8 py-6 border-b border-border/50 bg-muted/30">
                <h3 className="text-xs font-black uppercase tracking-widest text-foreground flex items-center gap-3">
                  <MdPerson className="text-lg text-primary" /> {t('profile_page.info_tab')}
                </h3>
              </div>
              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">{t('common.email')}</label>
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/30 border border-border/30">
                    <MdEmail className="text-xl text-primary/60" />
                    <span className="text-sm font-bold text-foreground">{currentUser.email}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">{t('common.organization')}</label>
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/30 border border-border/30">
                    <MdBusiness className="text-xl text-primary/60" />
                    <span className="text-sm font-bold text-foreground">{currentUser.organization || t('profile_page.no_info')}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">{t('profile_page.about_me')}</label>
                  <div className="flex items-start gap-4 p-4 rounded-2xl bg-muted/30 border border-border/30 min-h-[100px]">
                    <MdHistory className="text-xl text-primary/60 mt-1" />
                    <p className="text-sm font-medium text-foreground italic leading-relaxed">
                      {currentUser.reason || t('profile_page.no_info')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Base Country Switcher Card */}
            <div className="glass-card border-white/40 shadow-xl overflow-hidden">
              <div className="px-8 py-6 border-b border-border/50 bg-muted/30 flex justify-between items-center">
                <h3 className="text-xs font-black uppercase tracking-widest text-foreground flex items-center gap-3">
                  <MdPublic className="text-lg text-primary" /> {t('profile_page.base_country')}
                </h3>
                {currentUser.role !== 'admin' && (
                  <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${currentUser.country_mod_count >= 3 ? 'bg-error/10 text-error' : 'bg-primary/10 text-primary'}`}>
                    {3 - (currentUser.country_mod_count || 0)} {t('profile_page.changes_left')}
                  </span>
                )}
              </div>
              <div className="p-8 space-y-6">
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-primary/5 border border-primary/20">
                  <MdPublic className="text-2xl text-primary" />
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{t('profile_page.current_base')}</p>
                    <p className="text-lg font-black text-foreground">{getTranslated(userCountry?.name) || t('profile_page.no_info')}</p>
                  </div>
                </div>

                {currentUser.role !== 'admin' && (
                  <div className={`p-4 rounded-xl text-[10px] font-bold uppercase tracking-widest leading-relaxed border flex items-center gap-3 ${currentUser.country_mod_count >= 3
                      ? 'bg-error/5 border-error/20 text-error'
                      : 'bg-warning/5 border-warning/20 text-warning-dark'
                    }`}>
                    <MdLock className="text-lg" />
                    {currentUser.country_mod_count >= 3
                      ? t('profile_page.limit_reached')
                      : `${t('common.you_have')} ${3 - (currentUser.country_mod_count || 0)} ${t('profile_page.modifications_remaining')}.`}
                  </div>
                )}

                <div className={`space-y-3 ${currentUser.role !== 'admin' && currentUser.country_mod_count >= 3 ? 'opacity-30 pointer-events-none grayscale' : ''}`}>
                  <input
                    type="text"
                    placeholder={t('profile_page.search_country')}
                    value={countrySearch}
                    onChange={e => setCountrySearch(e.target.value)}
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-4 focus:ring-primary/10 text-sm font-bold transition-all"
                    disabled={currentUser.role !== 'admin' && currentUser.country_mod_count >= 3}
                  />
                  <select
                    value={selectedCountryId}
                    onChange={e => setSelectedCountryId(e.target.value)}
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-4 focus:ring-primary/10 text-sm font-bold appearance-none cursor-pointer transition-all"
                    size={5}
                    disabled={currentUser.role !== 'admin' && currentUser.country_mod_count >= 3}
                  >
                    <option value="">— {t('profile_page.search_country')} —</option>
                    {countries
                      .filter(c => c.name.toLowerCase().includes(countrySearch.toLowerCase()))
                      .map(c => (
                        <option key={c.id} value={c.id}>{getTranslated(c.name)}</option>
                      ))}
                  </select>
                  <button
                    onClick={handleCountrySwitch}
                    disabled={!selectedCountryId || isSwitchingCountry || (currentUser.role !== 'admin' && currentUser.country_mod_count >= 3)}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary text-white text-[11px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:opacity-90 transition-all active:scale-95 disabled:opacity-40"
                  >
                    {isSwitchingCountry ? t('profile_page.switching') : <><MdCheckCircle className="text-lg" /> {t('profile_page.set_base')}</>}
                  </button>
                </div>
              </div>
            </div>

            {/* Security / Activity Placeholder */}
            <div className="glass-card border-white/40 shadow-xl overflow-hidden">
              <div className="px-8 py-6 border-b border-border/50 bg-muted/30">
                <h3 className="text-xs font-black uppercase tracking-widest text-foreground flex items-center gap-3">
                  <MdVpnKey className="text-lg text-primary" /> {t('profile_page.security')}
                </h3>
              </div>
              <div className="p-8 flex flex-col items-center justify-center h-full text-center space-y-6 py-20">
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center text-4xl text-muted-foreground opacity-30">
                  <MdSettings />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-50 mb-4">{t('profile_page.security_coming_soon')}</p>
                  <button className="px-8 py-3 rounded-xl bg-white border border-border/50 text-[10px] font-black uppercase tracking-widest hover:shadow-lg transition-all active:scale-95 text-muted-foreground">
                    {t('profile_page.reset_settings')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Profile;
