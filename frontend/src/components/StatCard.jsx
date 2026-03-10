import React from 'react';
import { Link } from 'react-router-dom';
import { MdArrowForward } from 'react-icons/md';

const StatCard = ({ title, value, icon, color, link, trend }) => {
  return (
    <Link
      to={link}
      className="group relative flex flex-col no-underline text-foreground overflow-hidden rounded-3xl transition-all duration-400"
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        padding: '1.5rem',
        transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-5px)';
        e.currentTarget.style.boxShadow = `0 20px 40px rgba(0,0,0,0.08)`;
        e.currentTarget.style.borderColor = 'var(--primary)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)';
        e.currentTarget.style.borderColor = 'var(--border)';
      }}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: 'linear-gradient(90deg, var(--primary), var(--secondary))' }}
      />

      {/* Faint background blob */}
      <div
        className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-[0.07] group-hover:opacity-[0.12] group-hover:scale-125 transition-all duration-700"
        style={{ background: 'var(--primary)' }}
      />

      {/* Top row: icon + trend badge */}
      <div className="flex justify-between items-start mb-5 relative z-10">
        <div
          className="w-13 h-13 rounded-2xl flex items-center justify-center text-2xl transition-all duration-300 group-hover:scale-110"
          style={{
            width: '3.25rem',
            height: '3.25rem',
            background: 'rgba(82,133,64,0.10)',
            color: 'var(--primary)',
          }}
        >
          {icon}
        </div>

        {trend !== undefined && trend !== null && (
          <div
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-black border"
            style={trend > 0
              ? { background: 'rgba(76,175,80,0.1)', color: '#4caf50', borderColor: 'rgba(76,175,80,0.2)' }
              : { background: 'rgba(211,47,47,0.1)', color: '#d32f2f', borderColor: 'rgba(211,47,47,0.2)' }
            }
          >
            {trend > 0 ? `↑ ${trend}%` : `↓ ${Math.abs(trend)}%`}
          </div>
        )}
      </div>

      {/* Value + Label */}
      <div className="relative z-10 flex-1">
        <p className="text-[2.6rem] font-black tracking-tight font-display leading-none mb-1"
          style={{ color: 'var(--foreground)' }}>
          {value}
        </p>
        <h3 className="text-xs font-bold uppercase tracking-[0.12em] font-display"
          style={{ color: 'var(--muted-foreground)' }}>
          {title}
        </h3>
      </div>

      {/* Footer CTA — slides up on hover */}
      <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest mt-5 relative z-10 opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0 transition-all duration-300"
        style={{ color: 'var(--primary)' }}>
        <span>View Details</span>
        <MdArrowForward className="text-base group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
};

export default StatCard;