import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MdArrowBack,
  MdAccessTime,
  MdOutlineCategory,
  MdCalendarToday,
  MdOutlineEdit,
  MdOutlineForest,
  MdOutlinePublic,
  MdWarningAmber,
  MdSecurity,
  MdPeopleOutline,
  MdOutlineLibraryBooks,
  MdShare,
  MdBookmark,
} from 'react-icons/md';
import { educationAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';

const CATEGORY_ICONS = {
  biodiversity: <MdOutlineForest />,
  ecosystems: <MdOutlinePublic />,
  threats: <MdWarningAmber />,
  conservation: <MdSecurity />,
  getInvolved: <MdPeopleOutline />,
};

const StoryDetail = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const lang = i18n.language?.split('-')[0] || 'en';
  const isAdmin = currentUser?.role === 'admin';

  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedStories, setRelatedStories] = useState([]);

  const getT = (val) => {
    if (!val) return '';
    if (typeof val === 'string') {
      try { const p = JSON.parse(val); return p[lang] || p['en'] || val; } catch { return val; }
    }
    if (typeof val === 'object') return val[lang] || val['en'] || '';
    return String(val);
  };

  useEffect(() => {
    const fetchStory = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await educationAPI.getStory(id);
        setStory(res.data);

        // fetch related stories in same category
        try {
          const relRes = await educationAPI.listStories({ category: res.data.category, limit: 3 });
          setRelatedStories((relRes.data || []).filter(s => s.id !== res.data.id).slice(0, 3));
        } catch (_) {}
      } catch (err) {
        setError(t('education.story_not_found', 'Story not found or could not be loaded.'));
      } finally {
        setLoading(false);
      }
    };
    fetchStory();
  }, [id, lang]);

  const categoryLabel = {
    biodiversity: t('education.cat_nature', 'Nature'),
    ecosystems: t('education.cat_ecosystems', 'Ecosystems'),
    threats: t('education.cat_threats', 'Threats'),
    conservation: t('education.cat_protection', 'Protection'),
    getInvolved: t('education.cat_join', 'Join Us'),
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[70vh]">
        <div className="w-20 h-20 relative mb-8">
          <div className="absolute inset-0 border-[3px] border-primary/20 rounded-full animate-ping"></div>
          <div className="absolute inset-0 border-t-[3px] border-primary rounded-full animate-spin border-r-transparent border-b-transparent border-l-transparent"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <MdOutlineLibraryBooks className="text-2xl text-primary animate-pulse" />
          </div>
        </div>
        <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs">{t('common.loading')}</p>
      </div>
    );
  }

  if (error || !story) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <MdOutlineLibraryBooks className="text-6xl text-muted-foreground/20" />
        <p className="text-muted-foreground font-bold">{error || t('education.story_not_found', 'Story not found.')}</p>
        <button onClick={() => navigate('/education')} className="btn-premium px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest">
          {t('education.back_to_education', 'Back to Education')}
        </button>
      </div>
    );
  }

  const storyTitle = getT(story.title);
  const storySummary = getT(story.summary);
  const storyContent = getT(story.content);
  const cat = story.category || 'biodiversity';

  // Convert plain-text content (with newlines) into paragraphs for rendering
  const renderContent = (text) => {
    if (!text) return <p className="text-muted-foreground italic">{t('education.no_content', 'Full article content coming soon.')}</p>;
    return text.split(/\n\n+/).map((para, i) => (
      <p key={i} className="text-foreground/80 text-base lg:text-lg leading-relaxed mb-6">{para}</p>
    ));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-6 py-8 lg:py-12 animate-visible">
      {/* ── Back navigation ─────────────────────────────────────────────────── */}
      <button
        onClick={() => navigate('/education')}
        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors mb-10 group"
      >
        <MdArrowBack className="text-base group-hover:-translate-x-1 transition-transform" />
        {t('education.back_to_education', 'Back to Education')}
      </button>

      {/* ── Hero Image ──────────────────────────────────────────────────────── */}
      {story.image_url && (
        <div className="relative rounded-[2.5rem] lg:rounded-[3.5rem] overflow-hidden mb-10 h-[260px] lg:h-[420px] group">
          <img
            src={story.image_url}
            alt={storyTitle}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
          <div className="absolute bottom-8 left-8 right-8">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-primary text-white text-[9px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5">
                {CATEGORY_ICONS[cat]} {categoryLabel[cat]}
              </span>
              <span className="px-3 py-1 bg-white/10 backdrop-blur-sm text-white text-[9px] font-black uppercase tracking-widest rounded-full border border-white/20 flex items-center gap-1.5">
                <MdAccessTime /> {story.read_time_minutes} {t('education.min_read', 'min read')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── Article Body ────────────────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-3 gap-10 lg:gap-16">
        <article className="lg:col-span-2">
          {/* Tags */}
          {story.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {story.tags.map(tag => (
                <span key={tag} className="px-3 py-1 bg-primary/5 text-primary text-[9px] font-black uppercase tracking-widest rounded-full border border-primary/10">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-3xl lg:text-4xl font-black font-display text-foreground uppercase tracking-tight leading-tight mb-6">
            {storyTitle}
          </h1>

          {storySummary && (
            <p className="text-lg lg:text-xl text-muted-foreground font-medium leading-relaxed mb-10 pb-10 border-b border-border/40">
              {storySummary}
            </p>
          )}

          {/* Main content */}
          <div className="prose-reset">
            {renderContent(storyContent)}
          </div>

          {/* Bottom action row */}
          <div className="flex flex-wrap items-center gap-4 mt-12 pt-8 border-t border-border/40">
            <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-50 text-muted-foreground text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors border border-border/30">
              <MdShare /> {t('education.share', 'Share')}
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-50 text-muted-foreground text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors border border-border/30">
              <MdBookmark /> {t('education.save', 'Save')}
            </button>
            {isAdmin && (
              <Link
                to={`/admin/education/edit/${story.id}`}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest hover:bg-primary/10 transition-colors border border-primary/20 ml-auto"
              >
                <MdOutlineEdit /> {t('common.edit', 'Edit')}
              </Link>
            )}
          </div>
        </article>

        {/* ── Sidebar ─────────────────────────────────────────────────────── */}
        <aside className="space-y-6">
          {/* Story metadata */}
          <div className="glass-card p-6">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-5">{t('education.story_info', 'About this Story')}</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="text-primary mt-0.5"><MdOutlineCategory /></span>
                <div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 mb-0.5">{t('education.category', 'Category')}</p>
                  <p className="text-sm font-bold text-foreground">{categoryLabel[cat]}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-primary mt-0.5"><MdAccessTime /></span>
                <div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 mb-0.5">{t('education.read_time', 'Read Time')}</p>
                  <p className="text-sm font-bold text-foreground">{story.read_time_minutes} {t('education.minutes', 'minutes')}</p>
                </div>
              </div>
              {story.created_at && (
                <div className="flex items-start gap-3">
                  <span className="text-primary mt-0.5"><MdCalendarToday /></span>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 mb-0.5">{t('education.published', 'Published')}</p>
                    <p className="text-sm font-bold text-foreground">{new Date(story.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              )}
              {story.created_by?.full_name && (
                <div className="flex items-start gap-3">
                  <span className="text-primary mt-0.5"><MdOutlineLibraryBooks /></span>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 mb-0.5">{t('education.author', 'Author')}</p>
                    <p className="text-sm font-bold text-foreground">{story.created_by.full_name}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Related stories */}
          {relatedStories.length > 0 && (
            <div className="glass-card p-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-5">{t('education.related_stories', 'Related Stories')}</h4>
              <div className="space-y-4">
                {relatedStories.map(rel => (
                  <Link
                    key={rel.id}
                    to={`/education/story/${rel.id}`}
                    className="flex items-start gap-3 group cursor-pointer"
                  >
                    {rel.image_url && (
                      <img src={rel.image_url} alt={getT(rel.title)} className="w-14 h-14 rounded-xl object-cover flex-shrink-0 group-hover:scale-105 transition-transform" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-foreground group-hover:text-primary transition-colors leading-tight line-clamp-2 uppercase tracking-tight">
                        {getT(rel.title)}
                      </p>
                      <p className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-widest mt-1 flex items-center gap-1">
                        <MdAccessTime /> {rel.read_time_minutes} {t('education.min_read', 'min')}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Back to education */}
          <Link
            to="/education"
            className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-primary text-white text-[10px] font-black uppercase tracking-widest hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
          >
            <MdOutlineLibraryBooks /> {t('education.explore_all', 'Explore All Topics')}
          </Link>
        </aside>
      </div>
    </div>
  );
};

export default StoryDetail;
