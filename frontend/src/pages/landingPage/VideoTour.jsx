import React, { useState } from 'react';
import { MdClose, MdPlayArrow, MdSlowMotionVideo, MdSecurity, MdSpeed } from 'react-icons/md';
import { useTranslation } from 'react-i18next';

const VideoTour = () => {
  const { t } = useTranslation();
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
    <section id="video-tour" className="relative py-32 lg:py-40 overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Enhanced Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl"></div>
        <div className="absolute inset-0 bg-[radial-gradient(#528540_1px,transparent_1px)] [background-size:40px_40px] opacity-5"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-20 lg:mb-32">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-primary/10 border border-primary/20 rounded-full mb-8 backdrop-blur-sm">
            <MdSlowMotionVideo className="text-primary text-xl" />
            <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">{t('landing.video_badge')}</span>
          </div>
          
          <h2 className="text-4xl md:text-6xl lg:text-8xl font-black mb-6 text-foreground font-display tracking-tight leading-none">
            {t('landing.video_title_line1')} <span className="text-transparent bg-clip-text bg-primary">{t('landing.video_title_line2')}</span>
          </h2>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto font-medium leading-relaxed">
            {t('landing.video_subtitle')}
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-32 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-6">
              {[
                {
                  icon: <MdSecurity />,
                  title: t('landing.video_feature1_title', 'Secure Monitoring'),
                  desc: t('landing.video_feature1_desc', 'Advanced security protocols protect sensitive environmental data')
                },
                {
                  icon: <MdSpeed />,
                  title: t('landing.video_feature2_title', 'Real-time Alerts'),
                  desc: t('landing.video_feature2_desc', 'Instant notifications when environmental threats are detected')
                },
                {
                  icon: <MdSlowMotionVideo />,
                  title: t('landing.video_feature3_title', 'Interactive Tours'),
                  desc: t('landing.video_feature3_desc', 'Explore our platform features with guided video demonstrations')
                }
              ].map((feature, index) => (
                <div key={index} className="flex gap-4 p-6 bg-white/50 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white text-xl flex-shrink-0">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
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
        </div>
      </div>

      {/* Video Modal */}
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
    </section>
  );
};

export default VideoTour; 