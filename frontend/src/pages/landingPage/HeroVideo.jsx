import React from 'react';

const HeroVideo = () => {
  return (
    <div className="absolute inset-0 overflow-hidden z-0">
      <div className="absolute inset-0 transition-opacity duration-1000 opacity-100">
        <div className="absolute inset-0 bg-cover bg-center">
          <img
            src="/images/landing/54b32b89eac33f04b4c56d0472604f9f.jpg"
            alt="Cinematic aerial view of a lush, vibrant rainforest"
            className="w-full h-full object-cover animate-pulse-soft"
            style={{ objectPosition: 'center', animationDuration: '20s' }}
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-primary-dark/40 to-background/90"></div>
        {/* <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent"></div> */}
      </div>
    </div>
  );
};

export default HeroVideo; 