import React, { useState, useEffect } from 'react';
import { userAPI, geographyAPI } from '../../utils/api';
import { useNavigate } from 'react-router-dom';
import {
  MdSend,
  MdArrowBack,
  MdGroup,
  MdPublic,
  MdBusiness,
  MdCheckCircle,
  MdMail,
  MdInfo,
  MdArticle,
  MdPersonSearch
} from 'react-icons/md';
import { useToast } from '../../contexts/ToastContext';
import { useTranslation } from 'react-i18next';

const BroadcastPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showToast } = useToast();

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

  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [countries, setCountries] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    subject_type: 'Updates', // Updates, Articles
    all_users: true,
    selectedCountries: [],
    selectedOrganizations: [],
    selectedUsers: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [uRes, cRes] = await Promise.all([
          userAPI.getUsers(),
          geographyAPI.getCountries()
        ]);
        setUsers(uRes.data);
        setCountries(cRes.data);
      } catch (err) {
        console.error("Failed to fetch data", err);
      }
    };
    fetchData();
  }, []);

  const organizations = [...new Set(users.map(u => u.organization || 'Independent'))].filter(Boolean);

  // Calculate recipient count
  const filteredCount = formData.all_users
    ? users.length
    : users.filter(u => {
      const matchesCountry = formData.selectedCountries.length === 0 || formData.selectedCountries.includes(u.country_id);
      const matchesOrg = formData.selectedOrganizations.length === 0 || formData.selectedOrganizations.includes(u.organization || 'Independent');
      const matchesUser = formData.selectedUsers.length === 0 || formData.selectedUsers.includes(u.id);
      return (matchesCountry && matchesOrg) || formData.selectedUsers.includes(u.id);
    }).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.subject || !formData.message) {
      showToast(t('admin.broadcast.required_fields'), "error");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        subject: formData.subject,
        message: formData.message,
        subject_type: formData.subject_type,
        all_users: formData.all_users,
        recipient_ids: formData.selectedUsers,
        countries: formData.selectedCountries,
        organizations: formData.selectedOrganizations
      };

      await userAPI.broadcast(payload);
      showToast(t('admin.broadcast.success_toast'), "success");
      navigate('/admin/users');
    } catch (err) {
      console.error(err);
      showToast(t('admin.broadcast.error_toast'), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 lg:p-10 space-y-8 animate-visible max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/admin/users')}
          className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors font-black uppercase text-[10px] tracking-widest"
        >
          <MdArrowBack className="text-xl" /> {t('common.back', 'Back')}
        </button>
        <div className="text-right">
          <h1 className="text-2xl font-black uppercase tracking-tight m-0">{t('admin.broadcast.title')}</h1>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-1">{t('admin.broadcast.subtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Configuration */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="glass-card p-8 border-white/40 space-y-6 shadow-2xl">
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block">{t('admin.broadcast.message_type')}</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, subject_type: 'Updates' })}
                  className={`flex items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${formData.subject_type === 'Updates' ? 'border-primary bg-primary/5 text-primary' : 'border-border/30 hover:border-border/60'}`}
                >
                  <MdInfo className="text-xl" />
                  <span className="text-xs font-black uppercase tracking-wider">{t('admin.broadcast.updates')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, subject_type: 'Articles' })}
                  className={`flex items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${formData.subject_type === 'Articles' ? 'border-secondary bg-secondary/5 text-secondary' : 'border-border/30 hover:border-border/60'}`}
                >
                  <MdArticle className="text-xl" />
                  <span className="text-xs font-black uppercase tracking-wider">{t('admin.broadcast.articles')}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block">{t('admin.broadcast.subject_label')}</label>
              <input
                type="text"
                placeholder={t('admin.broadcast.subject_placeholder')}
                className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-4 focus:ring-primary/10 text-sm font-bold transition-all"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block">{t('admin.broadcast.content_label')}</label>
              <textarea
                placeholder={t('admin.broadcast.content_placeholder')}
                rows="10"
                className="w-full bg-slate-50 border-none rounded-3xl py-6 px-6 focus:ring-4 focus:ring-primary/10 text-sm font-medium transition-all resize-none"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 rounded-2xl bg-slate-900 text-white flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl active:scale-[0.98] disabled:opacity-50"
            >
              <MdSend className={`text-xl ${loading ? 'animate-pulse' : ''}`} />
              <span className="text-xs font-black uppercase tracking-[0.2em]">{loading ? t('admin.broadcast.sending_btn') : t('admin.broadcast.send_btn')}</span>
            </button>
          </form>
        </div>

        {/* Right: Filters & Preview */}
        <div className="space-y-6">
          <div className="glass-card p-6 border-white/40 space-y-6 shadow-xl">
            <div className="flex items-center gap-3 border-b border-border/20 pb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-xl">
                <MdGroup />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-tight">{t('admin.broadcast.recipients_title')}</h3>
                <p className="text-[10px] font-bold text-muted-foreground uppercase">{filteredCount} {t('admin.broadcast.recipients_subtitle')}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-[10px] font-black uppercase tracking-wider">{t('admin.broadcast.target_all')}</span>
                <button
                  onClick={() => setFormData({ ...formData, all_users: !formData.all_users })}
                  className={`w-12 h-6 rounded-full transition-all relative ${formData.all_users ? 'bg-primary' : 'bg-slate-200'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${formData.all_users ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              {!formData.all_users && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                      <MdPersonSearch /> {t('admin.broadcast.filter_users', 'Filter by Individuals')}
                    </label>
                    <select
                      multiple
                      className="w-full bg-slate-50 border-none rounded-xl text-xs font-bold py-2 px-3 h-40 focus:ring-2 focus:ring-primary/20"
                      value={formData.selectedUsers}
                      onChange={(e) => {
                        const values = Array.from(e.target.selectedOptions, option => parseInt(option.value));
                        setFormData({ ...formData, selectedUsers: values });
                      }}
                    >
                      {users.map(u => <option key={u.id} value={u.id}>{u.full_name || u.username} ({u.email})</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                      <MdPublic /> {t('admin.broadcast.filter_country')}
                    </label>
                    <select
                      multiple
                      className="w-full bg-slate-50 border-none rounded-xl text-xs font-bold py-2 px-3 h-32 focus:ring-2 focus:ring-primary/20"
                      value={formData.selectedCountries}
                      onChange={(e) => {
                        const values = Array.from(e.target.selectedOptions, option => parseInt(option.value));
                        setFormData({ ...formData, selectedCountries: values });
                      }}
                    >
                      {countries.map(c => <option key={c.id} value={c.id}>{getTranslated(c.name)}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                      <MdBusiness /> {t('admin.broadcast.filter_org')}
                    </label>
                    <select
                      multiple
                      className="w-full bg-slate-50 border-none rounded-xl text-xs font-bold py-2 px-3 h-32 focus:ring-2 focus:ring-primary/20"
                      value={formData.selectedOrganizations}
                      onChange={(e) => {
                        const values = Array.from(e.target.selectedOptions, option => option.value);
                        setFormData({ ...formData, selectedOrganizations: values });
                      }}
                    >
                      {organizations.map(org => <option key={org} value={org}>{org}</option>)}
                    </select>
                  </div>
                  <p className="text-[9px] text-muted-foreground italic px-1">{t('admin.broadcast.filter_hint')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Preview Card */}
          <div className="glass-card p-6 border-primary/10 bg-primary/[0.02] space-y-4 shadow-lg border-2 border-dashed">
            <div className="flex items-center gap-3">
              <MdCheckCircle className="text-success text-xl" />
              <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground leading-none">{t('admin.broadcast.security_preview')}</h3>
            </div>
            <div className="space-y-2 py-2">
              <div className="flex items-center gap-2">
                <MdMail className="text-muted-foreground text-sm" />
                <span className="text-[11px] font-bold text-foreground">{t('admin.broadcast.sender_identity')}</span>
              </div>
              <div className="p-3 rounded-xl bg-white/50 border border-border/20">
                <p className="text-[11px] font-black uppercase text-primary mb-1">{formData.subject || t('admin.broadcast.subject_placeholder')}</p>
                <p className="text-[10px] text-muted-foreground line-clamp-2">{(formData.message || t('admin.broadcast.content_placeholder')).substring(0, 100)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BroadcastPage;
