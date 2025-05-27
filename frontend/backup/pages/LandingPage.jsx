import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { 
  MdOutlineEco, 
  MdMap, 
  MdWarning, 
  MdOutlineReportProblem, 
  MdMenuBook, 
  MdPublic 
} from 'react-icons/md';

const LandingPage = () => {
  const { login } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <header className="flex justify-between items-center py-5 px-[5%] bg-white shadow-sm sticky top-0 z-10">
        <div className="flex items-center">
          <MdOutlineEco className="text-2xl text-primary mr-2" />
          <h1 className="text-xl font-semibold text-primary">TevaGuard</h1>
        </div>
        <nav>
          <ul className="flex">
            <li className="ml-8"><a href="#features" className="text-text font-medium hover:text-primary no-underline">Features</a></li>
            <li className="ml-8"><a href="#about" className="text-text font-medium hover:text-primary no-underline">About</a></li>
            <li className="ml-8"><a href="#data" className="text-text font-medium hover:text-primary no-underline">Data Sources</a></li>
            <li className="ml-8">
              <button 
                onClick={login} 
                className="bg-primary text-white border-none py-2 px-4 rounded font-medium hover:bg-primary-dark transition-colors"
              >
                Login
              </button>
            </li>
          </ul>
        </nav>
      </header>

      <section className="flex px-[5%] py-20 items-center min-h-[calc(100vh-80px)] md:flex-row flex-col">
        <div className="flex-1 max-w-xl md:mb-0 mb-10 md:text-left text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-primary leading-tight">
            Defending Nature Through Open Data
          </h1>
          <p className="text-lg mb-8 text-text-light leading-relaxed">
            TevaGuard is an open-source ecosystem monitoring and protection platform.
            Visualize, track, and protect ecosystems through open environmental data,
            real-time alerts, and community reporting.
          </p>
          <div className="flex gap-4 md:justify-start justify-center">
            <button 
              onClick={login} 
              className="bg-primary text-white border-none py-3 px-6 rounded font-medium hover:bg-primary-dark transition-colors text-base"
            >
              Get Started
            </button>
            <a 
              href="#features" 
              className="bg-transparent text-primary border border-primary py-3 px-6 rounded font-medium hover:bg-primary/10 transition-colors text-base no-underline"
            >
              Learn More
            </a>
          </div>
        </div>
        <div className="flex-1 flex justify-center items-center">
          <div className="w-80 h-80 bg-[#f0f7f5] rounded-full flex justify-center items-center">
            <MdPublic className="text-[120px] text-primary/70" />
          </div>
        </div>
      </section>

      <section id="features" className="py-20 px-[5%] bg-background text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-12 text-primary">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          <div className="bg-white p-8 rounded-lg shadow-md hover:transform hover:-translate-y-2 transition-transform duration-300">
            <div className="text-5xl mb-5 text-primary inline-block">
              <MdMap />
            </div>
            <h3 className="text-xl font-semibold mb-4 text-primary">Interactive Ecosystem Maps</h3>
            <p className="text-text-light">Visualize forests, water bodies, and protected zones with detailed interactive maps.</p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md hover:transform hover:-translate-y-2 transition-transform duration-300">
            <div className="text-5xl mb-5 text-error inline-block">
              <MdWarning />
            </div>
            <h3 className="text-xl font-semibold mb-4 text-primary">Real-time Alerts</h3>
            <p className="text-text-light">Get notified about environmental threats like fires, deforestation, and droughts as they happen.</p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md hover:transform hover:-translate-y-2 transition-transform duration-300">
            <div className="text-5xl mb-5 text-success inline-block">
              <MdOutlineReportProblem />
            </div>
            <h3 className="text-xl font-semibold mb-4 text-primary">Community Reporting</h3>
            <p className="text-text-light">Report environmental threats you observe and contribute to ecosystem protection.</p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md hover:transform hover:-translate-y-2 transition-transform duration-300">
            <div className="text-5xl mb-5 text-warning inline-block">
              <MdMenuBook />
            </div>
            <h3 className="text-xl font-semibold mb-4 text-primary">Educational Content</h3>
            <p className="text-text-light">Access insights on biodiversity, ecosystem health, and conservation efforts.</p>
          </div>
        </div>
      </section>

      <section id="about" className="py-20 px-[5%] text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-8 text-primary">About TevaGuard</h2>
        <div className="max-w-3xl mx-auto">
          <div>
            <p className="mb-5 text-lg leading-relaxed text-text-light">
              TevaGuard was created with a simple mission: to make environmental protection
              accessible to everyone through open data and technology. The name comes from "Teva" (טבע),
              which means "Nature" in Hebrew, combined with "Guard," signifying protection.
            </p>
            <p className="text-lg leading-relaxed text-text-light">
              Our platform is built entirely with open-source technologies and free data sources,
              ensuring that anyone can use, contribute to, or build upon our work.
            </p>
          </div>
        </div>
      </section>

      <section id="data" className="py-20 px-[5%] bg-background text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-12 text-primary">Our Data Sources</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 max-w-6xl mx-auto">
          <div className="bg-white p-5 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2 text-primary">NASA Earth Observations</h3>
            <p className="text-text-light text-sm">Satellite imagery and climate data</p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2 text-primary">Global Forest Watch</h3>
            <p className="text-text-light text-sm">Deforestation and forest fire monitoring</p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2 text-primary">OpenStreetMap</h3>
            <p className="text-text-light text-sm">Geographic data and mapping</p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2 text-primary">GBIF</h3>
            <p className="text-text-light text-sm">Global Biodiversity Information</p>
          </div>
          <div className="bg-white p-5 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2 text-primary">UNEP Environmental Data</h3>
            <p className="text-text-light text-sm">United Nations environmental statistics</p>
          </div>
        </div>
      </section>

      <footer className="bg-gray-800 text-white py-12 px-[5%]">
        <div className="flex flex-wrap justify-between mb-10 md:flex-row flex-col">
          <div className="mb-6 md:mb-0">
            <div className="flex items-center mb-5">
              <MdOutlineEco className="text-2xl mr-2" />
              <h3 className="text-xl font-semibold">TevaGuard</h3>
            </div>
          </div>
          <div className="flex flex-wrap gap-10 md:mt-0 mt-5">
            <div>
              <h4 className="text-sm uppercase mb-4 text-gray-400">Platform</h4>
              <ul className="list-none">
                <li className="mb-2"><a href="#features" className="text-white no-underline hover:text-primary-light">Features</a></li>
                <li className="mb-2"><a href="#about" className="text-white no-underline hover:text-primary-light">About</a></li>
                <li className="mb-2"><a href="#data" className="text-white no-underline hover:text-primary-light">Data Sources</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm uppercase mb-4 text-gray-400">Resources</h4>
              <ul className="list-none">
                <li className="mb-2"><a href="#" className="text-white no-underline hover:text-primary-light">Documentation</a></li>
                <li className="mb-2"><a href="#" className="text-white no-underline hover:text-primary-light">API</a></li>
                <li className="mb-2"><a href="#" className="text-white no-underline hover:text-primary-light">GitHub</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm uppercase mb-4 text-gray-400">Legal</h4>
              <ul className="list-none">
                <li className="mb-2"><a href="#" className="text-white no-underline hover:text-primary-light">Privacy Policy</a></li>
                <li className="mb-2"><a href="#" className="text-white no-underline hover:text-primary-light">Terms of Service</a></li>
                <li className="mb-2"><a href="#" className="text-white no-underline hover:text-primary-light">License</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="text-center border-t border-gray-700 pt-5 text-sm text-gray-400">
          <p className="mb-1">&copy; 2023 TevaGuard. All rights reserved.</p>
          <p>Defending Nature Through Open Data</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage; 