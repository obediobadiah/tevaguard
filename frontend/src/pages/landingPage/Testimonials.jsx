import React, { useState, useEffect } from 'react';
import { MdStar, MdArrowBack, MdArrowForward } from 'react-icons/md';

const testimonials = [
  {
    id: 1,
    name: "Dr. Sarah Chen",
    role: "Marine Biologist, Ocean Conservation Institute",
    image: "https://randomuser.me/api/portraits/women/32.jpg",
    quote: "TevaGuard has revolutionized how we monitor coral reef health. The real-time alerts have helped us respond to bleaching events faster than ever before.",
    rating: 5
  },
  {
    id: 2,
    name: "Carlos Rodriguez",
    role: "Park Ranger, Amazon Protection Force",
    image: "https://randomuser.me/api/portraits/men/45.jpg",
    quote: "With TevaGuard's satellite monitoring, we've intercepted illegal logging operations that would have gone unnoticed. An essential tool for forest protection.",
    rating: 5
  },
  {
    id: 3,
    name: "Emma Thompson",
    role: "Climate Scientist, Global Research Institute",
    image: "https://randomuser.me/api/portraits/women/22.jpg",
    quote: "The data integration capabilities of TevaGuard provide unprecedented insights into ecosystem changes. It's become central to our climate impact studies.",
    rating: 5
  },
  {
    id: 4,
    name: "Daniel Okafor",
    role: "Community Leader, African Wildlife Foundation",
    image: "https://randomuser.me/api/portraits/men/67.jpg",
    quote: "Our community has successfully protected endangered species using TevaGuard's reporting tools. The platform bridges technology and grassroots conservation efforts.",
    rating: 4
  }
];

const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const handlePrev = React.useCallback(() => {
    if (isAnimating) return;

    setIsAnimating(true);
    setActiveIndex(prev => (prev === 0 ? testimonials.length - 1 : prev - 1));

    setTimeout(() => {
      setIsAnimating(false);
    }, 500);
  }, [isAnimating]);

  const handleNext = React.useCallback(() => {
    if (isAnimating) return;

    setIsAnimating(true);
    setActiveIndex(prev => (prev === testimonials.length - 1 ? 0 : prev + 1));

    setTimeout(() => {
      setIsAnimating(false);
    }, 500);
  }, [isAnimating]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isAnimating) {
        handleNext();
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [isAnimating, handleNext]);

  return (
    <section className="py-48 px-[8%] bg-slate-50 relative overflow-hidden">
      <div className="absolute bottom-0 right-0 w-[50%] h-[50%] bg-primary/5 rounded-full blur-[140px] -mr-[10%] -mb-[10%] opacity-50"></div>

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-32 animate-on-scroll">
          <div className="flex items-center justify-center gap-3 mb-6 opacity-60">
            <div className="w-1.5 h-4 bg-primary rounded-full"></div>
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-foreground italic">Operative Intelligence</span>
          </div>
          <h2 className="text-5xl md:text-8xl font-black mb-8 text-foreground font-display tracking-tight uppercase leading-none">Field <span className="text-primary italic">Reports</span></h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed italic opacity-70">
            "Direct transmission from high-value operatives and biospheric researchers
            utilizing the TevaGuard matrix."
          </p>
        </div>

        <div className="relative animate-on-scroll">
          {/* Testimonial slider */}
          <div className="bg-white rounded-[3.5rem] shadow-[0_50px_100px_rgba(0,0,0,0.05)] p-12 md:p-24 relative overflow-hidden border border-border/50">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-primary-light to-secondary opacity-60"></div>

            <div className="flex flex-col lg:flex-row gap-20 items-center">
              <div className="lg:w-1/3 flex flex-col items-center">
                <div className="relative group">
                  <div className="absolute -inset-4 bg-primary/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="w-48 h-48 rounded-[3rem] overflow-hidden mb-10 border-4 border-white shadow-2xl relative z-10 transition-transform duration-700 group-hover:scale-105">
                    <img
                      src={testimonials[activeIndex].image}
                      alt={testimonials[activeIndex].name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-primary/10 mix-blend-overlay"></div>
                  </div>
                </div>

                <h3 className="text-2xl font-black text-foreground text-center uppercase tracking-tight mb-2 leading-none">{testimonials[activeIndex].name}</h3>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary text-center opacity-70 mb-6 italic">{testimonials[activeIndex].role}</p>

                <div className="flex gap-1.5 p-3 px-5 bg-slate-50 rounded-2xl border border-border/50">
                  {[...Array(5)].map((_, i) => (
                    <MdStar
                      key={i}
                      className={`text-lg ${i < testimonials[activeIndex].rating ? 'text-primary' : 'text-slate-200'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="lg:w-2/3">
                <div className={`transition-all duration-700 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
                  <div className="text-7xl font-display text-primary/10 mb-8 font-black">"</div>
                  <p className="text-2xl md:text-4xl text-foreground mb-12 italic font-medium leading-[1.4] tracking-tight">
                    {testimonials[activeIndex].quote}
                  </p>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center gap-10 mt-16 pt-10 border-t border-border/50">
                  <div className="flex space-x-3">
                    {testimonials.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          if (isAnimating) return;
                          setIsAnimating(true);
                          setActiveIndex(index);
                          setTimeout(() => setIsAnimating(false), 500);
                        }}
                        className={`h-1.5 rounded-full transition-all duration-700 ${index === activeIndex ? 'bg-primary w-12' : 'bg-slate-200 w-3 hover:bg-primary/30'
                          }`}
                        aria-label={`Go to report ${index + 1}`}
                      />
                    ))}
                  </div>

                  <div className="flex space-x-4">
                    <button
                      onClick={handlePrev}
                      className="w-16 h-16 rounded-2xl bg-slate-50 border border-border/50 flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all duration-500 shadow-sm active:scale-95"
                      aria-label="Previous report"
                    >
                      <MdArrowBack className="text-2xl" />
                    </button>
                    <button
                      onClick={handleNext}
                      className="w-16 h-16 rounded-2xl bg-slate-50 border border-border/50 flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-all duration-500 shadow-sm active:scale-95"
                      aria-label="Next report"
                    >
                      <MdArrowForward className="text-2xl" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials; 