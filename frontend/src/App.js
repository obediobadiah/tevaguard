import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import L from 'leaflet';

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

function App() {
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

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1 className="app-title">🌿 TevaGuard</h1>
          <p className="app-tagline">Defending Nature Through Open Data</p>
        </div>
      </header>

      <MapContainer center={mapCenter} zoom={10} style={{ height: '100vh', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Welcome marker */}
        <Marker position={mapCenter}>
          <Popup>
            <strong>Welcome to TevaGuard!</strong><br />
            This map is centered on Virunga National Park near Goma, DRC.<br />
            One of Africa's most biodiverse protected areas.
          </Popup>
        </Marker>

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

      {/* Alert panel */}
      <div className="alert-panel">
        <h3>Environmental Alerts</h3>
        {loading ? (
          <p>Loading alerts...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <div>
            {alerts.map((alert) => (
              <div key={alert.id} className="alert-item">
                <strong>{alert.type.toUpperCase()}</strong>
                <div className={`alert-severity-${alert.severity}`}>
                  Severity: {alert.severity}
                </div>
                <div>{alert.description}</div>
                <small>{new Date(alert.timestamp).toLocaleString()}</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App; 