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
  MdMenuBook
} from 'react-icons/md';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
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
    navigate('/dashboard');
  };

  // Feature cards data
  const features = [
    {
      icon: <MdMap className="text-secondary" />,
      title: "Interactive Ecosystem Maps",
      description: "Visualize forests, water bodies, and protected zones with detailed interactive maps and real-time data overlays.",
      color: "secondary",
      delay: 0
    },
    {
      icon: <MdWarning className="text-error" />,
      title: "Real-time Alerts",
      description: "Get notified about environmental threats like fires, deforestation, and droughts as they happen with smart alerts.",
      color: "error",
      delay: 100
    },
    {
      icon: <MdOutlineReportProblem className="text-primary-dark" />,
      title: "Community Reporting",
      description: "Report environmental threats you observe and contribute to ecosystem protection through our global network.",
      color: "primary-dark",
      delay: 200
    },
    {
      icon: <MdMenuBook className="text-success" />,
      title: "Educational Content",
      description: "Access insights on biodiversity, ecosystem health, and conservation efforts with our curated resources.",
      color: "success",
      delay: 300
    }
  ];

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
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse-soft"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[120px] animate-pulse-soft" style={{ animationDelay: '1.5s' }}></div>
      </div>

      {/* Animated Header */}
      <header className="flex justify-between items-center py-5 px-[5%] glass sticky top-0 z-50 transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg">
            <MdOutlineEco className="text-2xl text-white" />
          </div>
          <h1 className="text-2xl font-black text-foreground tracking-tighter uppercase leading-tight font-display">
            TEVA<span className="text-primary">GUARD</span>
          </h1>
        </div>
        <nav className="hidden md:block">
          <ul className="flex items-center gap-8 list-none">
            <li><a href="#features" className="text-muted-foreground font-medium hover:text-primary transition-colors duration-300 no-underline">Features</a></li>
            <li><a href="#about" className="text-muted-foreground font-medium hover:text-primary transition-colors duration-300 no-underline">About</a></li>
            <li><a href="#data" className="text-muted-foreground font-medium hover:text-primary transition-colors duration-300 no-underline">Data</a></li>
            <li>
              <button
                onClick={handleGetStarted}
                className="btn-premium py-2 px-6 text-sm"
              >
                Launch App
              </button>
            </li>
          </ul>
        </nav>
        <button className="md:hidden text-2xl text-foreground">
          <MdOutlineEco />
        </button>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden py-20">
        <HeroVideo />

        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className={`transform transition-all duration-1000 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-6 animate-float">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Open Environmental Intelligence
              </div>
              <h1 className="text-6xl md:text-8xl font-black mb-6 text-white leading-[0.9] font-display drop-shadow-2xl">
                Protect <br /> Our <span className="text-primary-light">Nature</span>
              </h1>
              <p className="text-xl mb-10 text-white/90 max-w-lg leading-relaxed drop-shadow-md">
                TevaGuard empowers you with real-time environmental data to monitor,
                protect, and preserve Earth's most precious ecosystems.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={handleGetStarted}
                  className="btn-premium group"
                >
                  Start Monitoring
                  <MdChevronRight className="text-xl group-hover:translate-x-1 transition-transform" />
                </button>
                <a
                  href="#video-tour"
                  className="btn-outline border-white text-white hover:bg-white hover:text-primary"
                >
                  <MdPlayArrow className="text-xl" />
                  Live Demo
                </a>
              </div>
            </div>

            <div className={`transform transition-all duration-1000 delay-300 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <div className="glass-card p-2 p-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                  <MdOutlineEco className="text-9xl text-primary" />
                </div>

                <h2 className="text-3xl font-bold text-white mb-8 font-display">Active Protection</h2>

                <div className="space-y-6">
                  {[
                    { label: 'Satellite Monitoring', delay: '0s' },
                    { label: 'AI Threat Detection', delay: '0.1s' },
                    { label: 'Community Network', delay: '0.2s' },
                    { label: 'Open Data Access', delay: '0.3s' }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-4 animate-on-scroll" style={{ animationDelay: item.delay }}>
                      <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
                        <MdDone className="text-xl" />
                      </div>
                      <span className="text-lg text-white/80 font-medium">{item.label}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-12 p-6 rounded-2xl bg-white/5 border border-white/10">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-white/60">Global Health Score</span>
                    <span className="text-primary font-bold">84%</span>
                  </div>
                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[84%] rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6 relative bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 animate-on-scroll">
            <h2 className="text-4xl md:text-6xl font-black mb-4 text-foreground font-display">Powerful Platform Features</h2>
            <div className="h-1.5 w-24 bg-primary mx-auto rounded-full mb-6"></div>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Advanced tools designed to monitor, analyze, and protect our planet's most precious ecosystems
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="glass-card group p-8 bg-muted/30 border-transparent hover:border-primary/30"
                style={{ transitionDelay: `${feature.delay}ms` }}
              >
                <div className="w-16 h-16 rounded-2xl bg-white shadow-xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground font-display">{feature.title}</h3>
                <p className="text-muted-foreground mb-6 leading-relaxed">{feature.description}</p>
                <Link to="/features" className="font-bold text-primary flex items-center gap-2 group-hover:gap-3 transition-all no-underline">
                  Explore Feature <MdChevronRight />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <StatsSection />

      <VideoTour />

      {/* About Section */}
      <section id="about" className="relative py-32 px-6 bg-primary-dark overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/leaf.png')]"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="animate-on-scroll">
              <h2 className="text-5xl md:text-7xl font-black mb-8 text-white font-display">About <br />TEVA<span className="text-primary-light">GUARD</span></h2>
              <div className="h-1.5 w-24 bg-primary-light rounded-full mb-8"></div>
              <p className="text-xl mb-8 text-white/80 leading-relaxed font-light">
                TevaGuard was created with a simple mission: to make environmental protection
                accessible to everyone through open data and technology.
              </p>

              <div className="grid sm:grid-cols-2 gap-6 mt-12">
                {[
                  { icon: <MdOutlineVolunteerActivism />, title: 'Open Source', desc: 'Free to use & modify' },
                  { icon: <MdMonitorHeart />, title: 'Community', desc: 'Driven by advocates' }
                ].map((stat, i) => (
                  <div key={i} className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm">
                    <div className="text-3xl text-primary-light mb-4">{stat.icon}</div>
                    <h3 className="text-xl font-bold text-white mb-2">{stat.title}</h3>
                    <p className="text-white/60">{stat.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative animate-on-scroll">
              <div className="absolute -inset-10 bg-primary/20 rounded-full blur-3xl"></div>
              <div className="relative rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white/10">
                <img
                  src="https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
                  alt="Nature"
                  className="w-full h-full object-cover grayscale-[20%] hover:grayscale-0 transition-all duration-700"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Data Section */}
      <section id="data" className="py-32 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-black mb-6 font-display">Trusted Data Sources</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We integrate with global leaders to provide high-fidelity environmental insights.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {dataSources.map((source, index) => (
              <div key={index} className="glass-card group p-8 text-center bg-white hover:bg-primary hover:text-white">
                <div className="text-5xl mb-6 text-primary group-hover:text-white transition-colors">
                  {source.icon}
                </div>
                <h3 className="text-lg font-bold mb-2 font-display">{source.title}</h3>
                <p className="text-sm opacity-60">{source.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Partners />
      <Testimonials />

      {/* Premium Footer */}
      <footer className="bg-foreground text-white py-24 px-6 relative overflow-hidden">
        <div className="absolute bottom-0 right-0 w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px]"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-4 gap-16 mb-20">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center">
                  <MdOutlineEco className="text-3xl text-white" />
                </div>
                <h3 className="text-4xl font-black uppercase tracking-tighter font-display">TEVAGUARD</h3>
              </div>
              <p className="text-2xl text-white/60 max-w-md leading-relaxed mb-10">
                Defending Nature Through Open Data and Community Engagement.
              </p>
              <div className="flex gap-4">
                {['Twitter', 'LinkedIn', 'GitHub'].map(s => (
                  <a key={s} href="#!" className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-primary transition-all text-xl">
                    <span className="sr-only">{s}</span>
                    <MdPublic />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xl font-bold mb-8 font-display">Quick Menu</h4>
              <ul className="space-y-4 list-none p-0">
                {['Features', 'About', 'Data Sources', 'Pricing'].map(l => (
                  <li key={l}><Link to={`/${l.toLowerCase().replace(' ', '-')}`} className="text-white/40 hover:text-primary transition-colors no-underline text-lg">{l}</Link></li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xl font-bold mb-8 font-display">Join the Mission</h4>
              <p className="text-white/40 mb-8">Subscribe to get real-time planetary health updates.</p>
              <div className="flex gap-2">
                <input type="email" placeholder="Email" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 flex-1 text-white focus:outline-none focus:border-primary" />
                <button className="bg-primary text-white p-3 rounded-xl hover:bg-primary-hover transition-colors">
                  <MdChevronRight className="text-2xl" />
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-10 flex flex-col md:flex-row justify-between items-center gap-6 text-white/40 text-sm">
            <p>&copy; 2024 TEVAGUARD. Protecting the pulse of our planet.</p>
            <div className="flex gap-8">
              <a href="#!" className="hover:text-white transition-colors no-underline">Privacy</a>
              <a href="#!" className="hover:text-white transition-colors no-underline">Terms</a>
              <a href="#!" className="hover:text-white transition-colors no-underline">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage; 