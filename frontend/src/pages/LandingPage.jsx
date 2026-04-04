import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import HeroVideo from './landingPage/HeroVideo';
import VideoTour from './landingPage/VideoTour';
import Testimonials from './landingPage/Testimonials';
import StatsSection from './landingPage/StatsSection';
import Partners from './landingPage/Partners';
import ScrollAnimation from './landingPage/ScrollAnimation';
import {
  MdOutlineEco,
  MdMap,
  MdWarning,
  MdOutlineReportProblem,
  MdPublic,
  MdPlayArrow,
  MdChevronRight,
  MdDone,
  MdForest,
  MdScience,
  MdMonitorHeart,
  MdOutlineVolunteerActivism,
  MdOutlineArticle,
  MdMenuBook,
  MdTranslate
} from 'react-icons/md';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const LandingPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const [animatedSections, setAnimatedSections] = useState({});

  useEffect(() => {
    setIsVisible(true);

    // Parallax effect for hero section
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const heroImage = document.querySelector('.hero-image');
      if (heroImage) {
        heroImage.style.transform = `translateY(${scrollY * 0.4}px)`;
      }

      // Animate sections on scroll
      const sections = document.querySelectorAll('.animate-on-scroll');
      sections.forEach(section => {
        const sectionTop = section.getBoundingClientRect().top;
        const sectionId = section.id;

        if (sectionTop < window.innerHeight * 0.75 && !animatedSections[sectionId]) {
          section.classList.add('animate-visible');
          setAnimatedSections(prev => ({ ...prev, [sectionId]: true }));
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    // Trigger once to check initial viewable sections
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [animatedSections]);

  const handleGetStarted = () => {
    login();
    navigate('/login');
  };

  // Feature cards data
  const features = [
    {
      icon: <MdMap className="text-secondary" />,
      title: t('landing.feature1_title'),
      description: t('landing.feature1_desc'),
      color: "secondary",
      delay: 0
    },
    {
      icon: <MdWarning className="text-error" />,
      title: t('landing.feature2_title'),
      description: t('landing.feature2_desc'),
      color: "error",
      delay: 100
    },
    {
      icon: <MdOutlineReportProblem className="text-primary-dark" />,
      title: t('landing.feature3_title'),
      description: t('landing.feature3_desc'),
      color: "primary-dark",
      delay: 200
    },
    {
      icon: <MdMenuBook className="text-success" />,
      title: t('landing.feature4_title'),
      description: t('landing.feature4_desc'),
      color: "success",
      delay: 300
    }
  ];

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'en' ? 'fr' : 'en';
    i18n.changeLanguage(nextLang);
  };

  // Data sources
  const dataSources = [
    {
      title: "NASA Earth Observations",
      description: "Satellite imagery and climate data",
      icon: <MdPublic />
    },
    {
      title: "Global Forest Watch",
      description: "Deforestation and forest fire monitoring",
      icon: <MdForest />
    },
    {
      title: "OpenStreetMap",
      description: "Geographic data and mapping",
      icon: <MdMap />
    },
    {
      title: "GBIF",
      description: "Global Biodiversity Information",
      icon: <MdScience />
    },
    {
      title: "UNEP Environmental Data",
      description: "United Nations environmental statistics",
      icon: <MdOutlineArticle />
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden font-sans">
      <ScrollAnimation />

      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/20 rounded-full blur-[140px] animate-pulse-soft opacity-60"></div>
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-secondary/15 rounded-full blur-[140px] animate-pulse-soft opacity-40" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[45%] h-[45%] bg-blue-500/10 rounded-full blur-[140px] animate-pulse-soft opacity-30" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Animated Header */}
      <header className="flex justify-between items-center py-6 px-[8%] backdrop-blur-xl border-b border-white/5 sticky top-0 z-50 transition-all duration-500">
        <div className="flex items-center gap-4 group cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-11 h-11 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 shadow-2xl group-hover:scale-110 transition-all duration-500 overflow-hidden relative">
            <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <img src="/images/tevaguard-logo.svg" alt="TevaGuard" className="w-8 h-8 object-contain relative z-10" />
          </div>
          <h1 className="text-2xl font-black text-foreground tracking-[-0.05em] uppercase leading-tight font-display">
            TEVA<span className="text-primary italic">GUARD</span>
          </h1>
        </div>
        <nav className="hidden lg:block bg-white/5 border border-white/10 rounded-full px-8 py-3 backdrop-blur-md">
          <ul className="flex items-center gap-12 list-none m-0">
            <li><a href="#features" className="text-[11px] uppercase tracking-[0.2em] font-black text-muted-foreground hover:text-primary transition-all duration-300 no-underline">{t('landing.nav_features')}</a></li>
            <li><a href="#about" className="text-[11px] uppercase tracking-[0.2em] font-black text-muted-foreground hover:text-primary transition-all duration-300 no-underline">{t('landing.nav_about')}</a></li>
            <li><a href="#data" className="text-[11px] uppercase tracking-[0.2em] font-black text-muted-foreground hover:text-primary transition-all duration-300 no-underline">{t('landing.nav_data')}</a></li>
          </ul>
        </nav>
        <div className="flex items-center gap-4 lg:gap-6">
          <button
            onClick={toggleLanguage}
            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all text-white"
            title={i18n.language === 'en' ? 'Passer en Français' : 'Switch to English'}
          >
            <MdTranslate className="text-lg" />
          </button>
          <button
            onClick={handleGetStarted}
            className="btn-premium py-2.5 px-8 text-[11px] uppercase tracking-[0.2em] font-black"
          >
            {t('common.sign_in')}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[95vh] flex items-center overflow-hidden pt-10 pb-32">
        <HeroVideo />

        <div className="container mx-auto px-[8%] relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className={`transform transition-all duration-1000 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-white text-[10px] uppercase tracking-[0.3em] font-black mb-10 animate-float shadow-2xl">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
                </span>
                {t('landing.hero_badge')}
              </div>
              <h1 className="text-6xl md:text-[8rem] font-black mb-6 text-white leading-[0.9] font-display drop-shadow-2xl tracking-[-0.05em]">
                {t('landing.hero_title_line1')} <br /> <span className="text-primary italic">{t('landing.hero_title_line2')}</span>
              </h1>
              <p className="text-lg md:text-xl mb-10 text-white/80 max-w-xl leading-relaxed drop-shadow-md font-medium">
                {t('landing.hero_subtitle')}
              </p>
              <div className="flex flex-wrap gap-6">
                <button
                  onClick={handleGetStarted}
                  className="btn-premium group py-5 px-10 text-[12px] uppercase tracking-[0.3em]"
                >
                  {t('common.get_started')}
                  <MdChevronRight className="text-2xl group-hover:translate-x-1 transition-transform" />
                </button>
                <a
                  href="#video-tour"
                  className="px-10 py-5 rounded-2xl border border-white/20 text-white hover:bg-white hover:text-slate-900 transition-all backdrop-blur-md font-black text-[10px] uppercase tracking-[0.3em] flex items-center gap-3 active:scale-95"
                >
                  <MdPlayArrow className="text-2xl" />
                  {t('landing.watch_demo')}
                </a>
              </div>
            </div>

            <div className={`transform transition-all duration-1000 delay-300 hidden lg:block ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <div className="glass-card p-10 relative overflow-hidden group !rounded-[2.5rem] !bg-black/40 !backdrop-blur-[40px] border-white/10 shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-6 opacity-60">
                    <div className="w-1.5 h-4 bg-primary rounded-full"></div>
                    <span className="text-[10px] font-black uppercase tracking-0.4em text-white italic">{t('landing.live_data')}</span>
                  </div>
                  <h2 className="text-3xl font-black text-white mb-8 font-display tracking-tight leading-tight uppercase">{t('landing.highlights_title_line1')} <br /> {t('landing.highlights_title_line2')}</h2>

                  <div className="space-y-6">
                    {[
                      { label: t('landing.highlight1_label'), val: t('landing.highlight1_val'), color: 'text-primary' },
                      { label: t('landing.highlight2_label'), val: t('landing.highlight2_val'), color: 'text-primary' },
                      { label: t('landing.highlight3_label'), val: t('landing.highlight3_val'), color: 'text-secondary' },
                      { label: t('landing.highlight4_label'), val: t('landing.highlight4_val'), color: 'text-primary' }
                    ].map((item, index) => (
                      <div key={index} className="flex justify-between items-center group/item hover:translate-x-2 transition-transform duration-500">
                        <span className="text-[11px] font-black uppercase tracking-widest text-white/40">{item.label}</span>
                        <span className={`text-[12px] font-black uppercase tracking-widest ${item.color}`}>{item.val}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-16 pt-10 border-t border-white/5">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-[10px] font-black uppercase tracking-widest text-white/30">{t('landing.conservation_action')}</span>
                      <span className="text-primary font-black text-xs">92%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-primary to-primary-light w-[92%] rounded-full shadow-[0_0_20px_rgba(16,185,129,0.5)]"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-40 px-6 relative bg-white overflow-hidden">
        <div className="absolute top-0 right-0 w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] -mr-[20%] -mt-[10%]"></div>
        <div className="absolute bottom-0 left-0 w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[120px] -ml-[20%] -mb-[10%]"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-24 animate-on-scroll">
            <div className="flex items-center justify-center gap-3 mb-6 opacity-60">
              <div className="w-1.5 h-4 bg-primary rounded-full"></div>
              <span className="text-[10px] font-black uppercase tracking-0.5em text-foreground italic">{t('landing.features_badge')}</span>
            </div>
            <h2 className="text-5xl md:text-8xl font-black mb-6 text-foreground font-display tracking-tight uppercase leading-none">{t('landing.features_title_line1')} <span className="text-primary italic">{t('landing.features_title_line2')}</span></h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed italic opacity-70">
              {t('landing.features_subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group relative h-full p-8 lg:p-10 bg-gradient-to-br from-white to-slate-50 hover:from-primary/5 hover:to-white rounded-[2rem] lg:rounded-[2.5rem] border border-white hover:border-primary/30 shadow-lg hover:shadow-xl hover:shadow-primary/10 transition-all duration-500 cursor-pointer overflow-hidden"
                style={{ transitionDelay: `${feature.delay}ms` }}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
                <div className="relative z-10 flex flex-col h-full">
                  <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-[1.25rem] lg:rounded-[1.5rem] bg-white border border-primary/20 shadow-md flex items-center justify-center text-3xl lg:text-4xl mb-6 lg:mb-8 group-hover:scale-110 group-hover:bg-primary/10 group-hover:border-primary/40 transition-all duration-500">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl lg:text-2xl font-black mb-4 text-foreground font-display tracking-tight leading-tight group-hover:text-primary transition-colors duration-300">{feature.title}</h3>
                  <p className="text-sm lg:text-base text-muted-foreground mb-6 lg:mb-8 leading-relaxed font-medium opacity-75 group-hover:opacity-100 transition-opacity duration-300 flex-grow">{feature.description}</p>
                  <div className="flex items-center gap-2 text-[11px] lg:text-[12px] uppercase tracking-[0.15em] font-black text-primary group-hover:gap-3 transition-all duration-300 pt-4 border-t border-primary/10">
                    {t('common.learn_more')} <MdChevronRight className="text-base lg:text-lg group-hover:translate-x-1 transition-transform duration-300" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <StatsSection />

      <VideoTour />

      {/* About Section */}
      <section id="about" className="relative py-48 px-6 bg-slate-950 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#528540_1px,transparent_1px)] [background-size:40px_40px]"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-32 items-center">
            <div className="animate-on-scroll">
              <div className="flex items-center gap-3 mb-8 opacity-60">
                <div className="w-1.5 h-4 bg-primary rounded-full"></div>
                <span className="text-[10px] font-black uppercase tracking-0.5em text-white">{t('landing.about_badge')}</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-8 text-white font-display tracking-tight leading-tight uppercase">{t('landing.about_title_line1')} <br /> <span className="text-primary italic">{t('landing.about_title_line2')}</span></h2>
              <p className="text-lg mb-10 text-white/70 leading-relaxed font-medium max-w-xl">
                {t('landing.about_desc')}
              </p>

              <div className="grid sm:grid-cols-2 gap-8 mt-16">
                {[
                  { icon: <MdOutlineVolunteerActivism />, title: t('landing.about_feature1_title'), desc: t('landing.about_feature1_desc') },
                  { icon: <MdMonitorHeart />, title: t('landing.about_feature2_title'), desc: t('landing.about_feature2_desc') }
                ].map((stat, i) => (
                  <div key={i} className="p-7 rounded-[2rem] bg-white/10 border border-white/10 backdrop-blur-xl group hover:border-primary/40 transition-all duration-500">
                    <div className="text-3xl text-primary mb-4 group-hover:scale-110 transition-transform">{stat.icon}</div>
                    <h3 className="text-base font-black text-white mb-2 uppercase tracking-tight">{stat.title}</h3>
                    <p className="text-[13px] text-white/60 leading-relaxed font-medium">{stat.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative animate-on-scroll">
              <div className="absolute -inset-20 bg-primary/20 rounded-full blur-[120px] opacity-50"></div>
              <div className="relative rounded-[4rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.8)] border-[12px] border-white/5 group">
                <img
                  src="https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
                  alt="Nature Command"
                  className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60"></div>
                <div className="absolute bottom-10 left-10 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center animate-pulse">
                    <MdScience className="text-white text-xl" />
                  </div>
                  <div className="text-white">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Field Spot 09</p>
                    <p className="font-black italic">Forest Green Hub</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Data Section */}
      <section id="data" className="py-48 px-6 bg-slate-50 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-primary/5 rounded-full blur-[140px]"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-24">
            <div className="flex items-center justify-center gap-3 mb-6 opacity-60">
              <div className="w-1.5 h-4 bg-primary rounded-full"></div>
              <span className="text-[10px] font-black uppercase tracking-0.5em text-foreground italic">{t('landing.data_badge')}</span>
            </div>
            <h2 className="text-5xl md:text-8xl font-black mb-10 text-foreground font-display tracking-tight leading-none uppercase text-center mx-auto">{t('landing.data_title_line1')} <br /> <span className="text-primary italic">{t('landing.data_title_line2')}</span></h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed italic opacity-60">
              {t('landing.data_subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8">
            {[
                { title: t('landing.source1_title'), description: t('landing.source1_desc'), icon: <MdPublic /> },
                { title: t('landing.source2_title'), description: t('landing.source2_desc'), icon: <MdForest /> },
                { title: t('landing.source3_title'), description: t('landing.source3_desc'), icon: <MdMap /> },
                { title: t('landing.source4_title'), description: t('landing.source4_desc'), icon: <MdScience /> },
                { title: t('landing.source5_title'), description: t('landing.source5_desc'), icon: <MdOutlineArticle /> }
            ].map((source, index) => (
              <div key={index} className="group relative p-8 lg:p-10 text-center h-full bg-gradient-to-br from-white to-slate-50 hover:from-secondary/5 hover:to-white rounded-[2rem] lg:rounded-[2.5rem] border border-white hover:border-secondary/30 shadow-lg hover:shadow-xl hover:shadow-secondary/10 transition-all duration-500 cursor-pointer overflow-hidden">
                <div className="absolute top-0 right-0 w-28 h-28 bg-secondary/5 rounded-full -mr-14 -mt-14 group-hover:scale-150 transition-transform duration-700"></div>
                <div className="relative z-10 flex flex-col h-full items-center justify-start">
                  <div className="text-5xl lg:text-6xl mb-6 lg:mb-8 text-secondary group-hover:scale-125 group-hover:-rotate-6 transition-all duration-500">{source.icon}</div>
                  <h3 className="text-base lg:text-lg font-black mb-3 font-display uppercase tracking-tight text-foreground group-hover:text-secondary transition-colors duration-300">{source.title}</h3>
                  <p className="text-[12px] lg:text-[13px] text-muted-foreground leading-relaxed font-medium opacity-70 group-hover:opacity-100 transition-opacity">{source.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Partners />
      <Testimonials />

      {/* Premium Footer */}
      <footer className="bg-slate-950 text-white py-40 px-[8%] relative overflow-hidden border-t border-white/5">
        <div className="absolute bottom-0 right-0 w-[60%] h-[60%] bg-primary/10 rounded-full blur-[160px] opacity-40"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-5 gap-24 mb-32">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-4 mb-10 group">
                <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center transition-all group-hover:border-primary/50 shadow-2xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <img src="/images/tevaguard-logo.svg" alt="TevaGuard" className="w-10 h-10 object-contain relative z-10" />
                </div>
                <h3 className="text-4xl font-black uppercase tracking-[-0.05em] font-display">TEVA<span className="text-primary italic">GUARD</span></h3>
              </div>
              <p className="text-3xl text-white/30 max-w-md leading-[1.4] mb-12 font-medium italic">
                {t('landing.footer_tagline_prefix')} <span className="text-white opacity-80">{t('landing.footer_tagline_highlight')}</span>.
              </p>
              <div className="flex gap-4">
                {['Twitter', 'LinkedIn', 'GitHub'].map(s => (
                  <a key={s} href="#!" className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-primary hover:border-primary transition-all text-xl shadow-2xl">
                    <span className="sr-only">{s}</span>
                    <MdPublic />
                  </a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-3 gap-16">
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-0.4em mb-10 text-white opacity-30 italic">{t('landing.footer_links_title')}</h4>
                <ul className="space-y-6 list-none p-0 m-0">
                  {['nav_features', 'nav_about', 'documentation', 'support'].map(l => (
                    <li key={l}><Link to="#!" className="text-white/40 hover:text-primary transition-all duration-300 no-underline text-[15px] font-black uppercase tracking-tight flex items-center gap-2 group hover:gap-4">
                      {t(`landing.${l}`)} <MdChevronRight className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link></li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-[10px] font-black uppercase tracking-0.4em mb-10 text-white opacity-30 italic">{t('landing.footer_data_title')}</h4>
                <ul className="space-y-6 list-none p-0 m-0">
                  {['monitor', 'analyze', 'report', 'learn'].map(l => (
                    <li key={l}><Link to="#!" className="text-white/40 hover:text-primary transition-all duration-300 no-underline text-[15px] font-black uppercase tracking-tight flex items-center gap-2 group hover:gap-4">
                      {t(`landing.${l}`)} <MdChevronRight className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link></li>
                  ))}
                </ul>
              </div>

              <div className="col-span-2 md:col-span-1">
                <h4 className="text-[10px] font-black uppercase tracking-0.4em mb-10 text-white opacity-30 italic">{t('landing.footer_newsletter_title')}</h4>
                <p className="text-white/30 mb-10 text-sm font-medium leading-relaxed italic">{t('landing.footer_newsletter_desc')}</p>
                <div className="relative group/input">
                  <input type="email" placeholder={t('landing.footer_newsletter_placeholder')} className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] px-6 py-5 text-[10px] font-black tracking-widest text-white focus:outline-none focus:border-primary transition-all group-hover/input:border-white/20" />
                  <button className="absolute right-2 top-2 bottom-2 bg-primary text-white px-5 rounded-2xl hover:bg-primary-hover transition-all shadow-2xl active:scale-95">
                    <MdChevronRight className="text-2xl" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-16 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 text-[10px] font-black uppercase tracking-[0.5em] text-white/20">
            <p>&copy; 2024 TEVAGUARD. {t('landing.footer_copyright')}</p>
            <div className="flex gap-12">
              <a href="#!" className="hover:text-white transition-colors no-underline">{t('landing.privacy')}</a>
              <a href="#!" className="hover:text-white transition-colors no-underline">{t('landing.terms')}</a>
              <a href="#!" className="hover:text-white transition-colors no-underline">{t('landing.contact')}</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage; 