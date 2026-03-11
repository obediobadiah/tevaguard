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
    <section id="video-tour" className="relative py-48 px-[8%] overflow-hidden bg-slate-50">
      {/* Background elements */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-primary/5 rounded-full blur-[140px] -mr-[10%] -mt-[10%] opacity-50"></div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-32 items-center">
          <div className="animate-on-scroll">
            <div className="flex items-center gap-3 mb-8 opacity-60">
              <div className="w-1.5 h-4 bg-primary rounded-full"></div>
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-foreground italic">Instructional Intel</span>
            </div>
            <h2 className="text-5xl md:text-[5.5rem] font-black mb-10 text-foreground font-display tracking-tight leading-[0.9] uppercase italic">Watch <br /> The <span className="text-primary">Nexus</span> in <br /> Action</h2>
            <p className="text-xl text-muted-foreground mb-12 font-medium leading-[1.8] italic opacity-70 max-w-lg">
              "Witness the integration of orbital reconnaissance and terrestrial sensor fusion. A comprehensive briefing on our biospheric defense protocols."
            </p>
            <button
              onClick={openModal}
              className="group flex items-center gap-4 bg-primary text-white py-5 px-10 rounded-2xl hover:bg-primary-dark transition-all duration-500 shadow-2xl shadow-primary/20 active:scale-95 text-[11px] font-black uppercase tracking-[0.3em]"
            >
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <MdPlayArrow className="text-xl" />
              </div>
              Launch Briefing
            </button>
          </div>

          <div className="relative animate-on-scroll">
            <div className="absolute -inset-10 bg-primary/10 rounded-[4rem] blur-[80px] opacity-40"></div>
            <div className="aspect-square lg:aspect-video rounded-[3.5rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.15)] border-[12px] border-white relative group cursor-pointer" onClick={openModal}>
              <img
                src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
                alt="Tactical Briefing Preview"
                className="w-full h-full object-cover grayscale-[40%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-1000"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px] group-hover:backdrop-blur-0 transition-all duration-700">
                <div className="relative">
                  <div className="absolute -inset-8 bg-primary/40 rounded-full blur-[40px] animate-pulse"></div>
                  <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center shadow-2xl relative z-10 transition-transform duration-500 group-hover:scale-110">
                    <MdPlayArrow className="text-primary text-5xl ml-1" />
                  </div>
                </div>
              </div>

              <div className="absolute bottom-10 left-10 p-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl text-white">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60 m-0">Protocol Trailer</p>
                <p className="font-black italic m-0">v2.4 Synthetic Overlook</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/95 z-[2000] flex items-center justify-center p-6 backdrop-blur-2xl">
          <div className="relative w-full max-w-6xl animate-visible">
            <button
              onClick={closeModal}
              className="absolute -top-16 right-0 text-white/40 hover:text-white transition-all duration-500 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em]"
            >
              Close Intel <MdClose className="text-2xl" />
            </button>
            <div className="bg-black rounded-[2.5rem] overflow-hidden shadow-[0_100px_150px_rgba(0,0,0,0.8)] border border-white/10 aspect-video">
              <iframe
                width="100%"
                height="100%"
                src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
                title="TevaGuard Protocol Briefing"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default VideoTour; 