import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdAdd, MdEdit, MdDelete, MdCheckCircle, MdCancel, MdPublic, MdFlag, MdSearch, MdFilterList, MdVerified, MdInfo, MdNotificationsActive, MdAnalytics } from 'react-icons/md';
import { geographyAPI } from '../../utils/api';
import { useToast } from '../../contexts/ToastContext';
import Pagination from '../../components/Pagination';
import { useTranslation } from 'react-i18next';

const CountryManagement = () => {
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
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name_en: '',
    name_fr: '',
    iso_code: '',
    latitude: 0,
    longitude: 0,
    is_active: true
  });

  // State for search and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      setLoading(true);
      // Correcting the call based on api.js (positional arg)
      const response = await geographyAPI.getCountries(false);
      setCountries(response.data);
    } catch (err) {
      showToast('error', t('admin.countries.load_failed', 'Failed to load countries.'));
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (country) => {
    setSelectedCountry(country);
    // Parse the name field – it can be a JSON string like {"en":"...","fr":"..."} or a plain string
    let nameEn = '', nameFr = '';
    try {
      const parsed = typeof country.name === 'string' ? JSON.parse(country.name) : country.name;
      if (parsed && typeof parsed === 'object') {
        nameEn = parsed.en || '';
        nameFr = parsed.fr || '';
      } else {
        nameEn = country.name || '';
      }
    } catch {
      nameEn = country.name || '';
    }
    setEditForm({
      name_en: nameEn,
      name_fr: nameFr,
      iso_code: country.iso_code || '',
      latitude: country.latitude,
      longitude: country.longitude,
      is_active: country.is_active
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      // Reconstruct the bilingual name object
      const namePayload = editForm.name_fr
        ? { en: editForm.name_en, fr: editForm.name_fr }
        : editForm.name_en;
      await geographyAPI.updateCountry(selectedCountry.id, {
        ...editForm,
        name: JSON.stringify(namePayload)
      });
      showToast('success', t('admin.countries.update_success', '{{name}} updated successfully').replace('{{name}}', editForm.name_en || editForm.name_fr));
      setIsModalOpen(false);
      fetchCountries();
    } catch (err) {
      showToast('error', t('admin.countries.update_error', 'Failed to update country.'));
    } finally {
      setIsSaving(false);
    }
  };

  const toggleStatus = async (country) => {
    try {
      await geographyAPI.updateCountry(country.id, { is_active: !country.is_active });
      showToast('success', t('admin.countries.status_update_success', '{{name}} is now {{status}}').replace('{{name}}', getTranslated(country.name)).replace('{{status}}', !country.is_active ? t('admin.countries.active', 'active') : t('admin.countries.inactive', 'inactive')));
      fetchCountries();
    } catch (err) {
      showToast('error', t('admin.countries.status_update_error', 'Failed to update status'));
    }
  };

  const handleDelete = async (country) => {
    if (!window.confirm(t('admin.countries.deactivate_confirm', `Deactivate ${getTranslated(country.name)}? This will stop monitoring but keep existing data.`))) return;
    try {
      await geographyAPI.updateCountry(country.id, { is_active: false });
      showToast('success', t('admin.countries.deactivate_success', '{{name}} has been deactivated.').replace('{{name}}', getTranslated(country.name)));
      fetchCountries();
    } catch (err) {
      showToast('error', t('admin.countries.deactivate_error', 'Failed to deactivate country'));
    }
  };

  const filteredCountries = countries.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.iso_code && c.iso_code.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredCountries.length / itemsPerPage);
  const paginatedCountries = filteredCountries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-10 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div>
          <h1 className="text-3xl lg:text-5xl font-black font-display text-foreground tracking-tight m-0 uppercase flex items-center gap-3">
            {t('admin.countries.title_country', 'Country')} <span className="text-primary italic">{t('admin.countries.title_management', 'Management')}</span>
            <div className="hidden lg:flex w-2 h-2 rounded-full bg-primary animate-pulse"></div>
          </h1>
          <p className="text-[10px] lg:text-xs font-black text-muted-foreground uppercase tracking-[0.3em] mt-2 opacity-60">{t('admin.countries.subtitle', 'Manage monitoring by country')}</p>
        </div>

        {/* Global Search & Tools */}
        <div className="flex flex-1 w-full lg:max-w-md items-center gap-4">
          <div className="relative group flex-1">
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-muted-foreground group-focus-within:text-primary transition-colors duration-300" />
            <input
              type="text"
              placeholder={t('admin.countries.search_placeholder', "Search countries...")}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to page 1 on search
              }}
              className="w-full bg-white/50 border-white/40 focus:bg-white focus:border-primary/50 transition-all rounded-2xl py-3.5 pl-12 shadow-sm text-sm font-bold"
            />
          </div>
          <button className="w-12 h-12 rounded-2xl bg-white/80 border border-white/40 flex items-center justify-center text-muted-foreground hover:bg-white hover:text-primary transition-all shadow-sm group">
            <MdFilterList className="text-xl group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </div>

      <div className="glass-card rounded-[3rem] border-white/60 shadow-2xl shadow-primary/5 relative overflow-hidden">
        {/* Subtle decorative background */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/5 rounded-full blur-[80px] -ml-32 -mb-32"></div>

        <div className="overflow-x-auto relative z-10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/50 border-b border-white/60">
                <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-60">ID</th>
                <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-60">{t('admin.countries.table_name', 'Country Name')}</th>
                <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-60">{t('admin.countries.table_code', 'Country Code')}</th>
                <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-60">{t('admin.countries.table_coords', 'Coordinates')}</th>
                <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-60 text-center">{t('admin.countries.table_status', 'Status')}</th>
                <th className="px-10 py-7 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-60 text-right">{t('admin.countries.table_actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/40">
              {paginatedCountries.map((country) => (
                <tr key={country.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-6 text-xs font-bold text-muted-foreground">{country.id}</td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        <MdFlag />
                      </div>
                      <span className="font-bold text-foreground">{getTranslated(country.name)}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="inline-block px-2 py-1 bg-muted rounded-md text-[10px] font-black text-muted-foreground font-mono uppercase tracking-wider border border-border/50">
                      {country.iso_code || '---'}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-[10px] font-bold text-muted-foreground/60 font-mono">
                    {country.latitude.toFixed(4)}, {country.longitude.toFixed(4)}
                  </td>
                  <td className="px-10 py-6 text-center">
                    <button
                      onClick={() => toggleStatus(country)}
                      className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all hover:scale-105 active:scale-95 shadow-sm ${country.is_active
                          ? 'bg-success/5 text-success border-success/20'
                          : 'bg-slate-100 text-muted-foreground border-border/50'
                        }`}
                    >
                      {country.is_active ? (
                        <><div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></div> {t('admin.countries.active', 'Active')}</>
                      ) : (
                        <><MdCancel className="text-sm opacity-60" /> {t('admin.countries.inactive', 'Inactive')}</>
                      )}
                    </button>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => navigate(`/alerts?country_id=${country.id}`)}
                        className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-error hover:bg-error/10 hover:text-error transition-all active:scale-90" title={t('admin.countries.view_alerts', 'View Country Alerts')}
                      >
                        <MdNotificationsActive />
                      </button>
                      <button
                        onClick={() => navigate(`/reports?country_id=${country.id}`)}
                        className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-primary hover:bg-primary/10 hover:text-primary transition-all active:scale-90" title={t('admin.countries.view_reports', 'View Country Reports')}
                      >
                        <MdAnalytics />
                      </button>
                      <button
                        onClick={() => openEditModal(country)}
                        className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all active:scale-90" title={t('admin.countries.edit_properties', 'Edit Properties')}
                      >
                        <MdEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(country)}
                        className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-muted-foreground hover:bg-error/10 hover:text-error transition-all active:scale-90" title={t('admin.countries.deactivate_country', 'Deactivate Country')}
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Improved Table Empty State */}
        {paginatedCountries.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-[2rem] bg-slate-50 flex items-center justify-center text-muted-foreground/30 mb-4 border border-slate-100">
              <MdPublic size={40} />
            </div>
            <p className="text-sm font-bold text-muted-foreground/60">{t('admin.countries.no_countries', 'No countries match your search.')}</p>
          </div>
        )}
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Redesigned Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white w-full max-w-xl rounded-[3.5rem] overflow-hidden shadow-[0_25px_80px_-12px_rgba(0,0,0,0.5)] ring-1 ring-white/20 animate-in zoom-in-95 duration-500 relative flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-8 lg:p-12 pb-6 flex justify-between items-start">
              <div>
                <h3 className="text-3xl lg:text-4xl font-black uppercase tracking-tight text-foreground m-0">{t('admin.countries.title_country', 'Country')} <span className="text-primary italic">{t('admin.countries.title_settings', 'Settings')}</span></h3>
                <p className="text-xs font-bold text-muted-foreground/60 mt-2 flex items-center gap-2">
                  <MdVerified className="text-primary" /> {t('admin.countries.updating_settings', 'Updating settings for')} {getTranslated(selectedCountry?.name)}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-muted-foreground hover:bg-error/5 hover:text-error transition-all group"
              >
                <MdCancel size={28} className="group-hover:rotate-90 transition-transform duration-300" />
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-8 lg:p-12 pt-0 flex-1 overflow-y-auto space-y-10 custom-scrollbar">
              {/* Status Section - HIGHLIGHTED */}
              <div className="p-6 rounded-[2.5rem] bg-slate-50/80 border border-slate-100 flex items-center justify-between group hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm transition-all ${editForm.is_active ? 'bg-success/10 text-success' : 'bg-slate-200 text-muted-foreground'}`}>
                    {editForm.is_active ? <MdCheckCircle /> : <MdCancel />}
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1 leading-none">{t('admin.countries.table_status', 'Status')}</p>
                    <p className="text-sm font-bold text-foreground leading-none">{editForm.is_active ? t('admin.countries.active', 'Active') : t('admin.countries.inactive', 'Inactive')}</p>
                  </div>
                </div>
                <div className="flex bg-white/80 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
                  <button
                    onClick={() => setEditForm({ ...editForm, is_active: true })}
                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${editForm.is_active ? 'bg-success text-white shadow-lg shadow-success/20' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    {t('admin.countries.active', 'Active')}
                  </button>
                  <button
                    onClick={() => setEditForm({ ...editForm, is_active: false })}
                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!editForm.is_active ? 'bg-slate-900 text-white shadow-lg' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    {t('admin.countries.inactive', 'Inactive')}
                  </button>
                </div>
              </div>

              {/* Core Information */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 ml-2">
                  <MdInfo className="text-primary text-xl" />
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 leading-none">{t('admin.countries.basic_info', 'Basic Information')}</h4>
                  <div className="flex-1 h-px bg-slate-100"></div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-3">{t('admin.countries.display_name', 'Name')} (English)</label>
                    <input
                      type="text"
                      placeholder={t('admin.countries.display_name_placeholder', 'e.g. Democratic Republic of Congo')}
                      value={editForm.name_en}
                      onChange={(e) => setEditForm({ ...editForm, name_en: e.target.value })}
                      className="w-full bg-slate-50/50 border-slate-100 border-2 rounded-2xl px-6 py-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 focus:border-primary/20 focus:outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-3">{t('admin.countries.display_name', 'Name')} (Français)</label>
                    <input
                      type="text"
                      placeholder={t('admin.countries.display_name_fr_placeholder', 'ex. République Démocratique du Congo')}
                      value={editForm.name_fr}
                      onChange={(e) => setEditForm({ ...editForm, name_fr: e.target.value })}
                      className="w-full bg-slate-50/50 border-slate-100 border-2 rounded-2xl px-6 py-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 focus:border-primary/20 focus:outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-3">{t('admin.countries.iso_code', 'ISO Code')}</label>
                  <input
                    type="text"
                    placeholder={t('admin.countries.iso_placeholder', 'e.g. COD')}
                    value={editForm.iso_code}
                    onChange={(e) => setEditForm({ ...editForm, iso_code: e.target.value.toUpperCase() })}
                    className="w-full bg-slate-50/50 border-slate-100 border-2 rounded-2xl px-6 py-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 focus:border-primary/20 focus:outline-none transition-all uppercase tracking-widest"
                    maxLength={3}
                  />
                </div>

                <div className="flex items-center gap-3 ml-2 pt-4">
                  <MdPublic className="text-primary text-xl" />
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60 leading-none">{t('admin.countries.location_settings', 'Location Settings')}</h4>
                  <div className="flex-1 h-px bg-slate-100"></div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-3">{t('common.latitude', 'Latitude')}</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="0.0000"
                      value={editForm.latitude}
                      onChange={(e) => setEditForm({ ...editForm, latitude: parseFloat(e.target.value) })}
                      className="w-full bg-slate-50/50 border-slate-100 border-2 rounded-2xl px-6 py-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 focus:border-primary/20 focus:outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-3">{t('common.longitude', 'Longitude')}</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="0.0000"
                      value={editForm.longitude}
                      onChange={(e) => setEditForm({ ...editForm, longitude: parseFloat(e.target.value) })}
                      className="w-full bg-slate-50/50 border-slate-100 border-2 rounded-2xl px-6 py-4 text-sm font-bold focus:ring-4 focus:ring-primary/10 focus:border-primary/20 focus:outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-8 lg:p-12 pt-0 flex gap-4">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-5 rounded-[2rem] border-2 border-slate-100 text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:bg-slate-50 transition-all active:scale-95"
              >
                {t('common.cancel', 'Cancel')}
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-[1.5] py-5 rounded-[2rem] bg-primary text-white text-[11px] font-black uppercase tracking-[0.2em] shadow-[0_15px_40px_-10px_rgba(25,118,210,0.4)] hover:opacity-90 hover:-translate-y-0.5 transition-all active:scale-95 disabled:opacity-50 disabled:translate-y-0"
              >
                {isSaving ? t('common.saving', 'Saving...') : t('common.save_changes', 'Save Changes')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CountryManagement;
