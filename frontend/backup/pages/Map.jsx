import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, LayersControl, GeoJSON } from 'react-leaflet';
import axios from 'axios';
import L from 'leaflet';
import './pages.css';

// Fix for default marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Custom icons for different alert types
const alertIcons = {
  fire: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  }),
  deforestation: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  })
};

const Map = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Center on Goma, DRC
  const mapCenter = [-1.6734, 29.2386];

  useEffect(() => {
    // Fetch alerts from the API
    const fetchAlerts = async () => {
      try {
        const response = await axios.get('/api/alerts');
        setAlerts(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching alerts:', err);
        setError('Failed to load environmental alerts');
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  // Mock protected area GeoJSON
  const protectedArea = {
    type: "Feature",
    properties: {
      name: "Virunga National Park",
      description: "Africa's oldest national park and a UNESCO World Heritage Site"
    },
    geometry: {
      type: "Polygon",
      coordinates: [[
        [29.1386, -1.5734],
        [29.3386, -1.5734],
        [29.3386, -1.7734],
        [29.1386, -1.7734],
        [29.1386, -1.5734]
      ]]
    }
  };

  const protectedAreaStyle = {
    fillColor: '#4CAF50',
    weight: 2,
    opacity: 1,
    color: '#388E3C',
    fillOpacity: 0.3
  };

  if (loading) {
    return <div className="map-loading">Loading map data...</div>;
  }

  if (error) {
    return <div className="map-error">{error}</div>;
  }

  return (
    <div className="map-page">
      <div className="map-header">
        <h1>Interactive Ecosystem Map</h1>
        <p>Explore protected areas and environmental alerts</p>
      </div>

      <div className="map-controls">
        <div className="map-layers">
          <h3>Map Layers</h3>
          <div className="layer-toggles">
            <label className="layer-toggle">
              <input type="checkbox" checked readOnly />
              <span className="layer-name">Protected Areas</span>
            </label>
            <label className="layer-toggle">
              <input type="checkbox" checked readOnly />
              <span className="layer-name">Environmental Alerts</span>
            </label>
            <label className="layer-toggle">
              <input type="checkbox" checked readOnly />
              <span className="layer-name">Water Bodies</span>
            </label>
          </div>
        </div>
      </div>

      <MapContainer center={mapCenter} zoom={10} style={{ height: '70vh', width: '100%' }}>
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="OpenStreetMap">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          
          <LayersControl.BaseLayer name="Satellite">
            <TileLayer
              attribution='&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </LayersControl.BaseLayer>
        </LayersControl>
        
        {/* Welcome marker */}
        <Marker position={mapCenter}>
          <Popup>
            <strong>Welcome to TevaGuard!</strong><br />
            This map is centered on Virunga National Park near Goma, DRC.<br />
            One of Africa's most biodiverse protected areas.
          </Popup>
        </Marker>

        {/* Protected area polygon */}
        <GeoJSON 
          data={protectedArea} 
          style={protectedAreaStyle}
          onEachFeature={(feature, layer) => {
            layer.bindPopup(`
              <strong>${feature.properties.name}</strong><br />
              ${feature.properties.description}
            `);
          }}
        />

        {/* Alert markers */}
        {alerts.map((alert) => (
          <Marker 
            key={alert.id} 
            position={[alert.location.lat, alert.location.lng]}
            icon={alertIcons[alert.type] || new L.Icon.Default()}
          >
            <Popup>
              <strong>{alert.type.toUpperCase()}</strong><br />
              <span className={`alert-severity-${alert.severity}`}>
                Severity: {alert.severity}
              </span><br />
              {alert.description}<br />
              <small>Reported: {new Date(alert.timestamp).toLocaleString()}</small>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="map-legend">
        <h3>Map Legend</h3>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#4CAF50', opacity: 0.3 }}></div>
          <span>Protected Areas</span>
        </div>
        <div className="legend-item">
          <div className="legend-marker" style={{ backgroundColor: '#f44336' }}></div>
          <span>Fire Alert</span>
        </div>
        <div className="legend-item">
          <div className="legend-marker" style={{ backgroundColor: '#ff9800' }}></div>
          <span>Deforestation Alert</span>
        </div>
      </div>
    </div>
  );
};

export default Map; 