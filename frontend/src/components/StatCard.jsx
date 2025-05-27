import React from 'react';
import { Link } from 'react-router-dom';
import { MdArrowForward } from 'react-icons/md';

const StatCard = ({ title, value, icon, color, link, trend }) => {
  const gradientFrom = color;
  const gradientTo = color === "#4a822a" ? "#6ba748" : 
                     color === "#0f0021" ? "#331666" : 
                     color === "#d32f2f" ? "#f44336" : 
                     color === "#235407" ? "#4a822a" : 
                     "#235407";

  return (
    <Link 
      to={link} 
      className="relative bg-white rounded-xl overflow-hidden shadow-lg p-6 flex flex-col no-underline text-text group hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
    >
      {/* Background decoration */}
      <div 
        className="absolute top-0 right-0 w-24 h-24 rounded-bl-full opacity-10 group-hover:opacity-20 transition-opacity"
        style={{ background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})` }}
      ></div>
      
      <div className="flex items-center mb-4">
        <div 
          className="w-14 h-14 rounded-full flex justify-center items-center mr-4 text-white text-xl shadow-md group-hover:scale-110 transition-transform"
          style={{ background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})` }}
        >
          {icon}
        </div>
        <div className="flex-1">
          <h3 className="text-sm text-text-light mb-1 uppercase font-medium tracking-wide">{title}</h3>
          <div className="flex items-end">
            <p className="text-3xl font-bold">{value}</p>
            {trend && (
              <span className={`ml-2 text-sm ${trend > 0 ? 'text-success' : trend < 0 ? 'text-error' : 'text-text-light'} font-medium`}>
                {trend > 0 ? `+${trend}%` : `${trend}%`}
              </span>
            )}
          </div>
        </div>
      </div>
      
      <div className="mt-auto pt-2 border-t border-gray-100 flex justify-between items-center">
        <span className="text-xs text-text-light">View details</span>
        <div className="p-1 rounded-full bg-background group-hover:bg-primary/10 transition-colors">
          <MdArrowForward className="text-primary text-sm group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
};

export default StatCard; 