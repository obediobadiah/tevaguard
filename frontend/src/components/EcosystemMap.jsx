import React, { useState, useEffect } from 'react';
import { MdOutlineLocationOn, MdWarning, MdVisibility } from 'react-icons/md';

const EcosystemMap = () => {
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Simulate loading the map
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);
  
  // In a real application, this would use a mapping library like Leaflet or Mapbox
  return (
    <div className="relative h-[300px] rounded-lg overflow-hidden shadow-md bg-white border border-border">
      {loading ? (
        <div className="absolute inset-0 flex justify-center items-center bg-background">
          <div className="animate-pulse space-y-3 w-full px-10">
            <div className="h-5 bg-gray-200 rounded w-1/4"></div>
            <div className="h-40 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      ) : (
        <>
          {/* This would be replaced with an actual map component */}
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/images/dashboard/satellite-map.jpg')" }}></div>
          
          {/* Map overlay with location markers */}
          <div className="absolute inset-0 bg-black/20">
            {/* Location markers */}
            <div className="absolute top-[35%] left-[25%] transform -translate-x-1/2 -translate-y-1/2">
              <div className="animate-ping absolute h-5 w-5 rounded-full bg-warning/75"></div>
              <div className="relative h-4 w-4 rounded-full bg-warning border-2 border-white"></div>
            </div>
            
            <div className="absolute top-[60%] left-[55%] transform -translate-x-1/2 -translate-y-1/2">
              <div className="animate-ping absolute h-5 w-5 rounded-full bg-error/75"></div>
              <div className="relative h-4 w-4 rounded-full bg-error border-2 border-white"></div>
            </div>
            
            <div className="absolute top-[45%] left-[75%] transform -translate-x-1/2 -translate-y-1/2">
              <div className="relative h-4 w-4 rounded-full bg-primary border-2 border-white"></div>
            </div>
          </div>
          
          {/* Control panel */}
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-md">
            <div className="text-sm font-medium mb-2">Monitoring Points</div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-primary mr-2"></div>
                <span>Active (3)</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-warning mr-2"></div>
                <span>Warning (1)</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-error mr-2"></div>
                <span>Critical (1)</span>
              </div>
            </div>
          </div>
          
          {/* Bottom info bar */}
          <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm p-3 flex justify-between items-center">
            <div className="flex items-center text-sm">
              <MdOutlineLocationOn className="text-primary mr-1" />
              <span className="font-medium">Amazon Basin</span>
            </div>
            <div className="flex space-x-4">
              <button className="flex items-center text-xs text-text-light hover:text-primary transition-colors">
                <MdVisibility className="mr-1" /> Full View
              </button>
              <button className="flex items-center text-xs text-error">
                <MdWarning className="mr-1" /> 2 Alerts
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default EcosystemMap; 