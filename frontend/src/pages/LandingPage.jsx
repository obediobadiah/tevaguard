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
  MdMenuBook, 
  MdPublic, 
  MdKeyboardArrowDown,
  MdPlayArrow,
  MdChevronRight,
  MdDone,
  MdWaterDrop,
  MdForest,
  MdScience,
  MdMonitorHeart,
  MdOutlineVolunteerActivism,
  MdOutlineArticle
} from 'react-icons/md';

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
    <div className="min-h-screen bg-white overflow-hidden">
      <ScrollAnimation />
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 to-secondary/5"></div>
      </div>
      
      {/* Animated Header */}
      <header className="flex justify-between items-center py-5 px-[5%] bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-50 transition-all duration-300">
        <div className="flex items-center">
          <img src="/images/tevaguard-logo.svg" alt="TevaGuard Logo" className="h-10 mr-2" />
          <h1 className="text-xl font-black text-secondary uppercase leading-tight">TEVAGUARD</h1>
        </div>
        <nav>
          <ul className="flex items-center">
            <li className="ml-8"><a href="#features" className="text-text font-medium hover:text-primary no-underline transition-colors duration-300">Features</a></li>
            <li className="ml-8"><a href="#about" className="text-text font-medium hover:text-primary no-underline transition-colors duration-300">About</a></li>
            <li className="ml-8"><a href="#data" className="text-text font-medium hover:text-primary no-underline transition-colors duration-300">Data Sources</a></li>
            <li className="ml-8">
              <button 
                onClick={handleGetStarted} 
                className="bg-primary text-white border-none py-2 px-4 rounded-full font-medium hover:bg-primary-dark transition-all duration-300 shadow-md hover:shadow-lg"
              >
                Login
              </button>
            </li>
          </ul>
        </nav>
      </header>

      {/* Hero Section with Video Background */}
      <section className="relative min-h-[calc(100vh-80px)] flex items-center overflow-hidden">
        <HeroVideo />
        
        {/* Content */}
        <div className="container mx-auto px-[5%] relative z-10 flex flex-col md:flex-row items-center">
          <div className={`flex-1 max-w-xl md:mb-0 mb-10 md:text-left text-center transform transition-all duration-1000 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white leading-tight drop-shadow-lg">
              Protect Our Planet's <span className="text-primary-light">Future</span>
            </h1>
            <p className="text-xl mb-8 text-white leading-relaxed drop-shadow-md">
              TevaGuard empowers you to monitor, protect and preserve ecosystems 
              through cutting-edge technology and open environmental data. Join our 
              global mission to safeguard nature's treasures.
            </p>
            <div className="flex gap-6 md:justify-start justify-center">
              <button 
                onClick={handleGetStarted} 
                className="group bg-white text-primary border-none py-4 px-8 rounded-full font-medium hover:bg-primary hover:text-white transition-all duration-300 text-base shadow-lg hover:shadow-xl flex items-center"
              >
                Get Started
                <MdChevronRight className="ml-2 transform group-hover:translate-x-1 transition-transform duration-300" />
              </button>
              <a 
                href="#video-tour" 
                className="bg-transparent text-white border-2 border-white py-4 px-8 rounded-full font-medium hover:bg-white/10 transition-all duration-300 text-base no-underline flex items-center"
              >
                <MdPlayArrow className="mr-2" />
                Watch Video
              </a>
            </div>
          </div>
          
          <div className={`flex-1 md:pl-10 transform transition-all duration-1000 delay-300 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl transform rotate-3"></div>
              <div className="bg-white/90 backdrop-blur-sm shadow-2xl rounded-2xl p-8 relative z-10">
                <div className="text-center mb-8">
                  <div className="inline-block p-4 bg-primary/10 rounded-full mb-4">
                    <MdOutlineEco className="text-5xl text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-primary">Real-Time Ecosystem Protection</h2>
                </div>
                
                <div className="space-y-4">
                  {['Advanced satellite monitoring', 'Community-driven alerts', 'Biodiversity preservation', 'Climate change tracking'].map((item, index) => (
                    <div key={index} className="flex items-center py-2 border-b border-gray-100">
                      <div className="bg-primary/10 p-1 rounded-full mr-3">
                        <MdDone className="text-primary" />
                      </div>
                      <span className="text-text-light">{item}</span>
                    </div>
                  ))}
                </div>
                
                <button 
                  onClick={handleGetStarted}
                  className="w-full mt-8 bg-gradient-to-r from-primary to-secondary hover:from-primary-dark hover:to-secondary-dark text-white py-3 rounded-lg font-medium transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  Join Now
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
          <a href="#features" className="text-white/80 hover:text-white no-underline transition-colors duration-300">
            <div className="flex flex-col items-center">
              <span className="text-sm mb-2">Discover More</span>
              <MdKeyboardArrowDown className="text-2xl" />
            </div>
          </a>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-[5%] bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-on-scroll" id="features-heading">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-primary">Powerful Ecosystem Features</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Advanced tools designed to monitor, analyze, and protect our planet's most precious ecosystems
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group bg-white p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 relative overflow-hidden animate-on-scroll"
                id={`feature-${index}`}
                style={{transitionDelay: `${feature.delay}ms`}}
              >
                <div className={`absolute -right-10 -top-10 h-40 w-40 bg-${feature.color}/5 rounded-full group-hover:bg-${feature.color}/10 transition-all duration-500`}></div>
                <div className={`text-5xl mb-5 text-${feature.color} inline-block p-4 bg-${feature.color}/10 rounded-xl`}>
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-semibold mb-4 text-primary">{feature.title}</h3>
                <p className="text-text-light mb-5">{feature.description}</p>
                <a href="#" className={`text-${feature.color} font-medium inline-flex items-center group-hover:underline no-underline`}>
                  Learn More <MdChevronRight className="ml-1 group-hover:ml-2 transition-all duration-300" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <StatsSection />
      
      {/* Video Tour */}
      <VideoTour />
      
      {/* About Section */}
      <section id="about" className="relative py-32 px-[5%] bg-primary text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-pattern-dots"></div>
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="animate-on-scroll" id="about-content">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">About TEVAGUARD</h2>
              <p className="text-xl mb-6 text-white/90 leading-relaxed">
                TevaGuard was created with a simple mission: to make environmental protection
                accessible to everyone through open data and technology. The name comes from "Teva" (טבע),
                which means "Nature" in Hebrew, combined with "Guard," signifying protection.
              </p>
              <p className="text-xl mb-8 text-white/90 leading-relaxed">
                Our platform is built entirely with open-source technologies and free data sources,
                ensuring that anyone can use, contribute to, or build upon our work.
              </p>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl">
                  <div className="text-3xl mb-3 text-primary-light">
                    <MdOutlineVolunteerActivism />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Open Source</h3>
                  <p className="text-white/80">Free to use, modify, and contribute to our codebase</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl">
                  <div className="text-3xl mb-3 text-primary-light">
                    <MdMonitorHeart />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Community Driven</h3>
                  <p className="text-white/80">Built by and for environmental advocates worldwide</p>
                </div>
              </div>
            </div>
            
            <div className="animate-on-scroll" id="about-image">
              <div className="relative">
                <div className="absolute -inset-4 bg-white/20 rounded-3xl transform rotate-3"></div>
                <div className="relative overflow-hidden rounded-2xl aspect-[4/3] shadow-2xl">
                  <img 
                    src="https://images.unsplash.com/photo-1586394202777-8d3d7e5ca0ce?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80" 
                    alt="Forest ecosystem" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Data Sources Section */}
      <section id="data" className="relative py-24 px-[5%] bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-on-scroll" id="data-heading">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-primary">Our Data Sources</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We integrate with the world's leading environmental data providers to deliver accurate, real-time insights
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 animate-on-scroll" id="data-sources">
            {dataSources.map((source, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                <div className="text-4xl mb-4 text-primary">
                  {source.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2 text-primary">{source.title}</h3>
                <p className="text-text-light text-sm">{source.description}</p>
              </div>
            ))}
          </div>
          
          <div className="mt-16 text-center animate-on-scroll" id="data-cta">
            <a 
              href="#" 
              className="inline-flex items-center text-primary hover:text-primary-dark font-medium text-lg no-underline"
            >
              Learn more about our data integration
              <MdChevronRight className="ml-1" />
            </a>
          </div>
        </div>
      </section>
      
      {/* Partners */}
      <Partners />
      
      {/* Testimonials */}
      <Testimonials />
      
      {/* Footer */}
      <footer className="bg-secondary text-white py-16 px-[5%]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-16">
            <div>
              <div className="flex items-center mb-6">
                <img src="/images/tevaguard-logo-dark.svg" alt="TevaGuard Logo" className="h-10 mr-3" />
                <h3 className="text-2xl font-black uppercase leading-tight">TEVAGUARD</h3>
              </div>
              <p className="text-white/80 mb-6">
                Defending Nature Through Open Data and Community Engagement
              </p>
              <div className="flex space-x-4">
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                  <span className="sr-only">Twitter</span>
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723 10.1 10.1 0 01-3.127 1.184 4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                  <span className="sr-only">LinkedIn</span>
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                  <span className="sr-only">GitHub</span>
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Platform</h4>
              <ul className="space-y-2">
                <li><a href="#features" className="text-white/70 hover:text-white transition-colors no-underline">Features</a></li>
                <li><a href="#about" className="text-white/70 hover:text-white transition-colors no-underline">About</a></li>
                <li><a href="#data" className="text-white/70 hover:text-white transition-colors no-underline">Data Sources</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors no-underline">Pricing</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Resources</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-white/70 hover:text-white transition-colors no-underline">Documentation</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors no-underline">API</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors no-underline">GitHub</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors no-underline">Community</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Legal</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-white/70 hover:text-white transition-colors no-underline">Privacy Policy</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors no-underline">Terms of Service</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors no-underline">License</a></li>
                <li><a href="#" className="text-white/70 hover:text-white transition-colors no-underline">GDPR</a></li>
              </ul>
            </div>
          </div>
          
          <div className="text-center border-t border-white/20 pt-8 text-sm text-white/60">
            <p className="mb-2">&copy; 2023 TEVAGUARD. All rights reserved.</p>
            <p>Defending Nature Through Open Data</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage; 