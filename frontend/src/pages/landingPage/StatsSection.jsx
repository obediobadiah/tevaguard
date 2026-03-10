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
    <section className="py-20 bg-white relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary/5 rounded-full transform translate-x-1/3 translate-y-1/3"></div>

      <div className="max-w-6xl mx-auto px-[5%] relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-primary">TEVAGUARD Impact</h2>
          <p className="text-xl text-text-light max-w-3xl mx-auto">
            Making a real difference in ecosystem conservation around the world
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <div key={stat.id} className="bg-white rounded-xl shadow-lg p-8 border-b-4 border-b-primary text-center hover:transform hover:-translate-y-2 transition-all duration-300">
              <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                {stat.icon}
              </div>
              <AnimatedCounter
                endValue={stat.value}
                suffix={stat.suffix}
                color={stat.color}
              />
              <p className="text-text-light mt-2 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection; 