import React, { useState, useEffect, useRef } from 'react';
import { MdOutlinePublic, MdPeopleOutline, MdNature, MdBarChart, MdTrendingUp, MdCheckCircle, MdSpeed, MdSecurity } from 'react-icons/md';
import { useTranslation } from 'react-i18next';

const AnimatedCounter = ({ endValue, duration = 2500, suffix = "", color = "primary" }) => {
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
      { threshold: 0.2 }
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

  const easeOutQuart = (x) => {
    return 1 - Math.pow(1 - x, 4);
  };

  return (
    <div ref={countRef} className={`text-3xl md:text-4xl lg:text-5xl font-black bg-gradient-to-r ${color === 'primary' ? 'from-primary to-primary-light' : color === 'secondary' ? 'from-secondary to-secondary-light' : color === 'success' ? 'from-success to-success-light' : 'from-error to-error-light'} bg-clip-text text-transparent leading-none`}>
      {count}{suffix}
    </div>
  );
};

const StatsSection = () => {
  const { t } = useTranslation();

  const stats = [
    {
      id: 1,
      icon: <MdOutlinePublic />,
      value: 125,
      label: t('landing.stats1_label'),
      subtitle: t('landing.stats1_subtitle'),
      suffix: "+",
      color: "primary",
      trend: "+12%",
      description: t('landing.stats1_desc')
    },
    {
      id: 2,
      icon: <MdPeopleOutline />,
      value: 15000,
      label: t('landing.stats2_label'),
      subtitle: t('landing.stats2_subtitle'),
      suffix: "+",
      color: "secondary",
      trend: "+25%",
      description: t('landing.stats2_desc')
    },
    {
      id: 3,
      icon: <MdNature />,
      value: 48,
      label: t('landing.stats3_label'),
      subtitle: t('landing.stats3_subtitle'),
      suffix: "M",
      color: "success",
      trend: "+8%",
      description: t('landing.stats3_desc')
    },
    {
      id: 4,
      icon: <MdBarChart />,
      value: 99.8,
      label: t('landing.stats4_label'),
      subtitle: t('landing.stats4_subtitle'),
      suffix: "%",
      color: "error",
      trend: "+2.3%",
      description: t('landing.stats4_desc')
    }
  ];

  return (
    <section className="relative py-32 lg:py-40 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-black/40"></div>
        <img 
          src="/images/landing/33f129c7e50a93a105d7df523acee6e5.jpg" 
          alt="Conservation background" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950"></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-20 lg:mb-32 animate-on-scroll">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-primary/10 border border-primary/20 rounded-full mb-8 backdrop-blur-sm">
            <MdSpeed className="text-primary text-xl" />
            <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">{t('landing.stats_badge')}</span>
          </div>
          
          <h2 className="text-4xl md:text-6xl lg:text-8xl font-black mb-6 text-white font-display tracking-tight leading-none">
            {t('landing.stats_title_line1')} <span className="text-transparent bg-clip-text bg-primary">{t('landing.stats_title_line2')}</span>
          </h2>
          
          <p className="text-lg md:text-xl text-white/60 max-w-3xl mx-auto font-medium leading-relaxed">
            {t('landing.stats_subtitle')}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {stats.map((stat, index) => (
            <div 
              key={stat.id} 
              className="relative"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Card */}
              <div className="relative h-full bg-white/10 backdrop-blur-lg rounded-[4rem] p-8 lg:p-10 border border-white/20 shadow-2xl overflow-hidden">
                
                {/* Content */}
                <div className="relative z-10">
                  {/* Icon */}
                  <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-[1.5rem] bg-white/20 border border-white/30 flex items-center justify-center mb-8 shadow-lg">
                    <span className="text-white text-2xl lg:text-3xl">{stat.icon}</span>
                  </div>

                  {/* Counter */}
                  <div className="mb-4">
                    <AnimatedCounter
                      endValue={stat.value}
                      suffix={stat.suffix}
                      color={stat.color}
                    />
                  </div>

                  {/* Label */}
                  <h3 className="text-xl lg:text-2xl font-bold text-white mb-2 leading-tight">{stat.label}</h3>
                  <p className="text-sm text-white/60 mb-4">{stat.subtitle}</p>
                  
                  {/* Description */}
                  <p className="text-sm text-white/40 leading-relaxed mb-6">{stat.description}</p>

                  {/* Trend */}
                  <div className="flex items-center gap-2 text-sm font-bold text-success">
                    <MdTrendingUp className="text-base" />
                    <span>{stat.trend}</span>
                    <span className="text-white/40 font-normal">{t('landing.stats_vs_last_month')}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection; 