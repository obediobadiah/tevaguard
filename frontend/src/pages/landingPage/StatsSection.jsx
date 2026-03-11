import React, { useState, useEffect, useRef } from 'react';
import { MdOutlinePublic, MdPeopleOutline, MdNature, MdBarChart } from 'react-icons/md';

const stats = [
  {
    id: 1,
    icon: <MdOutlinePublic className="text-4xl text-primary" />,
    value: 125,
    label: "Protected Ecosystems",
    suffix: "+",
    color: "primary"
  },
  {
    id: 2,
    icon: <MdPeopleOutline className="text-4xl text-secondary" />,
    value: 15000,
    label: "Active Users",
    suffix: "+",
    color: "secondary"
  },
  {
    id: 3,
    icon: <MdNature className="text-4xl text-primary-dark" />,
    value: 48,
    label: "Countries Active",
    suffix: "",
    color: "primary-dark"
  },
  {
    id: 4,
    icon: <MdBarChart className="text-4xl text-error" />,
    value: 99.8,
    label: "Data Accuracy",
    suffix: "%",
    color: "error"
  }
];

const AnimatedCounter = ({ endValue, duration = 2000, suffix = "", color = "primary" }) => {
  const [count, setCount] = useState(0);
  const countRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const currentRef = countRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let startTime;
    let animationFrame;
    const isDecimal = !Number.isInteger(endValue);
    const decimals = isDecimal ? (endValue.toString().split('.')[1] || '').length : 0;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easedProgress = easeOutQuart(progress);

      const currentValue = easedProgress * endValue;
      setCount(isDecimal ? parseFloat(currentValue.toFixed(decimals)) : Math.floor(currentValue));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(step);
      }
    };

    animationFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrame);
  }, [endValue, duration, isVisible]);

  // Easing function for smoother animation
  const easeOutQuart = (x) => {
    return 1 - Math.pow(1 - x, 4);
  };

  return (
    <div ref={countRef} className={`text-4xl md:text-5xl font-bold text-${color}`}>
      {count}{suffix}
    </div>
  );
};

const StatsSection = () => {
  return (
    <section className="py-32 bg-slate-950 relative overflow-hidden border-y border-white/5">
      {/* Background elements */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#528540_1px,transparent_1px)] [background-size:32px_32px]"></div>
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-slate-950 via-transparent to-slate-950 z-0"></div>

      <div className="max-w-7xl mx-auto px-[8%] relative z-10">
        <div className="text-center mb-24 animate-on-scroll">
          <div className="flex items-center justify-center gap-3 mb-6 opacity-60">
            <div className="w-1.5 h-4 bg-primary rounded-full"></div>
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white italic">Operational Impact</span>
          </div>
          <h2 className="text-5xl md:text-8xl font-black mb-6 text-white font-display tracking-tight uppercase leading-none">Global <span className="text-primary italic">Bio-Stats</span></h2>
          <p className="text-xl text-white/40 max-w-2xl mx-auto font-medium leading-relaxed italic opacity-70">
            "Real-time quantification of our planetary defense initiatives across all monitored sectors."
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {stats.map((stat) => (
            <div key={stat.id} className="group relative bg-white/5 backdrop-blur-3xl rounded-[2.5rem] p-10 border border-white/5 hover:border-primary/30 transition-all duration-700 shadow-2xl">
              <div className="absolute -top-1 px-6 py-1 bg-primary text-[8px] font-black uppercase tracking-widest text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 transform -translate-y-2 group-hover:translate-y-0">
                Uplink Verified
              </div>

              <div className="w-20 h-20 rounded-[1.5rem] bg-white/5 border border-white/10 flex items-center justify-center mb-10 group-hover:scale-110 transition-transform duration-700 group-hover:bg-primary/10 group-hover:border-primary/20">
                {stat.icon}
              </div>

              <div className="flex items-baseline gap-1 mb-2">
                <AnimatedCounter
                  endValue={stat.value}
                  suffix={stat.suffix}
                  color="white"
                />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 group-hover:text-primary transition-colors">{stat.label}</p>

              <div className="mt-8 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-primary/40 w-0 group-hover:w-full transition-all duration-1000 ease-out"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection; 