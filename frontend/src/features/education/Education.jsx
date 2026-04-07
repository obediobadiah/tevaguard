import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MdOutlineForest,
  MdOutlinePublic,
  MdWarningAmber,
  MdSecurity,
  MdPeopleOutline,
  MdArrowForward,
  MdAccessTime,
  MdOutlineLibraryBooks,
  MdLanguage,
  MdChevronRight,
  MdAdd,
  MdOutlineArticle,
  MdSearch,
  MdTune,
} from 'react-icons/md';
import { educationAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';

// ─── Categories Configuration ────────────────────────────────────────────────

const CATEGORY_IMAGES = {
  biodiversity: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80',
  ecosystems: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=1200&q=80',
  threats: 'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?auto=format&fit=crop&w=800&q=80',
  conservation: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=800&q=80',
  getInvolved: 'https://images.unsplash.com/photo-1609599006353-e629aaabaf81?auto=format&fit=crop&w=800&q=80',
};

// Per-story contextual image pools (multiple per category for variety)
const TOPIC_IMAGE_POOLS = {
  biodiversity: [
    'https://images.unsplash.com/photo-1564760055775-d63b17a55c44?auto=format&fit=crop&w=800&q=80', // jaguar
    'https://images.unsplash.com/photo-1474511320723-9a56873867b5?auto=format&fit=crop&w=800&q=80', // fox
    'https://images.unsplash.com/photo-1516912481808-3406841bd33c?auto=format&fit=crop&w=800&q=80', // whale
    'https://images.unsplash.com/photo-1484406566174-9da000fda645?auto=format&fit=crop&w=800&q=80', // elephant
    'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=800&q=80', // parrot
    'https://images.unsplash.com/photo-1520315342629-6f4f1e63e6e0?auto=format&fit=crop&w=800&q=80', // coral reef
  ],
  ecosystems: [
    'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80', // forest
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80', // mountains
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80', // beach
    'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=800&q=80', // aerial nature
    'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=800&q=80', // wetland
    'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?auto=format&fit=crop&w=800&q=80', // savannah
  ],
  threats: [
    'https://images.unsplash.com/photo-1602491453631-e2a5ad90a131?auto=format&fit=crop&w=800&q=80', // wildfire
    'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?auto=format&fit=crop&w=800&q=80', // deforestation
    'https://images.unsplash.com/photo-1604928141064-207cea6f571f?auto=format&fit=crop&w=800&q=80', // plastic pollution beach
    'https://images.unsplash.com/photo-1581275233686-8f4a0e5bc7d5?auto=format&fit=crop&w=800&q=80', // open-pit mining
    'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?auto=format&fit=crop&w=800&q=80', // drought cracked earth
    'https://images.unsplash.com/photo-1618090584176-7132b9911130?auto=format&fit=crop&w=800&q=80', // air pollution factory
  ],
  conservation: [
    'https://images.unsplash.com/photo-1542601906990-b4d3fb773b09?auto=format&fit=crop&w=800&q=80', // tree planting
    'https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=800&q=80', // marine conservation
    'https://images.unsplash.com/photo-1566836610477-3b53b0f4e3c5?auto=format&fit=crop&w=800&q=80', // wildlife ranger
    'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?auto=format&fit=crop&w=800&q=80', // forest restoration
    'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=800&q=80', // solar energy
    'https://images.unsplash.com/photo-1609599006353-e629aaabaf81?auto=format&fit=crop&w=800&q=80', // reforestation seedlings
  ],
  getInvolved: [
    'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80', // volunteers
    'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80', // community cleanup
    'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80', // meeting community
    'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80', // youth activism
    'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=800&q=80', // education outdoors
    'https://images.unsplash.com/photo-1510915228340-29c85a43dcfe?auto=format&fit=crop&w=800&q=80', // researcher field
  ],
};

// Pick a stable image per story from the category pool
const getStoryImage = (story) => {
  if (story.image_url) return story.image_url;
  const pool = TOPIC_IMAGE_POOLS[story.category] || TOPIC_IMAGE_POOLS.biodiversity;
  const idx = (story.id || 0) % pool.length;
  return pool[idx];
};

const Education = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const lang = i18n.language?.split('-')[0] || 'en';
  const isAdmin = currentUser?.role === 'admin';

  const [activeCategory, setActiveCategory] = useState('biodiversity');
  const [apiStories, setApiStories] = useState({});
  const [loadingStories, setLoadingStories] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const categories = [
    { id: 'biodiversity', label: t('education.cat_nature', 'Nature'), icon: <MdOutlineForest />, description: t('education.desc_nature', 'The variety of life on Earth') },
    { id: 'ecosystems', label: t('education.cat_ecosystems', 'Ecosystems'), icon: <MdOutlinePublic />, description: t('education.desc_ecosystems', 'How nature works together') },
    { id: 'threats', label: t('education.cat_threats', 'Threats'), icon: <MdWarningAmber />, description: t('education.desc_threats', 'What puts nature at risk') },
    { id: 'conservation', label: t('education.cat_protection', 'Protection'), icon: <MdSecurity />, description: t('education.desc_protection', 'How we can save nature') },
    { id: 'getInvolved', label: t('education.cat_join', 'Join Us'), icon: <MdPeopleOutline />, description: t('education.desc_join', 'Take action to help') },
  ];

  const categoryMeta = {
    biodiversity: { title: t('education.title_biodiversity', 'Our Natural World'), description: t('education.about_biodiversity', 'The variety of life on Earth keeps our planet healthy.') },
    ecosystems: { title: t('education.title_ecosystems', 'Healthy Ecosystems'), description: t('education.about_ecosystems', 'Ecosystems keep our environment balanced.') },
    threats: { title: t('education.title_threats', 'Current Threats'), description: t('education.about_threats', 'Learn what puts our forests and wildlife in danger.') },
    conservation: { title: t('education.title_conservation', 'Saving Nature'), description: t('education.about_conservation', 'See the best ways to protect the natural world.') },
    getInvolved: { title: t('education.title_involved', 'How You Can Help'), description: t('education.about_involved', 'Everyone can help protect nature.') },
  };

  // ── Fetch stories from API ──────────────────────────────────────────────────
  useEffect(() => {
    const fetchAll = async () => {
      setLoadingStories(true);
      try {
        const res = await educationAPI.listStories({ published_only: true, limit: 200 });
        const grouped = {};
        (res.data || []).forEach(story => {
          const cat = story.category || 'biodiversity';
          if (!grouped[cat]) grouped[cat] = [];
          grouped[cat].push(story);
        });
        setApiStories(grouped);
      } catch (e) {
        console.warn('Could not load stories from API, using defaults:', e);
      } finally {
        setLoadingStories(false);
      }
    };
    fetchAll();
  }, []);

  const getT = (val) => {
    if (!val) return '';
    if (typeof val === 'string') {
      try { const p = JSON.parse(val); return p[lang] || p['en'] || val; } catch { return val; }
    }
    if (typeof val === 'object') return val[lang] || val['en'] || '';
    return val;
  };

  // Get stories from API only
  const getStories = (cat) => {
    const fromApi = apiStories[cat] || [];
    if (!searchTerm) return fromApi;
    return fromApi.filter(s =>
      getT(s.title).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getT(s.summary).toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const totalStories = Object.values(apiStories).reduce((a, arr) => a + arr.length, 0);

  const activeContent = categoryMeta[activeCategory];
  const activeStories = getStories(activeCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 lg:py-12 animate-visible">
      {/* ── Page Header ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-10 lg:mb-16 gap-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-1 shadow-sm bg-primary rounded-full"></div>
            <span className="text-[10px] lg:text-xs font-black uppercase tracking-[0.3em] text-primary">{t('education.header', 'Learn & Protect')}</span>
          </div>
          <h1 className="text-3xl lg:text-5xl font-black font-display text-foreground m-0 uppercase tracking-tight">
            {t('education.title_learn', 'Learn')} &amp; <span className="text-primary italic">{t('education.title_protect', 'Protect')}</span>
          </h1>
          <p className="text-base lg:text-xl text-muted-foreground mt-4 font-medium leading-relaxed">
            {t('education.subtitle', "Giving everyone the tools and knowledge to help protect our planet's forests and wildlife.")}
          </p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="glass p-3 rounded-2xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-xl">
              <MdOutlineLibraryBooks />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground m-0">{t('education.library', 'Library')}</p>
              <p className="text-sm font-bold text-foreground m-0">{totalStories} {t('education.topics', 'Stories')}</p>
            </div>
          </div>

          {isAdmin && (
            <button
              onClick={() => navigate('/admin/education')}
              className="btn-premium px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2"
            >
              <MdTune className="text-base" />
              {t('education.manage', 'Manage')}
            </button>
          )}
        </div>
      </div>

      {/* ── Search Bar ──────────────────────────────────────────────────────── */}
      <div className="relative mb-10">
        <MdSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground text-xl" />
        <input
          type="text"
          placeholder={t('education.search_placeholder', 'Search stories and articles...')}
          className="w-full bg-white border border-border/20 shadow-lg shadow-black/[0.03] rounded-[1.5rem] py-4 pl-14 pr-6 text-sm font-medium focus:ring-4 focus:ring-primary/10 transition-all"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-4 gap-8 lg:gap-12">
        {/* ── Category Sidebar ──────────────────────────────────────────────── */}
        <div className="lg:col-span-1">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 lg:mb-6 block ml-2">{t('education.topics', 'Topics')}</h3>
          <div className="flex lg:flex-col gap-3 overflow-x-auto no-scrollbar pb-4 lg:pb-0">
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`flex-shrink-0 w-[200px] lg:w-full group p-4 rounded-3xl transition-all duration-500 border flex flex-col items-start gap-1 ${activeCategory === cat.id
                  ? 'bg-primary border-primary text-white shadow-2xl shadow-primary/20 lg:-translate-y-1'
                  : 'bg-white border-transparent text-muted-foreground hover:bg-muted/50'
                  }`}
                onClick={() => { setActiveCategory(cat.id); setSearchTerm(''); }}
              >
                <div className="flex items-center gap-3 lg:gap-4 w-full">
                  <span className={`text-xl lg:text-2xl transition-transform group-hover:scale-110 ${activeCategory === cat.id ? 'text-white' : 'text-primary'}`}>
                    {cat.icon}
                  </span>
                  <span className="font-black font-display uppercase tracking-tight text-xs lg:text-sm">{cat.label}</span>
                </div>
                <p className={`text-[8px] lg:text-[9px] font-bold uppercase tracking-widest mt-2 ml-8 lg:ml-10 text-left line-clamp-1 ${activeCategory === cat.id ? 'text-white/60' : 'text-muted-foreground/40'}`}>
                  {cat.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* ── Main Content ──────────────────────────────────────────────────── */}
        <div className="lg:col-span-3 space-y-8 lg:space-y-12">
          {/* Featured Banner */}
          <div className="relative rounded-[2.5rem] lg:rounded-[3.5rem] overflow-hidden group min-h-[300px] lg:min-h-[440px] flex items-end">
            <div className="absolute inset-0 z-0">
              <img
                src={CATEGORY_IMAGES[activeCategory]}
                alt={activeContent.title}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
            </div>
            <div className="relative z-10 p-6 lg:p-12 w-full">
              <div className="flex items-center gap-3 mb-3">
                <span className="px-3 py-1 bg-primary text-white text-[9px] font-black uppercase tracking-widest rounded-full">
                  {categories.find(c => c.id === activeCategory)?.label}
                </span>
                <span className="text-white/50 text-[9px] font-bold uppercase tracking-widest">
                  {getStories(activeCategory).length} {t('education.stories', 'stories')}
                </span>
              </div>
              <h2 className="text-2xl lg:text-4xl font-black font-display text-white mb-3 lg:mb-4 uppercase tracking-tight leading-none">
                {activeContent.title}
              </h2>
              <p className="text-white/80 text-sm lg:text-lg leading-relaxed mb-0 max-w-2xl">
                {activeContent.description}
              </p>
            </div>
          </div>

          {/* Stories Grid */}
          <div>
            <div className="flex items-center justify-between mb-8 px-2">
              <h3 className="text-2xl font-black font-display text-foreground uppercase tracking-tight">{t('education.recent_stories', 'Recent Stories')}</h3>
              <div className="h-[1px] flex-1 bg-border/50 mx-8"></div>
              {isAdmin && (
                <button
                  onClick={() => navigate('/admin/education/new')}
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary-dark transition-colors"
                >
                  <MdAdd className="text-base" /> {t('education.add_story', 'Add Story')}
                </button>
              )}
            </div>

            {loadingStories ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="glass-card p-8 animate-pulse">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 mb-6"></div>
                    <div className="h-4 bg-slate-100 rounded-lg mb-3 w-3/4"></div>
                    <div className="h-3 bg-slate-100 rounded-lg mb-2"></div>
                    <div className="h-3 bg-slate-100 rounded-lg w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : activeStories.length === 0 ? (
              <div className="text-center py-20 glass rounded-[3rem]">
                <MdOutlineArticle className="text-6xl text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-muted-foreground font-bold text-sm">
                  {searchTerm ? t('education.no_results', 'No stories match your search.') : t('education.no_stories', 'No stories added yet.')}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {activeStories.map(article => (
                  <div
                    key={article.id}
                    className="glass-card overflow-hidden group hover:-translate-y-2 transition-all duration-500 flex flex-col h-full cursor-pointer"
                    onClick={() => navigate(`/education/story/${article.id}`)}
                  >
                    {/* Story thumbnail — always visible, contextual per topic */}
                    <div className="h-44 overflow-hidden flex-shrink-0 relative">
                      <img
                        src={getStoryImage(article)}
                        alt={getT(article.title)}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={e => { e.target.src = CATEGORY_IMAGES[article.category] || CATEGORY_IMAGES.biodiversity; }}
                      />
                      {/* Category badge overlay */}
                      <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 bg-black/50 backdrop-blur-sm text-white text-[8px] font-black uppercase tracking-widest rounded-full border border-white/20">
                          {categories.find(c => c.id === article.category)?.label || article.category}
                        </span>
                      </div>
                      {/* Read time overlay */}
                      <div className="absolute top-3 right-3">
                        <span className="flex items-center gap-1 px-2.5 py-1 bg-black/50 backdrop-blur-sm text-white text-[8px] font-black uppercase tracking-widest rounded-full border border-white/20">
                          <MdAccessTime className="text-xs" /> {article.read_time_minutes}m
                        </span>
                      </div>
                    </div>
                    <div className="p-6 lg:p-8 flex flex-col flex-1">
                      <div className="w-10 h-10 rounded-2xl bg-primary/5 flex items-center justify-center text-primary text-lg mb-4 group-hover:bg-primary group-hover:text-white transition-all duration-500 flex-shrink-0">
                        <MdOutlineLibraryBooks />
                      </div>
                      <h4 className="text-base lg:text-lg font-black font-display mb-3 text-foreground uppercase tracking-tight group-hover:text-primary transition-colors leading-tight line-clamp-2">
                        {getT(article.title)}
                      </h4>
                      <p className="text-muted-foreground text-sm leading-relaxed mb-6 flex-1 line-clamp-3">
                        {getT(article.summary)}
                      </p>
                      <div className="flex justify-between items-center pt-4 border-t border-border/50">
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                          <MdAccessTime /> {article.read_time_minutes} {t('education.min_read', 'min')}
                        </div>
                        <Link
                          to={`/education/story/${article.id}`}
                          onClick={e => e.stopPropagation()}
                          className="text-primary hover:text-primary-dark font-black text-[10px] uppercase tracking-widest flex items-center gap-1 transition-all"
                        >
                          {t('common.read_more', 'Read More')} <MdArrowForward className="text-base" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── CTA Banner ──────────────────────────────────────────────────── */}
          <div className="bg-nature-gradient-solid p-10 lg:p-12 rounded-[3rem] lg:rounded-[3.5rem] relative overflow-hidden group shadow-2xl">
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="text-center md:text-left">
                <h3 className="text-3xl lg:text-4xl font-black font-display text-white uppercase tracking-tight mb-4">{t('education.want_to_help', 'Want to help?')}</h3>
                <p className="text-white/80 text-base lg:text-lg max-w-md">{t('education.join_community', 'Join our community and help protect nature.')}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                <Link to="/alerts" className="bg-white text-primary py-4 px-8 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:scale-105 transition-all text-center shadow-xl">
                  {t('education.report_threat', 'Report an Issue')}
                </Link>
                <Link to="/map" className="glass text-white border-white/30 py-4 px-8 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all text-center">
                  {t('education.view_map', 'View the Map')}
                </Link>
              </div>
            </div>
            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform duration-[2s] group-hover:scale-150 group-hover:rotate-45">
              <MdOutlinePublic className="text-[200px] text-white" />
            </div>
          </div>

          {/* ── Global Partners ─────────────────────────────────────────────── */}
          <div className="p-10 lg:p-12 glass rounded-[3rem] border-white/20">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-8 text-center">{t('education.global_partners', 'Our Global Partners')}</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
              {[
                { name: 'IUCN', url: 'https://www.iucn.org/' },
                { name: 'UNEP', url: 'https://www.unep.org/' },
                { name: 'WWF', url: 'https://www.worldwildlife.org/' },
                { name: 'CONSERVATION', url: 'https://www.conservation.org/' },
                { name: 'GFW', url: 'https://www.globalforestwatch.org/' },
              ].map(partner => (
                <a key={partner.name} href={partner.url} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center group">
                  <div className="w-16 h-16 rounded-full bg-white/50 backdrop-blur-sm border border-white/30 flex items-center justify-center text-primary text-2xl transition-all duration-500 group-hover:bg-primary group-hover:text-white group-hover:scale-110 shadow-sm mb-3">
                    <MdLanguage />
                  </div>
                  <span className="text-[10px] font-black tracking-widest text-muted-foreground group-hover:text-primary transition-colors">{partner.name}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Education;