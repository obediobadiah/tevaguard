import React from 'react';
import { Link } from 'react-router-dom';
import { MdArrowForward } from 'react-icons/md';

const StatCard = ({ title, value, icon, color, link, trend }) => {
  return (
    <Link
      to={link}
      className="group relative flex flex-col no-underline text-foreground overflow-hidden rounded-[2rem] lg:rounded-[2.5rem] bg-white border border-border/50 p-6 lg:p-8 transition-all duration-500 hover:shadow-[0_20px_50px_-10px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 hover:border-primary/30"
    >
      {/* Top accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Faint background blob */}
      <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-primary/5 group-hover:bg-primary/10 group-hover:scale-125 transition-all duration-1000 blur-3xl" />

      {/* Top row: icon + trend badge */}
      <div className="flex justify-between items-start mb-6 lg:mb-8 relative z-10">
        <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-2xl lg:rounded-[1.5rem] flex items-center justify-center text-2xl lg:text-3xl bg-primary/10 text-primary transition-all duration-500 group-hover:scale-110 group-hover:bg-primary group-hover:text-white shadow-sm">
          {icon}
        </div>

        {trend !== undefined && trend !== null && (
          <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] lg:text-xs font-black border transition-colors duration-500 ${trend > 0
              ? 'bg-success/10 text-success border-success/20'
              : 'bg-error/10 text-error border-error/20'
            }`}>
            {trend > 0 ? `↑ ${trend}%` : `↓ ${Math.abs(trend)}%`}
          </div>
        )}
      </div>

      {/* Value + Label */}
      <div className="relative z-10 flex-1">
        <p className="text-3xl lg:text-5xl font-black tracking-tighter font-display leading-tight mb-1 lg:mb-2 text-foreground group-hover:text-primary transition-colors duration-500">
          {value}
        </p>
        <h3 className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors duration-500 font-display">
          {title}
        </h3>
      </div>

      {/* Footer CTA — slides up on hover */}
      <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest mt-6 lg:mt-8 relative z-10 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500 text-primary">
        <span>Detailed Intel</span>
        <MdArrowForward className="text-lg group-hover:translate-x-1.5 transition-transform duration-500" />
      </div>
    </Link>
  );
};

export default StatCard;