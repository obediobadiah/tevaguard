import React from 'react';

const HeroVideo = () => {
  return (
    <div className="absolute inset-0 overflow-hidden z-0">
      {/* Static image background */}
      <div className="absolute inset-0 transition-opacity duration-1000 opacity-100">
        {/* Using the aerial river image with railway bridge */}
        <div className="absolute inset-0 bg-cover bg-center">
          <img 
            src="/images/landing/premium_photo-1661963174486-3c967378b1b8.avif" 
            alt="Aerial view of a river with railway bridge and green landscape"
            className="w-full h-full object-cover"
            style={{ objectPosition: 'center' }}
          />
        </div>
        
        {/* Overlay gradient - keeping the same colors from the original */}
        <div className="absolute inset-0 bg-gradient-to-r from-secondary/80 to-primary/60"></div>
      </div>
    </div>
  );
};

export default HeroVideo; 