import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import './features.css';

const Reports = () => {
  const [formData, setFormData] = useState({
    type: '',
    severity: 'medium',
    description: '',
    location: null,
    images: []
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  // Center on Goma, DRC
  const mapCenter = [-1.6734, 29.2386];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    // In a real app, this would handle file uploads
    // For demo, we'll just store the file names
    const files = Array.from(e.target.files);
    setFormData(prev => ({
      ...prev,
      images: files.map(file => file.name)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.location) {
      setError('Please select a location on the map');
      return;
    }
    
    if (!formData.type) {
      setError('Please select a threat type');
      return;
    }
    
    if (!formData.description) {
      setError('Please provide a description');
      return;
    }
    
    setSubmitting(true);
    setError(null);
    
    try {
      // In a real app, this would be an API call
      // await axios.post('/api/reports', formData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSubmitted(true);
      setSubmitting(false);
      
      // Reset form
      setFormData({
        type: '',
        severity: 'medium',
        description: '',
        location: null,
        images: []
      });
    } catch (err) {
      console.error('Error submitting report:', err);
      setError('Failed to submit report. Please try again.');
      setSubmitting(false);
    }
  };

  // Component to handle map clicks
  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        setFormData(prev => ({
          ...prev,
          location: { lat: e.latlng.lat, lng: e.latlng.lng }
        }));
      }
    });

    return formData.location ? (
      <Marker position={[formData.location.lat, formData.location.lng]} />
    ) : null;
  };

  return (
    <div className="reports-page">
      <div className="reports-header">
        <h1>Report Environmental Threats</h1>
        <p>Help protect ecosystems by reporting environmental threats you observe</p>
      </div>

      {submitted ? (
        <div className="submission-success">
          <div className="success-icon">✅</div>
          <h2>Thank You!</h2>
          <p>Your report has been submitted successfully.</p>
          <p>Our team will review it and take appropriate action.</p>
          <button 
            className="new-report-button"
            onClick={() => setSubmitted(false)}
          >
            Submit Another Report
          </button>
        </div>
      ) : (
        <div className="report-form-container">
          <form className="report-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="type">Threat Type *</label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                required
              >
                <option value="">Select a threat type</option>
                <option value="fire">Fire</option>
                <option value="deforestation">Deforestation</option>
                <option value="drought">Drought</option>
                <option value="pollution">Pollution</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="severity">Severity</label>
              <div className="severity-options">
                <label className="severity-option">
                  <input
                    type="radio"
                    name="severity"
                    value="low"
                    checked={formData.severity === 'low'}
                    onChange={handleInputChange}
                  />
                  <span>Low</span>
                </label>
                <label className="severity-option">
                  <input
                    type="radio"
                    name="severity"
                    value="medium"
                    checked={formData.severity === 'medium'}
                    onChange={handleInputChange}
                  />
                  <span>Medium</span>
                </label>
                <label className="severity-option">
                  <input
                    type="radio"
                    name="severity"
                    value="high"
                    checked={formData.severity === 'high'}
                    onChange={handleInputChange}
                  />
                  <span>High</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe what you observed..."
                rows={4}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="images">Upload Images (optional)</label>
              <input
                type="file"
                id="images"
                name="images"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
              />
              {formData.images.length > 0 && (
                <div className="image-preview">
                  <p>{formData.images.length} file(s) selected</p>
                </div>
              )}
            </div>

            <div className="form-group map-selection">
              <label>Select Location on Map *</label>
              <div className="map-container">
                <MapContainer 
                  center={mapCenter} 
                  zoom={10} 
                  style={{ height: '300px', width: '100%' }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <LocationMarker />
                </MapContainer>
              </div>
              {formData.location && (
                <p className="location-info">
                  Selected: {formData.location.lat.toFixed(4)}, {formData.location.lng.toFixed(4)}
                </p>
              )}
            </div>

            {error && <div className="form-error">{error}</div>}

            <div className="form-actions">
              <button 
                type="submit" 
                className="submit-button"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>

          <div className="report-guidelines">
            <h3>Reporting Guidelines</h3>
            <ul>
              <li>Be as specific as possible in your description</li>
              <li>Include the date and time of your observation</li>
              <li>Upload images if available to help with verification</li>
              <li>Select the precise location on the map</li>
              <li>Provide contact information if you're willing to be contacted for more details</li>
            </ul>
            <p>Your reports help us protect ecosystems and respond to threats quickly.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports; 