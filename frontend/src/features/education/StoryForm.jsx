import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MdArrowBack,
  MdSave,
  MdOutlineForest,
  MdOutlinePublic,
  MdWarningAmber,
  MdSecurity,
  MdPeopleOutline,
  MdOutlineImage,
  MdTag,
  MdOutlineSchedule,
} from 'react-icons/md';
import { educationAPI } from '../../utils/api';

const CATEGORIES = [
  { id: 'biodiversity', label: 'Nature / Biodiversity', icon: <MdOutlineForest /> },
  { id: 'ecosystems',   label: 'Ecosystems',            icon: <MdOutlinePublic /> },
  { id: 'threats',      label: 'Threats',               icon: <MdWarningAmber /> },
  { id: 'conservation', label: 'Conservation',          icon: <MdSecurity /> },
  { id: 'getInvolved',  label: 'Get Involved',          icon: <MdPeopleOutline /> },
];

const INITIAL = {
  title: '',
  summary: '',
  content: '',
  image_url: '',
  category: 'biodiversity',
  read_time_minutes: 5,
  tags: '',       // comma-separated in the form, converted to array on submit
  is_published: true,
  sort_order: 0,
};

const StoryForm = () => {
  const { id } = useParams();           // present when editing
  const isEdit = Boolean(id);
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const lang = i18n.language?.split('-')[0] || 'en';

  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const getT = (val) => {
    if (!val) return '';
    if (typeof val === 'string') {
      try { const p = JSON.parse(val); return p[lang] || p['en'] || val; } catch { return val; }
    }
    if (typeof val === 'object') return val[lang] || val['en'] || '';
    return String(val);
  };

  // Load existing story when editing
  useEffect(() => {
    if (!isEdit) return;
    const fetchStory = async () => {
      setLoading(true);
      try {
        const res = await educationAPI.getStory(id);
        const s = res.data;
        setForm({
          title: getT(s.title),
          summary: getT(s.summary),
          content: getT(s.content),
          image_url: s.image_url || '',
          category: s.category || 'biodiversity',
          read_time_minutes: s.read_time_minutes || 5,
          tags: Array.isArray(s.tags) ? s.tags.join(', ') : '',
          is_published: s.is_published !== false,
          sort_order: s.sort_order || 0,
        });
        setImagePreview(s.image_url || '');
      } catch {
        setError(t('education.story_not_found', 'Story not found.'));
      } finally {
        setLoading(false);
      }
    };
    fetchStory();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Image size must be less than 5MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError(t('education.title_required', 'Title is required.')); return; }
    if (!form.category)     { setError(t('education.category_required', 'Please select a category.')); return; }

    setSaving(true);
    setError(null);
    try {
      let imageUrl = form.image_url;
      
      // Handle file upload
      if (imageFile) {
        imageUrl = await convertToBase64(imageFile);
      }

      const payload = {
        title: form.title.trim(),
        summary: form.summary.trim() || null,
        content: form.content.trim() || null,
        image_url: imageUrl,
        category: form.category,
        read_time_minutes: Number(form.read_time_minutes) || 5,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        is_published: form.is_published,
        sort_order: Number(form.sort_order) || 0,
      };

      if (isEdit) {
        await educationAPI.updateStory(id, payload);
      } else {
        await educationAPI.createStory(payload);
      }
      setSuccess(true);
      setTimeout(() => navigate('/admin/education'), 1200);
    } catch (err) {
      const detail = err?.response?.data?.detail || t('common.error', 'An error occurred.');
      setError(detail);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="w-14 h-14 border-t-[3px] border-primary rounded-full animate-spin border-r-transparent border-b-transparent border-l-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-8 lg:py-12 animate-visible">
      {/* Header */}
      <div className="flex items-center gap-4 mb-10">
        <button
          onClick={() => navigate('/admin/education')}
          className="p-3 rounded-xl bg-white border border-border/20 text-muted-foreground hover:text-primary hover:border-primary/30 transition-all shadow-sm group"
        >
          <MdArrowBack className="text-xl group-hover:-translate-x-1 transition-transform" />
        </button>
        <div>
          <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground uppercase tracking-tight m-0">
            {isEdit ? t('education.edit_story', 'Edit Story') : t('education.create_story', 'Create Story')}
          </h1>
          <p className="text-muted-foreground text-sm font-medium mt-1">
            {t('education.form_hint', 'Content is automatically translated to English and French when saved.')}
          </p>
        </div>
      </div>

      {/* Success / Error feedback */}
      {success && (
        <div className="mb-6 p-4 bg-success/10 border border-success/20 rounded-2xl text-success font-bold text-sm">
          ✓ {isEdit ? t('education.story_updated', 'Story updated successfully!') : t('education.story_created', 'Story created successfully!')}
        </div>
      )}
      {error && (
        <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-2xl text-error font-bold text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* ── Main column ─────────────────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title */}
            <div className="bg-white rounded-[2rem] p-6 lg:p-8 shadow-lg shadow-black/[0.03] border border-border/10">
              <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">
                {t('education.story_title', 'Title')} <span className="text-error">*</span>
              </label>
              <input
                id="story-title"
                name="title"
                type="text"
                value={form.title}
                onChange={handleChange}
                placeholder={t('education.title_placeholder', 'Enter a clear, descriptive title...')}
                className="w-full bg-slate-50 border-none rounded-xl py-4 px-5 text-sm font-medium focus:ring-4 focus:ring-primary/10 transition-all text-foreground"
                required
              />
            </div>

            {/* Summary */}
            <div className="bg-white rounded-[2rem] p-6 lg:p-8 shadow-lg shadow-black/[0.03] border border-border/10">
              <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">
                {t('education.story_summary', 'Summary')}
              </label>
              <textarea
                id="story-summary"
                name="summary"
                value={form.summary}
                onChange={handleChange}
                rows={3}
                placeholder={t('education.summary_placeholder', 'A short, engaging description shown on the story card...')}
                className="w-full bg-slate-50 border-none rounded-xl py-4 px-5 text-sm font-medium focus:ring-4 focus:ring-primary/10 transition-all resize-none"
              />
            </div>

            {/* Full content */}
            <div className="bg-white rounded-[2rem] p-6 lg:p-8 shadow-lg shadow-black/[0.03] border border-border/10">
              <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                {t('education.story_content', 'Full Article Content')}
              </label>
              <p className="text-[10px] text-muted-foreground mb-4">
                {t('education.content_hint', 'Use double line breaks to create paragraphs. Content is auto-translated on save.')}
              </p>
              <textarea
                id="story-content"
                name="content"
                value={form.content}
                onChange={handleChange}
                rows={14}
                placeholder={t('education.content_placeholder', 'Write the full article here...\n\nUse double line breaks for paragraphs.')}
                className="w-full bg-slate-50 border-none rounded-xl py-4 px-5 text-sm font-medium focus:ring-4 focus:ring-primary/10 transition-all resize-none leading-relaxed"
              />
            </div>
          </div>

          {/* ── Sidebar settings ────────────────────────────────────────────── */}
          <div className="space-y-6">
            {/* Category */}
            <div className="bg-white rounded-[2rem] p-6 shadow-lg shadow-black/[0.03] border border-border/10">
              <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">
                {t('education.category', 'Category')} <span className="text-error">*</span>
              </label>
              <div className="space-y-2">
                {CATEGORIES.map(cat => (
                  <label key={cat.id} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border ${form.category === cat.id ? 'bg-primary/5 border-primary/30 text-primary' : 'border-transparent hover:bg-slate-50 text-muted-foreground'}`}>
                    <input
                      type="radio"
                      name="category"
                      value={cat.id}
                      checked={form.category === cat.id}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <span className="text-lg">{cat.icon}</span>
                    <span className="text-xs font-black uppercase tracking-wide">{cat.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Image Upload */}
            <div className="bg-white rounded-[2rem] p-6 shadow-lg shadow-black/[0.03] border border-border/10">
              <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">
                <MdOutlineImage className="inline mr-1" />{t('education.cover_image', 'Cover Image')}
              </label>
              <div className="space-y-3">
                <input
                  id="story-image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 text-xs font-medium focus:ring-4 focus:ring-primary/10 transition-all file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                />
                <p className="text-[9px] text-muted-foreground">Upload an image (max 5MB, JPG/PNG)</p>
              </div>
              
              {(imagePreview || form.image_url) && (
                <div className="mt-3 rounded-xl overflow-hidden h-28">
                  <img 
                    src={imagePreview || form.image_url} 
                    alt={t('education.cover_preview', 'Cover preview')} 
                    className="w-full h-full object-cover" 
                    onError={e => e.target.style.display='none'}
                  />
                </div>
              )}
            </div>

            {/* Tags */}
            <div className="bg-white rounded-[2rem] p-6 shadow-lg shadow-black/[0.03] border border-border/10">
              <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">
                <MdTag className="inline mr-1" />{t('education.tags', 'Tags')}
              </label>
              <input
                id="story-tags"
                name="tags"
                type="text"
                value={form.tags}
                onChange={handleChange}
                placeholder={t('education.tags_placeholder', 'forests, wildlife, conservation')}
                className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 text-xs font-medium focus:ring-4 focus:ring-primary/10 transition-all"
              />
              <p className="text-[9px] text-muted-foreground mt-2">{t('education.comma_separated', 'Comma-separated')}</p>
            </div>

            {/* Read Time & Sort Order */}
            <div className="bg-white rounded-[2rem] p-6 shadow-lg shadow-black/[0.03] border border-border/10 space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                  {t('education.read_time_label', 'Read Time (minutes)')}
                </label>
                <input
                  id="story-read-time"
                  name="read_time_minutes"
                  type="number"
                  min="1"
                  max="60"
                  value={form.read_time_minutes}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 text-xs font-medium focus:ring-4 focus:ring-primary/10 transition-all"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                  {t('education.sort_order', 'Sort Order')}
                </label>
                <input
                  id="story-sort-order"
                  name="sort_order"
                  type="number"
                  min="0"
                  value={form.sort_order}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 text-xs font-medium focus:ring-4 focus:ring-primary/10 transition-all"
                />
              </div>
            </div>

            {/* Published toggle */}
            <div className="bg-white rounded-[2rem] p-6 shadow-lg shadow-black/[0.03] border border-border/10">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-foreground">{t('education.publish', 'Publish Story')}</p>
                  <p className="text-[9px] text-muted-foreground mt-1">{t('education.publish_hint', 'Visible to all users when published')}</p>
                </div>
                <div className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${form.is_published ? 'bg-primary' : 'bg-slate-200'}`}>
                  <input
                    id="story-published"
                    name="is_published"
                    type="checkbox"
                    checked={form.is_published}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-300 ${form.is_published ? 'translate-x-7' : 'translate-x-1'}`}></div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('/admin/education')}
            className="flex-1 lg:flex-none px-8 py-4 rounded-2xl bg-slate-50 text-muted-foreground font-black text-[10px] uppercase tracking-widest border border-border/30 hover:bg-slate-100 transition-colors"
          >
            {t('common.cancel', 'Cancel')}
          </button>
          <button
            id="story-submit"
            type="submit"
            disabled={saving || success}
            className="flex-1 btn-premium py-4 px-10 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                {t('education.saving_translating', 'Saving & Translating...')}
              </>
            ) : (
              <>
                <MdSave className="text-base" />
                {isEdit ? t('common.save_changes', 'Save Changes') : t('education.publish_story', 'Publish Story')}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StoryForm;
