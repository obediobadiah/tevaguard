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
  MdTranslate,
  MdStorage,
  MdVerified,
  MdClose,
  MdSlowMotionVideo,
  MdSecurity,
  MdSpeed,
} from 'react-icons/md';
import { FaFacebook } from 'react-icons/fa';
import { FaLinkedin } from 'react-icons/fa';
import { FaSquareXTwitter } from 'react-icons/fa6';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const LandingPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const [animatedSections, setAnimatedSections] = useState({});
  const [isOpen, setIsOpen] = useState(false);


  const openModal = () => {
    setIsOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setIsOpen(false);
    document.body.style.overflow = 'auto';
  };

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
            TEVAGUARD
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
            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all text-primary"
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
          <div className="grid gap-20 items-center">
            <div className={`transform transition-all duration-1000 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-white text-[10px] uppercase tracking-[0.3em] font-black mb-10 animate-float shadow-2xl">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
                </span>
                {t('landing.hero_badge')}
              </div>
              <h1 className="text-6xl md:text-[5rem] font-black mb-6 text-white leading-[0.9] font-display drop-shadow-2xl tracking-[-0.05em]">
                {t('landing.hero_title_line1')} <br /> <span className="text-primary">{t('landing.hero_title_line2')}</span>
              </h1>
              <p className="text-lg md:text-xl mb-10 text-white/80 max-w-xl leading-relaxed drop-shadow-md font-medium">
                {t('landing.hero_subtitle')}
              </p>
              <div className="flex flex-wrap gap-6">
                <button
                  onClick={handleGetStarted}
                  className="px-10 py-5 rounded-full border border-white/20 text-white hover:bg-primary hover:text-white transition-all backdrop-blur-md font-black text-[10px] uppercase tracking-[0.3em] flex items-center gap-3 active:scale-95"
                >
                  {t('common.get_started')}
                  <MdChevronRight className="text-2xl group-hover:translate-x-1 transition-transform" />
                </button>
                <a
                  href="#video-tour"
                  className="px-10 py-5 rounded-full border border-white/20 text-white hover:bg-white hover:text-slate-900 transition-all backdrop-blur-md font-black text-[10px] uppercase tracking-[0.3em] flex items-center gap-3 active:scale-95"
                >
                  <MdPlayArrow className="text-2xl" />
                  {t('landing.watch_demo')}
                </a>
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
            {/* <div className="flex items-center justify-center gap-3 mb-6 opacity-60">
              <div className="w-1.5 h-4 bg-primary rounded-full"></div>
              <span className="text-[10px] font-black uppercase tracking-0.5em text-foreground italic">{t('landing.features_badge')}</span>
            </div> */}
            <h2 className="text-5xl md:text-8xl font-black mb-6 text-foreground font-display tracking-tight leading-none">{t('landing.features_title_line1')} <span className="text-primary">{t('landing.features_title_line2')}</span></h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed italic opacity-70">
              {t('landing.features_subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group relative h-full p-8 lg:p-10 bg-gradient-to-br from-white to-slate-50 hover:from-primary/5 hover:to-white rounded-[2rem] lg:rounded-[2.5rem] border border-primary/20 hover:border-primary/30 shadow-lg hover:shadow-xl hover:shadow-primary/10 transition-all duration-500 cursor-pointer overflow-hidden"
                style={{ transitionDelay: `${feature.delay}ms` }}
              >
                {/* <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div> */}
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

      {/* <VideoTour /> */}

      {/* About Section */}
      <section id="about" className="relative py-32 lg:py-40 px-6 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
        {/* Enhanced Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#528540_2px,transparent_2px)] [background-size:50px_50px]"></div>
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Header */}
          <div className="text-center mb-20 lg:mb-32">
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-primary/10 border border-primary/20 rounded-full mb-8 backdrop-blur-sm">
              <MdOutlineVolunteerActivism className="text-primary text-xl" />
              <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">{t('landing.about_badge')}</span>
            </div>

            <h2 className="text-4xl md:text-6xl lg:text-8xl font-black mb-6 text-white font-display tracking-tight leading-none">
              {t('landing.about_title_line1')} <span className="text-transparent bg-clip-text bg-primary">{t('landing.about_title_line2')}</span>
            </h2>

            <p className="text-lg md:text-xl text-white/60 max-w-3xl mx-auto font-medium leading-relaxed">
              {t('landing.about_desc')}
            </p>
          </div>

          {/* Main Content */}
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-32 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="space-y-6">
                {[
                  {
                    icon: <MdOutlineVolunteerActivism />,
                    title: t('landing.about_feature1_title'),
                    desc: t('landing.about_feature1_desc'),
                    stats: "10,000+",
                    statLabel: t('landing.about_feature1_stat', 'Community Members')
                  },
                  {
                    icon: <MdMonitorHeart />,
                    title: t('landing.about_feature2_title'),
                    desc: t('landing.about_feature2_desc'),
                    stats: "24/7",
                    statLabel: t('landing.about_feature2_stat', 'Real-time Monitoring')
                  }
                ].map((feature, index) => (
                  <div key={index} className="group relative p-8 bg-white/10 backdrop-blur-lg rounded-[2rem] border border-white/20 shadow-2xl hover:border-white/30 transition-all duration-500">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[2rem]"></div>

                    <div className="relative z-10 flex gap-6">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white text-2xl flex-shrink-0">
                        {feature.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                        <p className="text-sm text-white/60 leading-relaxed mb-4">{feature.desc}</p>
                        <div className="flex items-center gap-3">
                          <span className="text-3xl font-black bg-primary bg-clip-text text-transparent">{feature.stats}</span>
                          <span className="text-xs font-medium text-white/40 uppercase tracking-widest">{feature.statLabel}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>



            {/* Right Video Preview */}
            <div className="relative">
              <div className="absolute -inset-12 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-[4rem] blur-[100px]"></div>
              <div className="relative aspect-video rounded-[3rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.15)] border-[8px] border-white/50 backdrop-blur-sm group cursor-pointer" onClick={openModal}>
                <img
                  src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
                  alt="Environmental Monitoring"
                  className="w-full h-full object-cover group-hover:scale-105 transition-all duration-1000"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700">
                  <div className="absolute bottom-0 left-0 right-0 p-8">
                    <div className="flex items-center gap-3 text-white mb-2">
                      <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                      <span className="text-[10px] font-black uppercase tracking-widest">{t('landing.video_demo_label')}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-1">{t('landing.video_demo_title')}</h3>
                    <p className="text-sm text-white/80">{t('landing.video_demo_desc', 'Experience the full power of TevaGuard')}</p>
                  </div>
                </div>

                {/* Play Button */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    <div className="absolute -inset-12 bg-primary/40 rounded-full blur-[60px] animate-pulse"></div>
                    <div className="w-28 h-28 rounded-full bg-white flex items-center justify-center shadow-2xl relative z-10 transition-all duration-500 group-hover:scale-110 group-hover:bg-primary">
                      <MdPlayArrow className={`text-5xl transition-colors duration-500 group-hover:text-white ${isOpen ? 'text-primary' : 'text-primary'} ml-2`} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Visual */}
            {isOpen && (
              <div className="fixed inset-0 bg-slate-950/95 z-[2000] flex items-center justify-center p-6 backdrop-blur-2xl">
                <div className="relative w-full max-w-6xl animate-visible">
                  <button
                    onClick={closeModal}
                    className="absolute -top-20 right-0 text-white/60 hover:text-white transition-all duration-500 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em]"
                  >
                    {t('landing.video_close_button')} <MdClose className="text-2xl" />
                  </button>
                  <div className="bg-black rounded-[2.5rem] overflow-hidden shadow-[0_100px_150px_rgba(0,0,0,0.8)] border border-white/10 aspect-video">
                    <iframe
                      width="100%"
                      height="100%"
                      src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
                      title="TevaGuard Platform Tour"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                </div>
              </div>
            )}


          </div>
        </div>
      </section>

      {/* Data Section */}
      <section id="data" className="relative py-32 lg:py-40 px-6 bg-gradient-to-br from-slate-50 via-white to-slate-100 overflow-hidden">
        {/* Enhanced Background */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl"></div>
          <div className="absolute inset-0 bg-[radial-gradient(#528540_1px,transparent_1px)] [background-size:40px_40px] opacity-5"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Header */}
          <div className="text-center mb-20 lg:mb-32">
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-primary/10 border border-primary/20 rounded-full mb-8 backdrop-blur-sm">
              <MdStorage className="text-primary text-xl" />
              <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">{t('landing.data_badge')}</span>
            </div>

            <h2 className="text-4xl md:text-6xl lg:text-8xl font-black mb-6 text-foreground font-display tracking-tight leading-none">
              {t('landing.data_title_line1')} <span className="text-transparent bg-clip-text bg-primary">{t('landing.data_title_line2')}</span>
            </h2>

            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto font-medium leading-relaxed">
              {t('landing.data_subtitle')}
            </p>
          </div>

          {/* Data Sources Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 lg:gap-8">
            {[
              {
                title: t('landing.source1_title'),
                description: t('landing.source1_desc'),
                icon: <MdPublic />,
                color: 'primary',
                reliability: '99.9%',
                updateFreq: t('landing.source1_freq')
              },
              {
                title: t('landing.source2_title'),
                description: t('landing.source2_desc'),
                icon: <MdForest />,
                color: 'secondary',
                reliability: '98.5%',
                updateFreq: t('landing.source2_freq')
              },
              {
                title: t('landing.source3_title'),
                description: t('landing.source3_desc'),
                icon: <MdScience />,
                color: 'success',
                reliability: '95.2%',
                updateFreq: t('landing.source3_freq')
              },
              {
                title: t('landing.source4_title'),
                description: t('landing.source4_desc'),
                icon: <MdMonitorHeart />,
                color: 'warning',
                reliability: '97.8%',
                updateFreq: t('landing.source4_freq')
              },
              {
                title: t('landing.source5_title'),
                description: t('landing.source5_desc'),
                icon: <MdOutlineArticle />,
                color: 'info',
                reliability: '96.4%',
                updateFreq: t('landing.source5_freq')
              },
              {
                title: t('landing.source6_title'),
                description: t('landing.source6_desc'),
                icon: <MdMap />,
                color: 'primary',
                reliability: '94.7%',
                updateFreq: t('landing.source6_freq', 'Continuous')
              }
            ].map((source, index) => (
              <div key={index} className="group relative">
                <div className="relative h-full p-8 bg-white/60 backdrop-blur-lg rounded-[2rem] border border-white/30 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden">
                  {/* Glow Effect */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${source.color === 'primary' ? 'from-primary/10 to-transparent' : source.color === 'secondary' ? 'from-secondary/10 to-transparent' : source.color === 'success' ? 'from-success/10 to-transparent' : source.color === 'warning' ? 'from-warning/10 to-transparent' : 'from-info/10 to-transparent'} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[2rem]`}></div>

                  <div className="relative z-10 flex flex-col h-full items-center text-center">
                    {/* Icon */}
                    <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${source.color === 'primary' ? 'from-primary to-primary-dark' : source.color === 'secondary' ? 'from-secondary to-secondary-dark' : source.color === 'success' ? 'from-success to-success-dark' : source.color === 'warning' ? 'from-warning to-warning-dark' : 'from-info to-info-dark'} flex items-center justify-center text-white text-2xl mb-6 group-hover:scale-110 transition-transform duration-500`}>
                      {source.icon}
                    </div>

                    {/* Content */}
                    <h3 className="text-lg font-bold text-foreground mb-3 leading-tight">{source.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-grow">{source.description}</p>

                    {/* Stats */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-2 h-2 bg-success rounded-full"></div>
                        <span className="text-xs font-bold text-success">{source.reliability}</span>
                        <span className="text-xs text-muted-foreground">{t('landing.data_reliable', 'Reliable')}</span>
                      </div>
                      <div className="text-xs font-medium text-muted-foreground">
                        {t('landing.data_updates', 'Updates')}: <span className="text-foreground">{source.updateFreq}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Trust Indicator */}
          <div className="text-center mt-16">
            <div className="inline-flex items-center gap-4 px-8 py-4 bg-gradient-to-r from-primary/10 to-secondary/10 border border-white/20 rounded-full backdrop-blur-sm">
              <MdVerified className="text-primary text-xl" />
              <span className="text-sm font-medium text-foreground">{t('landing.data_trust', 'All data sources verified and certified')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* <Partners /> */}
      {/* <Testimonials /> */}

      {/* Premium Footer */}
      <footer className="bg-white text-foreground py-20 px-[8%] relative overflow-hidden border-t border-gray-100">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-[radial-gradient(#528540_1px,transparent_1px)] [background-size:40px_40px]"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Main Content */}
          <div className="grid lg:grid-cols-4 gap-16 mb-16">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-4 mb-8 group">
                <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-dark rounded-2xl flex items-center justify-center transition-all shadow-lg relative overflow-hidden">
                  <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <img src="/images/tevaguard-logo-dark.svg" alt="TevaGuard" className="w-10 h-10 object-contain relative z-10 filter brightness-0 invert" />
                </div>
                <h3 className="text-3xl font-black uppercase tracking-[-0.05em] font-display">TEVA<span className="text-primary">GUARD</span></h3>
              </div>
              <p className="text-lg text-gray-600 leading-relaxed mb-8 font-medium">
                {t('landing.footer_tagline_prefix')} <span className="text-foreground font-bold">{t('landing.footer_tagline_highlight')}</span>.
              </p>
              <div className="flex gap-3">
                {[{ brand: 'Twitter', icon: <FaSquareXTwitter />, link: "https://x.com/tevaguard?s=21" }, { brand: 'LinkedIn', icon: <FaLinkedin />, link: "https://www.linkedin.com/company/tevaguard/" }, { brand: 'Facebook', icon: <FaFacebook />, link: "https://web.facebook.com/profile.php?id=61573353960815" }].map(s => (
                  <a target="_blank" key={s} href={s.link} className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center hover:bg-primary hover:border-primary hover:text-white transition-all text-lg shadow-md group">
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-bold text-foreground mb-6 uppercase tracking-wider">{t('landing.footer_quick_links', 'Quick Links')}</h4>
              <ul className="space-y-3">
                {[
                  { name: t('landing.footer_link_about', 'About Us'), href: '#about' },
                  { name: t('landing.footer_link_features', 'Features'), href: '#video-tour' },
                  { name: t('landing.footer_link_data', 'Data Sources'), href: '#data' },
                  { name: t('landing.footer_link_stats', 'Statistics'), href: '#stats' }
                ].map(link => (
                  <li key={link.name}>
                    <a href={link.href} className="text-gray-600 hover:text-primary transition-colors duration-300 font-medium flex items-center gap-2 group">
                      <span className="w-1.5 h-1.5 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></span>
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="text-lg font-bold text-foreground mb-6 uppercase tracking-wider">{t('landing.footer_resources', 'Resources')}</h4>
              <ul className="space-y-3">
                {[
                  { name: t('landing.footer_link_docs', 'Documentation'), href: '#!' },
                  { name: t('landing.footer_link_api', 'API Access'), href: '#!' },
                  { name: t('landing.footer_link_tutorial', 'Tutorials'), href: '#!' },
                  { name: t('landing.footer_link_blog', 'Blog'), href: '#!' }
                ].map(link => (
                  <li key={link.name}>
                    <a href={link.href} className="text-gray-600 hover:text-primary transition-colors duration-300 font-medium flex items-center gap-2 group">
                      <span className="w-1.5 h-1.5 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></span>
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h4 className="text-lg font-bold text-foreground mb-6 uppercase tracking-wider">{t('landing.footer_newsletter', 'Stay Updated')}</h4>
              <p className="text-gray-600 mb-6 leading-relaxed">{t('landing.footer_newsletter_desc', 'Get the latest environmental updates and platform news delivered to your inbox.')}</p>
              <div className="space-y-3">
                <input
                  type="email"
                  placeholder={t('landing.footer_email_placeholder', 'Enter your email')}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none bg-gray-50 focus:bg-white"
                />
                <button className="w-full bg-gradient-to-r from-primary to-primary-dark text-white py-3 px-6 rounded-xl font-bold uppercase tracking-wider text-sm hover:shadow-lg hover:shadow-primary/25 transition-all duration-300">
                  {t('landing.footer_subscribe', 'Subscribe')}
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-gray-200 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-gray-500 text-sm">
                © {new Date().getFullYear()} TevaGuard. {t('landing.footer_rights', 'All rights reserved.')}
              </p>
              <div className="flex gap-6">
                {[
                  { name: t('landing.footer_privacy', 'Privacy Policy'), href: '#!' },
                  { name: t('landing.footer_terms', 'Terms of Service'), href: '#!' },
                  { name: t('landing.footer_cookies', 'Cookie Policy'), href: '#!' }
                ].map(link => (
                  <a key={link.name} href={link.href} className="text-gray-500 hover:text-primary text-sm transition-colors duration-300">
                    {link.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage; 