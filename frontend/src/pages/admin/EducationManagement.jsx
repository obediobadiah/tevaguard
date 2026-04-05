import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MdAdd,
  MdSearch,
  MdOutlineEdit,
  MdDelete,
  MdOutlineForest,
  MdOutlinePublic,
  MdWarningAmber,
  MdSecurity,
  MdPeopleOutline,
  MdOutlineLibraryBooks,
  MdVisibility,
  MdVisibilityOff,
  MdDone,
  MdFilterList,
  MdArrowBack,
} from 'react-icons/md';
import { educationAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';

const CATEGORY_ICONS = {
  biodiversity: <MdOutlineForest />,
  ecosystems:   <MdOutlinePublic />,
  threats:      <MdWarningAmber />,
  conservation: <MdSecurity />,
  getInvolved:  <MdPeopleOutline />,
};

const CATEGORY_COLORS = {
  biodiversity: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  ecosystems:   'text-blue-600 bg-blue-50 border-blue-100',
  threats:      'text-amber-600 bg-amber-50 border-amber-100',
  conservation: 'text-violet-600 bg-violet-50 border-violet-100',
  getInvolved:  'text-rose-600 bg-rose-50 border-rose-100',
};

const EducationManagement = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const lang = i18n.language?.split('-')[0] || 'en';

  // ── State ────────────────────────────────────────────────────────────────
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPublished, setFilterPublished] = useState('all');
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const getT = (val) => {
    if (!val) return '';
    if (typeof val === 'string') {
      try { const p = JSON.parse(val); return p[lang] || p['en'] || val; } catch { return val; }
    }
    if (typeof val === 'object') return val[lang] || val['en'] || '';
    return String(val);
  };

  const fetchStories = async () => {
    setLoading(true);
    try {
      const res = await educationAPI.listStories({ published_only: false, limit: 500 });
      setStories(res.data || []);
      setError(null);
    } catch (e) {
      setError(t('common.error_loading', 'Failed to load data.'));
    } finally {
      setLoading(false);
    }
  };

  // ── Admin guard (must be after all hooks) ──────────────────────────────
  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') {
      navigate('/education');
    }
  }, [currentUser, navigate]);

  useEffect(() => { fetchStories(); }, []);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    setDeleting(true);
    try {
      await educationAPI.deleteStory(deleteTargetId);
      setStories(prev => prev.filter(s => s.id !== deleteTargetId));
      showToast(t('education.story_deleted', 'Story deleted successfully.'));
    } catch {
      showToast(t('common.error', 'An error occurred.'), 'error');
    } finally {
      setDeleting(false);
      setDeleteTargetId(null);
    }
  };

  // ── Filtering ─────────────────────────────────────────────────────────────
  const filtered = stories.filter(s => {
    const matchSearch = !searchTerm ||
      getT(s.title).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getT(s.summary).toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = filterCategory === 'all' || s.category === filterCategory;
    const matchPub = filterPublished === 'all' || (filterPublished === 'published' ? s.is_published : !s.is_published);
    return matchSearch && matchCat && matchPub;
  });

  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats = {
    total: stories.length,
    published: stories.filter(s => s.is_published).length,
    drafts: stories.filter(s => !s.is_published).length,
    categories: [...new Set(stories.map(s => s.category))].length,
  };

  const categoryLabel = {
    biodiversity: t('education.cat_nature', 'Nature'),
    ecosystems:   t('education.cat_ecosystems', 'Ecosystems'),
    threats:      t('education.cat_threats', 'Threats'),
    conservation: t('education.cat_protection', 'Protection'),
    getInvolved:  t('education.cat_join', 'Get Involved'),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 lg:py-12 animate-visible">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl border font-bold text-sm flex items-center gap-3 animate-visible ${toast.type === 'error' ? 'bg-error/10 border-error/20 text-error' : 'bg-success/10 border-success/20 text-success'}`}>
          <MdDone className="text-lg" /> {toast.msg}
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-sm mx-4 shadow-2xl border border-border/10 text-center animate-visible">
            <div className="w-16 h-16 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-6">
              <MdDelete className="text-3xl text-error" />
            </div>
            <h3 className="text-xl font-black font-display uppercase tracking-tight mb-3">{t('education.delete_story', 'Delete Story?')}</h3>
            <p className="text-muted-foreground text-sm mb-8">{t('education.delete_confirm', 'This story will be permanently deleted. This action cannot be undone.')}</p>
            <div className="flex gap-4">
              <button onClick={() => setDeleteTargetId(null)} className="flex-1 py-3 rounded-xl bg-slate-50 text-muted-foreground font-black text-[10px] uppercase tracking-widest border border-border/30 hover:bg-slate-100 transition-colors">
                {t('common.cancel', 'Cancel')}
              </button>
              <button onClick={confirmDelete} disabled={deleting} className="flex-1 py-3 rounded-xl bg-error text-white font-black text-[10px] uppercase tracking-widest hover:bg-error/90 transition-colors disabled:opacity-50">
                {deleting ? '...' : t('common.delete', 'Delete')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-10">
        <div>
          <button onClick={() => navigate('/education')} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors mb-4 group">
            <MdArrowBack className="group-hover:-translate-x-1 transition-transform" /> {t('education.back_to_education', 'Back to Education')}
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-1 bg-primary rounded-full"></div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">{t('education.manage', 'Manage')}</span>
          </div>
          <h1 className="text-2xl lg:text-4xl font-black font-display text-foreground m-0 uppercase tracking-tight">
            {t('education.management_title', 'Education')} <span className="text-primary italic">{t('education.management_sub', 'Stories')}</span>
          </h1>
        </div>
        <button
          id="add-story-btn"
          onClick={() => navigate('/admin/education/new')}
          className="w-full lg:w-auto btn-premium py-4 px-10 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-primary/20 flex items-center justify-center gap-3 group active:scale-95 transition-all"
        >
          <MdAdd className="text-xl group-hover:rotate-90 transition-transform duration-500" />
          {t('education.new_story', 'New Story')}
        </button>
      </div>

      {/* ── Stats row ───────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: t('education.total_stories', 'Total Stories'), value: stats.total, color: 'text-primary', bg: 'bg-primary/5' },
          { label: t('education.published', 'Published'), value: stats.published, color: 'text-success', bg: 'bg-success/5' },
          { label: t('education.drafts', 'Drafts'), value: stats.drafts, color: 'text-warning', bg: 'bg-warning/5' },
          { label: t('education.categories', 'Categories'), value: stats.categories, color: 'text-violet-600', bg: 'bg-violet-50' },
        ].map(stat => (
          <div key={stat.label} className={`${stat.bg} rounded-2xl p-5 border border-border/10`}>
            <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">{stat.label}</p>
            <p className={`text-3xl lg:text-4xl font-black font-display ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* ── Search & Filters ────────────────────────────────────────────────── */}
      <div className="bg-white rounded-[2rem] p-5 lg:p-6 shadow-lg shadow-black/[0.03] border border-border/10 mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-xl" />
            <input
              type="text"
              placeholder={t('education.search_stories', 'Search stories...')}
              className="w-full bg-slate-50 border-none rounded-xl py-3.5 pl-12 pr-5 text-sm font-medium focus:ring-4 focus:ring-primary/10 transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3 flex-wrap">
            <div className="relative">
              <MdFilterList className="absolute left-3 top-1/2 -translate-y-1/2 text-primary text-sm" />
              <select
                className="bg-slate-50 border-none rounded-xl py-3.5 pl-9 pr-10 text-[10px] font-black uppercase tracking-widest appearance-none focus:ring-4 focus:ring-primary/10 cursor-pointer"
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
              >
                <option value="all">{t('education.all_categories', 'All Categories')}</option>
                <option value="biodiversity">{t('education.cat_nature', 'Nature')}</option>
                <option value="ecosystems">{t('education.cat_ecosystems', 'Ecosystems')}</option>
                <option value="threats">{t('education.cat_threats', 'Threats')}</option>
                <option value="conservation">{t('education.cat_protection', 'Protection')}</option>
                <option value="getInvolved">{t('education.cat_join', 'Get Involved')}</option>
              </select>
            </div>
            <select
              className="bg-slate-50 border-none rounded-xl py-3.5 px-4 text-[10px] font-black uppercase tracking-widest appearance-none focus:ring-4 focus:ring-primary/10 cursor-pointer"
              value={filterPublished}
              onChange={e => setFilterPublished(e.target.value)}
            >
              <option value="all">{t('education.all_status', 'All Status')}</option>
              <option value="published">{t('education.published_only', 'Published')}</option>
              <option value="draft">{t('education.drafts_only', 'Drafts')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Table ───────────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="bg-white rounded-[2rem] p-12 text-center shadow-lg border border-border/10">
          <div className="w-12 h-12 border-t-[3px] border-primary rounded-full animate-spin mx-auto mb-4 border-r-transparent border-b-transparent border-l-transparent"></div>
          <p className="text-muted-foreground text-sm font-bold">{t('common.loading', 'Loading...')}</p>
        </div>
      ) : error ? (
        <div className="bg-error/5 rounded-[2rem] p-12 text-center border border-error/20">
          <p className="text-error font-bold">{error}</p>
          <button onClick={fetchStories} className="mt-4 btn-premium px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest">
            {t('education.retry', 'Retry')}
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-16 text-center shadow-lg border border-border/10">
          <MdOutlineLibraryBooks className="text-6xl text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="text-xl font-black font-display text-foreground uppercase tracking-tight mb-2">
            {searchTerm ? t('education.no_results', 'No results') : t('education.no_stories_yet', 'No Stories Yet')}
          </h3>
          <p className="text-muted-foreground text-sm mb-8 max-w-xs mx-auto">
            {searchTerm ? t('education.adjust_filter', 'Try adjusting your search.') : t('education.create_first', 'Create the first educational story for the platform.')}
          </p>
          {/* {!searchTerm && (
            <button onClick={() => navigate('/admin/education/new')} className="btn-premium px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest">
              {t('education.new_story', 'New Story')}
            </button>
          )} */}
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] shadow-lg border border-border/10 overflow-hidden">
          {/* Table header */}
          <div className="hidden lg:grid grid-cols-[2fr_1fr_1fr_80px_120px] gap-4 px-8 py-4 bg-slate-50 border-b border-border/30">
            {[t('education.story_col_title', 'Title'), t('education.category', 'Category'), t('education.read_time', 'Read Time'), t('education.status', 'Status'), t('common.actions', 'Actions')].map(h => (
              <span key={h} className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{h}</span>
            ))}
          </div>

          {/* Table rows */}
          <div className="divide-y divide-border/30">
            {filtered.map((story, idx) => (
              <div
                key={story.id}
                className="grid grid-cols-1 lg:grid-cols-[2fr_1fr_1fr_80px_120px] gap-3 lg:gap-4 px-5 lg:px-8 py-5 items-center hover:bg-slate-50 transition-colors group"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                {/* Title & summary */}
                <div className="flex items-center gap-4 min-w-0">
                  {story.image_url ? (
                    <img src={story.image_url} alt="" className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary text-xl flex-shrink-0">
                      <MdOutlineLibraryBooks />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-black text-foreground uppercase tracking-tight group-hover:text-primary transition-colors line-clamp-1">
                      {getT(story.title)}
                    </p>
                    <p className="text-[10px] text-muted-foreground line-clamp-1 mt-0.5">
                      {getT(story.summary)}
                    </p>
                  </div>
                </div>

                {/* Category badge */}
                <div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${CATEGORY_COLORS[story.category] || ''}`}>
                    {CATEGORY_ICONS[story.category]} {categoryLabel[story.category] || story.category}
                  </span>
                </div>

                {/* Read time */}
                <div className="text-xs font-bold text-muted-foreground">
                  {story.read_time_minutes} {t('education.min_read', 'min')}
                </div>

                {/* Published status */}
                <div>
                  {story.is_published ? (
                    <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-success">
                      <MdVisibility /> {t('education.live', 'Live')}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                      <MdVisibilityOff /> {t('education.draft', 'Draft')}
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Link
                    to={`/education/story/${story.id}`}
                    className="p-2.5 rounded-xl bg-slate-100 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                    title={t('education.view_story', 'View story')}
                  >
                    <MdVisibility className="text-base" />
                  </Link>
                  <button
                    onClick={() => navigate(`/admin/education/edit/${story.id}`)}
                    className="p-2.5 rounded-xl bg-slate-100 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                    title={t('common.edit', 'Edit')}
                  >
                    <MdOutlineEdit className="text-base" />
                  </button>
                  <button
                    onClick={() => setDeleteTargetId(story.id)}
                    className="p-2.5 rounded-xl bg-slate-100 text-muted-foreground hover:bg-error/10 hover:text-error transition-colors"
                    title={t('common.delete', 'Delete')}
                  >
                    <MdDelete className="text-base" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-center text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 mt-8">
        {filtered.length} {t('education.stories_shown', 'stories shown')} · {t('education.auto_translate_footer', 'All content auto-translated via deep-translator')}
      </p>
    </div>
  );
};

export default EducationManagement;
