import React, { useState, useEffect } from 'react';
import {
  MdWbSunny,
  MdOutlineWaterDrop,
  MdAir,
  MdRefresh,
  MdTrendingUp,
  MdTrendingDown,
  MdPublic,
  MdOutlineCloud
} from 'react-icons/md';
import { useTranslation } from 'react-i18next';

const WeatherWidget = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'en';

  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeLocation, setActiveLocation] = useState(0);

  const locations = [
    { id: 1, name: "Amazon Basin",   region: lang === 'fr' ? 'Amérique du Sud' : 'South America' },
    { id: 2, name: "Virunga Massif", region: lang === 'fr' ? 'Afrique de l\'Est' : 'East Africa' },
    { id: 3, name: "Coral Sea",      region: lang === 'fr' ? 'Océanie' : 'Oceania' }
  ];

  const weatherConditions = {
    'Partly Cloudy': t('weather.partly_cloudy', { defaultValue: 'Partly Cloudy' }),
    'Mist':          t('weather.mist',          { defaultValue: 'Mist' }),
    'Sunny':         t('weather.sunny',          { defaultValue: 'Sunny' }),
  };

  useEffect(() => {
    const fetchWeatherData = () => {
      setLoading(true);
      const mockData = [
        { temperature: 29.4, condition: "Partly Cloudy", humidity: 84, windSpeed: 3.2, precipitation: 12, temperatureTrend: 1.2,  humidityTrend: -2.4, color: '#528540' },
        { temperature: 22.8, condition: "Mist",          humidity: 89, windSpeed: 1.8, precipitation: 45, temperatureTrend: -0.5, humidityTrend: 3.1,  color: '#4a822a' },
        { temperature: 30.2, condition: "Sunny",         humidity: 62, windSpeed: 5.4, precipitation: 0,  temperatureTrend: 2.8,  humidityTrend: -4.2, color: '#ff9800' }
      ];
      setTimeout(() => {
        setWeatherData(mockData[activeLocation]);
        setLoading(false);
      }, 600);
    };
    fetchWeatherData();
  }, [activeLocation]);

  const getWeatherIcon = (condition) => {
    switch (condition.toLowerCase()) {
      case 'sunny':        return <MdWbSunny className="text-yellow-400" />;
      case 'partly cloudy': return <MdOutlineCloud className="text-blue-300" />;
      case 'mist':         return <MdOutlineCloud className="text-gray-300 opacity-70" />;
      default:             return <MdWbSunny className="text-yellow-400" />;
    }
  };

  return (
    <div className="rounded-[2rem] overflow-hidden flex flex-col"
      style={{ background: 'white', border: '1px solid var(--border)', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>

      {/* Header Gradient */}
      <div className="p-6 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)' }}>
        <div className="flex justify-between items-center relative z-10 mb-5">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">
              {t('dashboard.local_intelligence')}
            </span>
          </div>
          <button
            onClick={() => setLoading(true)}
            className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition-all active:scale-95"
          >
            <MdRefresh className={`text-lg ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="flex gap-2 relative z-10 overflow-x-auto no-scrollbar pb-1">
          {locations.map((loc, idx) => (
            <button
              key={loc.id}
              onClick={() => setActiveLocation(idx)}
              className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all whitespace-nowrap ${activeLocation === idx
                ? 'bg-white text-primary shadow-lg scale-105'
                : 'bg-white/10 text-white/70 hover:bg-white/20'
                }`}
            >
              {loc.name}
            </button>
          ))}
        </div>
        <MdPublic className="absolute -right-8 -bottom-8 text-8xl opacity-10 rotate-12" />
      </div>

      {/* Content */}
      <div className="p-6 relative">
        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="flex justify-between items-center">
              <div className="h-10 w-24 bg-gray-100 rounded-xl" />
              <div className="h-10 w-24 bg-gray-100 rounded-xl" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl" />)}
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="text-5xl drop-shadow-sm">
                  {getWeatherIcon(weatherData.condition)}
                </div>
                <div>
                  <div className="text-[2.5rem] font-black tracking-tight font-display leading-none text-foreground">
                    {weatherData.temperature}°
                  </div>
                  <div className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                    {weatherConditions[weatherData.condition] || weatherData.condition}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs font-black text-foreground uppercase tracking-widest mb-0.5">
                  {locations[activeLocation].region}
                </div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  {new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { month: 'short', day: 'numeric' })}
                </div>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                { label: t('weather.humidity', { defaultValue: 'Humidity' }), value: `${weatherData.humidity}%`,      icon: <MdOutlineWaterDrop />, color: '#2196f3' },
                { label: t('weather.wind',     { defaultValue: 'Wind' }),     value: `${weatherData.windSpeed}m/s`,   icon: <MdAir />,             color: 'var(--primary)' },
                { label: t('weather.precip',   { defaultValue: 'Precip' }),   value: `${weatherData.precipitation}%`, icon: '💧',                  color: '#ff9800' }
              ].map((item, idx) => (
                <div key={idx} className="bg-gray-50 border border-border/50 rounded-2xl p-3 text-center transition-all hover:bg-white hover:border-primary/20 hover:shadow-sm">
                  <div className="text-lg mx-auto mb-1 flex justify-center" style={{ color: typeof item.icon === 'string' ? 'inherit' : item.color }}>
                    {item.icon}
                  </div>
                  <div className="text-sm font-black text-foreground">{item.value}</div>
                  <div className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">{item.label}</div>
                </div>
              ))}
            </div>

            {/* Anomalies */}
            <div className="space-y-3">
              <div className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] border-b border-border/50 pb-2 mb-3">
                {t('weather.current_anomalies', { defaultValue: 'Current Anomalies' })}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex justify-between items-center p-3 rounded-2xl border border-border/30 bg-gray-50/50">
                  <span className="text-[9px] font-black text-muted-foreground uppercase">{t('weather.temp', { defaultValue: 'Temp' })}</span>
                  <div className={`flex items-center gap-0.5 text-xs font-black ${weatherData.temperatureTrend > 0 ? 'text-red-500' : 'text-blue-500'}`}>
                    {weatherData.temperatureTrend > 0 ? <MdTrendingUp /> : <MdTrendingDown />}
                    {Math.abs(weatherData.temperatureTrend).toFixed(1)}°
                  </div>
                </div>
                <div className="flex justify-between items-center p-3 rounded-2xl border border-border/30 bg-gray-50/50">
                  <span className="text-[9px] font-black text-muted-foreground uppercase">{t('weather.humid', { defaultValue: 'Humid' })}</span>
                  <div className={`flex items-center gap-0.5 text-xs font-black ${weatherData.humidityTrend > 0 ? 'text-blue-500' : 'text-orange-500'}`}>
                    {weatherData.humidityTrend > 0 ? <MdTrendingUp /> : <MdTrendingDown />}
                    {Math.abs(weatherData.humidityTrend).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default WeatherWidget;