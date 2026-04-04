import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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
  MdChevronRight
} from 'react-icons/md';

const Education = () => {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState('biodiversity');

  const categories = [
    { id: 'biodiversity', label: t('education.cat_nature', 'Nature'), icon: <MdOutlineForest />, description: t('education.desc_nature', 'The variety of life on Earth') },
    { id: 'ecosystems', label: t('education.cat_ecosystems', 'Ecosystems'), icon: <MdOutlinePublic />, description: t('education.desc_ecosystems', 'How nature works together') },
    { id: 'threats', label: t('education.cat_threats', 'Threats'), icon: <MdWarningAmber />, description: t('education.desc_threats', 'What puts nature at risk') },
    { id: 'conservation', label: t('education.cat_protection', 'Protection'), icon: <MdSecurity />, description: t('education.desc_protection', 'How we can save nature') },
    { id: 'getInvolved', label: t('education.cat_join', 'Join Us'), icon: <MdPeopleOutline />, description: t('education.desc_join', 'Take action to help') }
  ];

  const educationalContent = {
    biodiversity: {
      title: t('education.title_biodiversity', 'Our Natural World'),
      description: t('education.about_biodiversity', 'The variety of life on Earth is what keeps our planet healthy. Learn about the different types of plants and animals that live here.'),
      image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80',
      articles: [
        { id: 1, title: t('education.art1_title', 'Why Nature Matters'), summary: t('education.art1_summary', 'How the natural world provides the food, water, and air we need to survive.'), readTime: t('education.time_5m', '5 min') },
        { id: 2, title: t('education.art2_title', 'Nature at Risk'), summary: t('education.art2_summary', 'A look at the most beautiful places on Earth that are currently in danger.'), readTime: t('education.time_8m', '8 min') },
        { id: 3, title: t('education.art3_title', 'Watching Wildlife'), summary: t('education.art3_summary', 'Using simple maps and tools to track animals and plants in real-time.'), readTime: t('education.time_6m', '6 min') }
      ]
    },
    ecosystems: {
      title: t('education.title_ecosystems', 'Healthy Ecosystems'),
      description: t('education.about_ecosystems', 'Ecosystems are communities where plants and animals live together. When they are healthy, they keep our environment balanced.'),
      image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=1200&q=80',
      articles: [
        { id: 4, title: t('education.art4_title', 'Inside the Forest'), summary: t('education.art4_summary', 'How forests work and why large trees are so important for the planet.'), readTime: t('education.time_7m', '7 min') },
        { id: 5, title: t('education.art5_title', 'Water Networks'), summary: t('education.art5_summary', 'Rivers, lakes, and oceans: how water connects everything on Earth.'), readTime: t('education.time_6m', '6 min') },
        { id: 6, title: t('education.art6_title', 'Nature\'s Services'), summary: t('education.art6_summary', 'The simple things nature does for us, like cleaning the air and water.'), readTime: t('education.time_9m', '9 min') }
      ]
    },
    threats: {
      title: t('education.title_threats', 'Current Threats'),
      description: t('education.about_threats', 'Learn about the main things that are putting our forests and wildlife in danger today.'),
      image: 'https://images.unsplash.com/photo-1466611653911-95282ee3656b?auto=format&fit=crop&w=1200&q=80',
      articles: [
        { id: 7, title: t('education.art7_title', 'Losing Our Forests'), summary: t('education.art7_summary', 'What happens when we cut down too many trees and how it affects the weather.'), readTime: t('education.time_8m', '8 min') },
        { id: 8, title: t('education.art8_title', 'Climate Change'), summary: t('education.art8_summary', 'How a warming planet is making it harder for animals to find food and homes.'), readTime: t('education.time_10m', '10 min') },
        { id: 9, title: t('education.art9_title', 'Pollution Issues'), summary: t('education.art9_summary', 'The problems caused by trash and chemicals in our rivers and forests.'), readTime: t('education.time_7m', '7 min') }
      ]
    },
    conservation: {
      title: t('education.title_conservation', 'Saving Nature'),
      description: t('education.about_conservation', 'See the best ways we are working to protect and restore the natural world around us.'),
      image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb773b09?auto=format&fit=crop&w=1200&q=80',
      articles: [
        { id: 10, title: t('education.art10_title', 'Protected Parks'), summary: t('education.art10_summary', 'How national parks and reserves help keep wildlife safe from harm.'), readTime: t('education.time_6m', '6 min') },
        { id: 11, title: t('education.art11_title', 'Local Guardians'), summary: t('education.art11_summary', 'How local communities are the best at taking care of their own forests.'), readTime: t('education.time_9m', '9 min') },
        { id: 12, title: t('education.art12_title', 'Planting for the Future'), summary: t('education.art12_summary', 'The simple science of growing new forests and bringing back wildlife.'), readTime: t('education.time_8m', '8 min') }
      ]
    },
    getInvolved: {
      title: t('education.title_involved', 'How You Can Help'),
      description: t('education.about_involved', 'Everyone can help protect nature. Learn how you can use our tools to make a difference.'),
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
      articles: [
        { id: 13, title: t('education.art13_title', 'Using TevaGuard'), summary: t('education.art13_summary', 'How to use our app to report issues and see what\'s happening in nature.'), readTime: t('education.time_5m', '5 min') },
        { id: 14, title: t('education.art14_title', 'Living Green'), summary: t('education.art14_summary', 'Simple things you can do every day to help keep the planet healthy.'), readTime: t('education.time_7m', '7 min') },
        { id: 15, title: t('education.art15_title', 'Speaking Up'), summary: t('education.art15_summary', 'How to tell others about nature and help make big changes in your area.'), readTime: t('education.time_8m', '8 min') }
      ]
    }
  };

  const activeContent = educationalContent[activeCategory];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 lg:py-12 animate-visible">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-10 lg:mb-16 gap-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-1 h-1 shadow-sm bg-primary rounded-full"></div>
            <span className="text-[10px] lg:text-xs font-black uppercase tracking-[0.3em] text-primary">{t('education.header', 'Learn & Protect')}</span>
          </div>
          <h1 className="text-3xl lg:text-5xl font-black font-display text-foreground m-0 uppercase tracking-tight">
            {t('education.title_learn', 'Learn')} & <span className="text-primary italic">{t('education.title_protect', 'Protect')}</span>
          </h1>
          <p className="text-base lg:text-xl text-muted-foreground mt-4 font-medium leading-relaxed">
            {t('education.subtitle', 'Giving everyone the tools and knowledge to help protect our planet\'s forests and wildlife.')}
          </p>
        </div>

        <div className="flex gap-4">
          <div className="glass p-3 rounded-2xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-xl">
              <MdOutlineLibraryBooks />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground m-0">{t('education.library', 'Library')}</p>
              <p className="text-sm font-bold text-foreground m-0">15 {t('education.topics', 'Topics')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-4 gap-8 lg:gap-12">
        {/* Navigation Sidebar - Horizontal on mobile, Vertical on desktop */}
        <div className="lg:col-span-1">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 lg:mb-6 block ml-2">{t('education.topics', 'Topics')}</h3>
          <div className="flex lg:flex-col gap-3 overflow-x-auto no-scrollbar pb-4 lg:pb-0">
            {categories.map(category => (
              <button
                key={category.id}
                className={`flex-shrink-0 w-[200px] lg:w-full group p-4 rounded-3xl transition-all duration-500 border flex flex-col items-start gap-1 ${activeCategory === category.id
                  ? 'bg-primary border-primary text-white shadow-2xl shadow-primary/20 lg:-translate-y-1'
                  : 'bg-white border-transparent text-muted-foreground hover:bg-muted/50'
                  }`}
                onClick={() => setActiveCategory(category.id)}
              >
                <div className="flex items-center gap-3 lg:gap-4 w-full">
                  <span className={`text-xl lg:text-2xl transition-transform group-hover:scale-110 ${activeCategory === category.id ? 'text-white' : 'text-primary'}`}>
                    {category.icon}
                  </span>
                  <span className="font-black font-display uppercase tracking-tight text-xs lg:text-sm">
                    {category.label}
                  </span>
                </div>
                <p className={`text-[8px] lg:text-[9px] font-bold uppercase tracking-widest mt-2 ml-8 lg:ml-10 text-left line-clamp-1 ${activeCategory === category.id ? 'text-white/60' : 'text-muted-foreground/40'}`}>
                  {category.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3 space-y-8 lg:space-y-12">
          {/* Featured Module Header */}
          <div className="relative rounded-[2.5rem] lg:rounded-[3.5rem] overflow-hidden group min-h-[300px] lg:min-h-[500px] flex items-end">
            <div className="absolute inset-0 z-0">
              <img
                src={activeContent.image}
                alt={activeContent.title}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
            </div>

            <div className="relative z-10 p-6 lg:p-12 w-full">
              <h2 className="text-2xl lg:text-4xl font-black font-display text-white mb-3 lg:mb-4 uppercase tracking-tight leading-none">
                {activeContent.title}
              </h2>
              <p className="text-white/80 text-sm lg:text-lg leading-relaxed mb-0">
                {activeContent.description}
              </p>
            </div>
          </div>

          {/* Articles Grid */}
          <div>
            <div className="flex items-center justify-between mb-8 px-2">
              <h3 className="text-2xl font-black font-display text-foreground uppercase tracking-tight">{t('education.recent_stories', 'Recent Stories')}</h3>
              <div className="h-[1px] flex-1 bg-border/50 mx-8"></div>
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group flex items-center gap-2 cursor-pointer">
                {t('common.view_all', 'View All')} <MdChevronRight className="text-lg transition-transform group-hover:translate-x-1" />
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {activeContent.articles.map(article => (
                <div key={article.id} className="glass-card p-8 group hover:-translate-y-2 transition-all duration-500 flex flex-col h-full">
                  <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary text-xl mb-6 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                    <MdOutlineLibraryBooks />
                  </div>
                  <h4 className="text-xl font-black font-display mb-4 text-foreground uppercase tracking-tight group-hover:text-primary transition-colors leading-tight">
                    {article.title}
                  </h4>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-8 flex-1">
                    {article.summary}
                  </p>
                  <div className="flex justify-between items-center pt-6 border-t border-border/50">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                      <MdAccessTime /> {article.readTime}
                    </div>
                    <Link to={`/education/article/${article.id}`} className="text-primary hover:text-primary-dark font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all">
                      {t('common.read_more', 'Read More')} <MdArrowForward className="text-lg" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Call to Action Container */}
          <div className="bg-nature-gradient-solid p-12 rounded-[3.5rem] relative overflow-hidden group shadow-2xl">
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
              <div className="text-center md:text-left">
                <h3 className="text-4xl font-black font-display text-white uppercase tracking-tight mb-4">{t('education.want_to_help', 'Want to help?')}</h3>
                <p className="text-white/80 text-lg max-w-md">{t('education.join_community', 'Join our community and help protect nature.')}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                <Link to="/alerts" className="bg-white text-primary py-5 px-10 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:scale-105 transition-all text-center shadow-xl">
                  {t('education.report_threat', 'Report a Threat')}
                </Link>
                <Link to="/map" className="glass text-white border-white/30 py-5 px-10 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all text-center">
                  {t('education.view_map', 'View the Map')}
                </Link>
              </div>
            </div>

            {/* Visual Flair */}
            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform duration-[2s] group-hover:scale-150 group-hover:rotate-45">
              <MdOutlinePublic className="text-[200px] text-white" />
            </div>
          </div>

          {/* External Partners */}
          <div className="p-12 glass rounded-[3rem] border-white/20">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-8 text-center">{t('education.global_partners', 'Our Global Partners')}</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
              {[
                { name: 'IUCN', url: 'https://www.iucn.org/' },
                { name: 'UNEP', url: 'https://www.unep.org/' },
                { name: 'WWF', url: 'https://www.worldwildlife.org/' },
                { name: 'CONSERVATION', url: 'https://www.conservation.org/' },
                { name: 'GFW', url: 'https://www.globalforestwatch.org/' }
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