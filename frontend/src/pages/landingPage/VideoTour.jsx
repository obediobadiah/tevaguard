import React, { useState } from 'react';
import { MdClose, MdPlayArrow } from 'react-icons/md';

const VideoTour = () => {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => {
    setIsOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setIsOpen(false);
    document.body.style.overflow = 'auto';
  };

  return (
    <section id="video-tour" className="relative py-28 px-[5%] overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{backgroundImage: "url('/images/landing/conservation.jpg')"}}></div>
        <div className="absolute inset-0 bg-primary/20"></div>
      </div>
      
      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl font-bold mb-6 text-primary">See TevaGuard in Action</h2>
            <p className="text-lg text-text-light mb-8">
              Watch how TevaGuard helps researchers, conservationists and communities 
              monitor and protect ecosystems around the world. Our platform combines 
              satellite data, AI analysis, and community reports to provide a comprehensive 
              view of environmental health and threats.
            </p>
            <button 
              onClick={openModal}
              className="flex items-center bg-primary text-white py-3 px-6 rounded-full hover:bg-primary-dark transition-colors duration-300"
            >
              <MdPlayArrow className="mr-2 text-xl" /> Watch Video Tour
            </button>
          </div>
          
          <div className="relative">
            <div className="aspect-video bg-black/10 rounded-xl overflow-hidden shadow-xl">
              <div 
                className="w-full h-full bg-cover bg-center relative"
                style={{backgroundImage: "url('/images/landing/water-conservation.jpg')"}}
              >
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <button 
                    onClick={openModal}
                    className="w-20 h-20 rounded-full bg-white/30 backdrop-blur-md flex items-center justify-center hover:bg-white/50 transition-all duration-300 group"
                  >
                    <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <MdPlayArrow className="text-white text-4xl ml-1" />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Video Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-5xl">
            <button 
              onClick={closeModal}
              className="absolute -top-12 right-0 text-white hover:text-primary-light transition-colors duration-300 text-3xl"
            >
              <MdClose />
            </button>
            <div className="bg-black rounded-xl overflow-hidden shadow-2xl">
              <div className="aspect-video">
                <iframe 
                  width="100%" 
                  height="100%" 
                  src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1" 
                  title="TevaGuard Video Tour" 
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default VideoTour; 