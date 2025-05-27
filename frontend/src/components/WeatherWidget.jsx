import React, { useState, useEffect } from 'react';
import { 
  MdWbSunny, 
  MdOutlineWaterDrop, 
  MdAir, 
  MdCalendarMonth, 
  MdLocationOn,
  MdRefresh, 
  MdTrendingUp, 
  MdTrendingDown
} from 'react-icons/md';

const WeatherWidget = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeLocation, setActiveLocation] = useState(0);
  
  // Mock ecosystem locations
  const locations = [
    { id: 1, name: "Amazon Rainforest", region: "Brazil" },
    { id: 2, name: "Virunga National Park", region: "Congo" },
    { id: 3, name: "Great Barrier Reef", region: "Australia" }
  ];
  
  useEffect(() => {
    // In a real app, this would fetch actual weather data
    const fetchWeatherData = () => {
      setLoading(true);
      
      // Mock data for each location
      const mockData = [
        {
          temperature: 29,
          condition: "Partly Cloudy",
          humidity: 82,
          windSpeed: 4,
          precipitation: 15,
          temperatureTrend: 2.3,
          humidityTrend: -5.1
        },
        {
          temperature: 24,
          condition: "Light Rain",
          humidity: 76,
          windSpeed: 6,
          precipitation: 68,
          temperatureTrend: -0.8,
          humidityTrend: 7.2
        },
        {
          temperature: 31,
          condition: "Sunny",
          humidity: 65,
          windSpeed: 12,
          precipitation: 0,
          temperatureTrend: 4.5,
          humidityTrend: -8.3
        }
      ];
      
      // Simulate API delay
      setTimeout(() => {
        setWeatherData(mockData[activeLocation]);
        setLoading(false);
      }, 600);
    };
    
    fetchWeatherData();
  }, [activeLocation]);
  
  const getWeatherIcon = (condition) => {
    switch (condition.toLowerCase()) {
      case 'sunny':
        return <MdWbSunny className="text-yellow-500 text-4xl" />;
      case 'partly cloudy':
        return <span className="text-4xl">⛅</span>;
      case 'light rain':
        return <span className="text-4xl">🌦️</span>;
      case 'heavy rain':
        return <span className="text-4xl">🌧️</span>;
      default:
        return <MdWbSunny className="text-yellow-500 text-4xl" />;
    }
  };
  
  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 600);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* Header with location selector */}
      <div className="bg-gradient-to-r from-primary to-primary-dark p-4 text-white">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <MdLocationOn className="mr-1" />
            <h3 className="font-medium">Climate Conditions</h3>
          </div>
          <button 
            onClick={handleRefresh} 
            className="p-1 hover:bg-white/20 rounded-full transition-colors"
            aria-label="Refresh weather data"
          >
            <MdRefresh className={`${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
        
        <div className="flex mt-2 space-x-2">
          {locations.map((location, index) => (
            <button
              key={location.id}
              onClick={() => setActiveLocation(index)}
              className={`px-3 py-1 text-xs rounded-full transition-colors ${
                activeLocation === index 
                  ? 'bg-white text-primary' 
                  : 'bg-white/20 hover:bg-white/30'
              }`}
            >
              {location.name}
            </button>
          ))}
        </div>
      </div>
      
      {/* Weather content */}
      <div className="p-4">
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-gray-200 rounded w-1/3"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-12 bg-gray-200 rounded"></div>
          </div>
        ) : weatherData ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                {getWeatherIcon(weatherData.condition)}
                <div className="ml-3">
                  <div className="text-3xl font-bold">{weatherData.temperature}°C</div>
                  <div className="text-text-light">{weatherData.condition}</div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-sm text-text-light">{locations[activeLocation].name}</div>
                <div className="text-xs text-text-light">{locations[activeLocation].region}</div>
                <div className="text-xs text-text-light mt-1">
                  <MdCalendarMonth className="inline mr-1" />
                  {new Date().toLocaleDateString()}
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-background rounded-lg p-3 text-center">
                <div className="flex justify-center text-info mb-1">
                  <MdOutlineWaterDrop className="text-xl" />
                </div>
                <div className="text-sm font-medium">{weatherData.humidity}%</div>
                <div className="text-xs text-text-light">Humidity</div>
              </div>
              
              <div className="bg-background rounded-lg p-3 text-center">
                <div className="flex justify-center text-primary mb-1">
                  <MdAir className="text-xl" />
                </div>
                <div className="text-sm font-medium">{weatherData.windSpeed} m/s</div>
                <div className="text-xs text-text-light">Wind</div>
              </div>
              
              <div className="bg-background rounded-lg p-3 text-center">
                <div className="flex justify-center text-info mb-1">
                  <span className="text-lg">💧</span>
                </div>
                <div className="text-sm font-medium">{weatherData.precipitation}%</div>
                <div className="text-xs text-text-light">Precip.</div>
              </div>
            </div>
            
            {/* Climate trends */}
            <div className="border-t border-border pt-3">
              <div className="text-xs text-text-light mb-2">Climate Trends (30 Days)</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex justify-between items-center p-2 bg-background/50 rounded">
                  <span className="text-xs">Temperature</span>
                  <div className={`flex items-center text-xs font-medium ${
                    weatherData.temperatureTrend > 0 ? 'text-error' : 'text-info'
                  }`}>
                    {weatherData.temperatureTrend > 0 ? (
                      <MdTrendingUp className="mr-1" />
                    ) : (
                      <MdTrendingDown className="mr-1" />
                    )}
                    {Math.abs(weatherData.temperatureTrend).toFixed(1)}°C
                  </div>
                </div>
                
                <div className="flex justify-between items-center p-2 bg-background/50 rounded">
                  <span className="text-xs">Humidity</span>
                  <div className={`flex items-center text-xs font-medium ${
                    weatherData.humidityTrend > 0 ? 'text-info' : 'text-warning'
                  }`}>
                    {weatherData.humidityTrend > 0 ? (
                      <MdTrendingUp className="mr-1" />
                    ) : (
                      <MdTrendingDown className="mr-1" />
                    )}
                    {Math.abs(weatherData.humidityTrend).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-6 text-text-light">
            No weather data available
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherWidget; 