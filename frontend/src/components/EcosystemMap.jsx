import React, { useState, useEffect } from 'react';

const EcosystemMap = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative h-full w-full rounded-2xl overflow-hidden bg-muted group">
      {loading ? (
        <div className="absolute inset-0 flex flex-col justify-center items-center bg-muted/80 backdrop-blur-md z-20">
          <div className="w-16 h-16 relative mb-4">
            <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-t-primary rounded-full animate-spin"></div>
          </div>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-primary animate-pulse">Initializing Latice...</p>
        </div>
      ) : (
        <>
          <div className="absolute inset-0 bg-cover bg-center grayscale-[0.5] group-hover:grayscale-0 transition-all duration-1000 scale-110 group-hover:scale-100" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80')" }}></div>

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"></div>

          {/* Grid Overlay */}
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(var(--primary) 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

          {/* Scanning Line */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-primary/30 shadow-[0_0_15px_var(--primary)] animate-pulse" style={{ animation: 'scan 4s linear infinite' }}></div>
          <style>{`
            @keyframes scan {
              0% { top: 0% }
              100% { top: 100% }
            }
          `}</style>

          {/* Markers */}
          <div className="absolute inset-0">
            <div className="absolute top-[35%] left-[25%] group/marker">
              <div className="animate-ping absolute -inset-2 rounded-full bg-warning opacity-40"></div>
              <div className="relative w-4 h-4 rounded-full bg-warning border-2 border-white shadow-xl cursor-crosshair"></div>
              <div className="absolute top-6 left-1/2 -translate-x-1/2 glass px-2 py-1 rounded-lg text-[8px] font-black text-white whitespace-nowrap opacity-0 group-hover/marker:opacity-100 transition-opacity uppercase tracking-widest">Heat Signature</div>
            </div>

            <div className="absolute top-[60%] left-[55%] group/marker">
              <div className="animate-ping absolute -inset-3 rounded-full bg-error opacity-40"></div>
              <div className="relative w-5 h-5 rounded-full bg-error border-2 border-white shadow-xl cursor-crosshair"></div>
              <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-error text-white px-2 py-1 rounded-lg text-[8px] font-black whitespace-nowrap opacity-0 group-hover/marker:opacity-100 transition-opacity uppercase tracking-widest">Active Breach</div>
            </div>
          </div>

          {/* Radar UI */}
          {/* <div className="absolute top-6 left-6 flex flex-col gap-2">
            <div className="bg-primary/70 p-3 rounded-2xl border border-white/10 shadow-2xl">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                <span className="text-[10px] font-black text-white uppercase tracking-widest">Delta Sector V4</span>
              </div>
              <div className="text-[18px] font-black text-white font-display tracking-tight leading-none mb-1">01.6734° S</div>
              <div className="text-[18px] font-black text-white font-display tracking-tight leading-none">29.2386° E</div>
            </div>
          </div> */}

          {/* Control bar */}
          {/* <div className="absolute bottom-6 left-6 right-6 flex justify-between items-center">
            <div className="flex gap-2">
              {['Visual', 'Thermal', 'Normalized'].map(mode => (
                <button key={mode} className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${mode === 'Visual' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'glass text-primary/70 hover:text-primary'}`}>
                  {mode}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4 glass px-4 py-2 rounded-2xl border border-white/10 text-white">
              <div className="flex items-center gap-2 border-r border-white/10 pr-4">
                <div className="w-2 h-2 rounded-full bg-success"></div>
                <span className="text-[9px] font-black uppercase tracking-widest">Safe</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-error animate-pulse"></div>
                <span className="text-[9px] font-black uppercase tracking-widest font-primary">2 Threats</span>
              </div>
            </div>
          </div> */}
        </>
      )}
    </div>
  );
};

export default EcosystemMap; 