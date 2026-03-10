import React, { useState } from 'react';
import { Link } from 'react-router-dom';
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
  const [activeCategory, setActiveCategory] = useState('biodiversity');

  const categories = [
    { id: 'biodiversity', label: 'Biodiversity', icon: <MdOutlineForest />, description: 'The fundamental matrix of life' },
    { id: 'ecosystems', label: 'Ecosystems', icon: <MdOutlinePublic />, description: 'Planetary life support systems' },
    { id: 'threats', label: 'Threats', icon: <MdWarningAmber />, description: 'Critical vectors of destabilization' },
    { id: 'conservation', label: 'Conservation', icon: <MdSecurity />, description: 'Strategic preservation initiatives' },
    { id: 'getInvolved', label: 'Movement', icon: <MdPeopleOutline />, description: 'Collective tactical action' }
  ];

  const educationalContent = {
    biodiversity: {
      title: 'Biodiversity Matrix',
      description: 'Biodiversity encompasses the profound variety of life on Earth, operating across genetic, species, and ecosystem scales to maintain planetary stability.',
      image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80',
      articles: [
        { id: 1, title: 'The Vitality Paradox', summary: 'How biodiversity provides essential ecosystem services that sustain human civilization.', readTime: '5 min' },
        { id: 2, title: 'Global Hotspots', summary: 'Strategic mapping of the world\'s most biodiverse regions currently under pressure.', readTime: '8 min' },
        { id: 3, title: 'Quantifying Life', summary: 'Technological approaches to monitoring species diversity in real-time.', readTime: '6 min' }
      ]
    },
    ecosystems: {
      title: 'Biosphere Systems',
      description: 'Ecosystems are complex communities where biological organisms interact within precise physical parameters to cycle energy and matter.',
      image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=1200&q=80',
      articles: [
        { id: 4, title: 'Forest Architecture', summary: 'The multi-layered structure and function of primary forest ecosystems.', readTime: '7 min' },
        { id: 5, title: 'Hydrological Networks', summary: 'Aquifers, rivers, and wetlands: the circulatory system of the planet.', readTime: '6 min' },
        { id: 6, title: 'System Services', summary: 'Defining the economic and survival value of healthy biological systems.', readTime: '9 min' }
      ]
    },
    threats: {
      title: 'Destabilization Vectors',
      description: 'Identifying the anthropogenic and natural stressors that threaten the integrity of global ecological systems.',
      image: 'https://images.unsplash.com/photo-1466611653911-95282ee3656b?auto=format&fit=crop&w=1200&q=80',
      articles: [
        { id: 7, title: 'Deforestation Dynamics', summary: 'The cascading impacts of canopy loss on climate and local hydrology.', readTime: '8 min' },
        { id: 8, title: 'Thermal Shift', summary: 'How accelerated climate change is forcing rapid species migration and extinction.', readTime: '10 min' },
        { id: 9, title: 'Chemical Intrusion', summary: 'The persistent legacy of industrial pollutants in pristine ecosystems.', readTime: '7 min' }
      ]
    },
    conservation: {
      title: 'Strategic Preservation',
      description: 'Evidence-based methodologies for protecting, managing, and restoring planetary biological assets.',
      image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb773b09?auto=format&fit=crop&w=1200&q=80',
      articles: [
        { id: 10, title: 'Protected Perimeter', summary: 'The efficacy of national parks and marine reserves in halting biodiversity loss.', readTime: '6 min' },
        { id: 11, title: 'Indigenous Guardianship', summary: 'Why sovereign indigenous management leads to superior conservation outcomes.', readTime: '9 min' },
        { id: 12, title: 'Active Restoration', summary: 'The science of rewilding and ecosystem recovery in degraded landscapes.', readTime: '8 min' }
      ]
    },
    getInvolved: {
      title: 'The Citizen Sentinel',
      description: 'Empowering individuals and communities to become active participants in planetary defense and monitoring.',
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
      articles: [
        { id: 13, title: 'Telemetry 1.0', summary: 'How to contribute high-fidelity field data through citizen science platforms.', readTime: '5 min' },
        { id: 14, title: 'Ecological Footprint', summary: 'Personal lifestyle optimization for minimal biosphere impact.', readTime: '7 min' },
        { id: 15, title: 'Policy Intervention', summary: 'Tactical approaches to environmental advocacy and systemic change.', readTime: '8 min' }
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
            <span className="text-[10px] lg:text-xs font-black uppercase tracking-[0.3em] text-primary">Intelligence & Education</span>
          </div>
          <h1 className="text-3xl lg:text-5xl font-black font-display text-foreground m-0 uppercase tracking-tight">
            Planetary <span className="text-primary italic">Academy</span>
          </h1>
          <p className="text-base lg:text-xl text-muted-foreground mt-4 font-medium leading-relaxed">
            Equipping the next generation of environmental sentinels with critical geospatial and biological intelligence.
          </p>
        </div>

        <div className="flex gap-4">
          <div className="glass p-3 rounded-2xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-xl">
              <MdOutlineLibraryBooks />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground m-0">Modules</p>
              <p className="text-sm font-bold text-foreground m-0">15 Active</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-4 gap-8 lg:gap-12">
        {/* Navigation Sidebar - Horizontal on mobile, Vertical on desktop */}
        <div className="lg:col-span-1">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 lg:mb-6 block ml-2">Intelligence Modules</h3>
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
              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 lg:p-8 rounded-[2rem] lg:rounded-[2.5rem] max-w-2xl">
                <h2 className="text-2xl lg:text-4xl font-black font-display text-white mb-3 lg:mb-4 uppercase tracking-tight leading-none">
                  {activeContent.title}
                </h2>
                <p className="text-white/80 text-sm lg:text-lg leading-relaxed mb-0">
                  {activeContent.description}
                </p>
              </div>
            </div>
          </div>

          {/* Articles Grid */}
          <div>
            <div className="flex items-center justify-between mb-8 px-2">
              <h3 className="text-2xl font-black font-display text-foreground uppercase tracking-tight">Operational Briefings</h3>
              <div className="h-[1px] flex-1 bg-border/50 mx-8"></div>
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group flex items-center gap-2 cursor-pointer">
                View Index <MdChevronRight className="text-lg transition-transform group-hover:translate-x-1" />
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
                      Deploy <MdArrowForward className="text-lg" />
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
                <h3 className="text-4xl font-black font-display text-white uppercase tracking-tight mb-4">Ready for Deployment?</h3>
                <p className="text-white/80 text-lg max-w-md">Transform your intelligence into tactical action and help protect the Virunga biosphere.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                <Link to="/alerts" className="bg-white text-primary py-5 px-10 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:scale-105 transition-all text-center shadow-xl">
                  Report Threat Vector
                </Link>
                <Link to="/map" className="glass text-white border-white/30 py-5 px-10 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all text-center">
                  Geospatial Analysis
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
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-8 text-center">Global Intelligence Partners</h3>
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