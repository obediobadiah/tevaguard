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

  useEffect(() => {
    // Auto-rotate testimonials
    const interval = setInterval(() => {
      if (!isAnimating) {
        handleNext();
      }
    }, 8000);
    
    return () => clearInterval(interval);
  }, [activeIndex, isAnimating]);

  const handlePrev = () => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    setActiveIndex(prev => (prev === 0 ? testimonials.length - 1 : prev - 1));
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 500);
  };

  const handleNext = () => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    setActiveIndex(prev => (prev === testimonials.length - 1 ? 0 : prev + 1));
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 500);
  };

  return (
    <section className="py-24 px-[5%] bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-primary">What Users Say</h2>
          <p className="text-xl text-text-light max-w-3xl mx-auto">
            Join the global community of conservation professionals using TevaGuard
          </p>
        </div>
        
        <div className="relative">
          {/* Background decoration */}
          <div className="absolute -left-10 -top-10 w-32 h-32 bg-primary/5 rounded-full"></div>
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-secondary/5 rounded-full"></div>
          
          {/* Testimonial slider */}
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-secondary"></div>
            
            <div className="flex flex-col md:flex-row gap-10 items-center">
              <div className="md:w-1/3 flex flex-col items-center">
                <div className="w-32 h-32 rounded-full overflow-hidden mb-6 border-4 border-primary/10">
                  <img 
                    src={testimonials[activeIndex].image} 
                    alt={testimonials[activeIndex].name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex mb-2">
                  {[...Array(5)].map((_, i) => (
                    <MdStar 
                      key={i} 
                      className={`text-2xl ${i < testimonials[activeIndex].rating ? 'text-yellow-400' : 'text-gray-300'}`} 
                    />
                  ))}
                </div>
                <h3 className="text-xl font-semibold text-primary text-center">{testimonials[activeIndex].name}</h3>
                <p className="text-text-light text-center text-sm">{testimonials[activeIndex].role}</p>
              </div>
              
              <div className="md:w-2/3">
                <div className={`transition-opacity duration-500 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}>
                  <div className="text-5xl text-primary/20 mb-4">"</div>
                  <p className="text-xl text-text mb-6 italic">
                    {testimonials[activeIndex].quote}
                  </p>
                </div>
                
                <div className="flex justify-between items-center mt-8">
                  <div className="flex space-x-2">
                    {testimonials.map((_, index) => (
                      <button 
                        key={index}
                        onClick={() => {
                          if (isAnimating) return;
                          setIsAnimating(true);
                          setActiveIndex(index);
                          setTimeout(() => setIsAnimating(false), 500);
                        }}
                        className={`w-3 h-3 rounded-full transition-all duration-300 ${
                          index === activeIndex ? 'bg-primary w-8' : 'bg-gray-300 hover:bg-primary/50'
                        }`}
                        aria-label={`Go to testimonial ${index + 1}`}
                      />
                    ))}
                  </div>
                  
                  <div className="flex space-x-3">
                    <button 
                      onClick={handlePrev}
                      className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-colors duration-300"
                      aria-label="Previous testimonial"
                    >
                      <MdArrowBack />
                    </button>
                    <button 
                      onClick={handleNext}
                      className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-primary hover:text-white hover:border-primary transition-colors duration-300"
                      aria-label="Next testimonial"
                    >
                      <MdArrowForward />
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