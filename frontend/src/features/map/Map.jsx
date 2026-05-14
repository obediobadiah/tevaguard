import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, WMSTileLayer, Marker, Popup, GeoJSON, useMap, Circle, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MdLayers,
  MdWarning,
  MdWater,
  MdLocalFireDepartment,
  MdZoomOutMap,
  MdSearch,
  MdClose,
  MdOutlineMyLocation,
  MdOutlineShare,
  MdDownload,
  MdOutlineAnalytics,
  MdOutlineSettings,
  MdChevronRight,
  MdChevronLeft,
  MdAdd,
  MdRemove,
  MdOutlineRefresh,
  MdInfoOutline,
  MdSatelliteAlt,
  MdTerrain,
  MdMap as MdMapIcon,
  MdOutlineForest,
  MdSailing,
  MdConstruction,
  MdCheckCircle,
  MdAccessTime,
  MdShare,
  MdOutlineDirectionsCar,
  MdPublic,
  MdAnchor,
  MdPets,
  MdOutlineEco
} from 'react-icons/md';
import { alertAPI, protectedAreaAPI, mapAPI, geographyAPI } from '../../utils/api';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';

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
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  }),
  deforestation: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  }),
  pollution: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  }),
  mining: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-violet.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  }),
  fishing: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  }),
  inland_fishing_risk: new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [12, 20], iconAnchor: [6, 20], popupAnchor: [1, -17], shadowSize: [20, 20]
  })
};

function LocateControl() {
  const map = useMap();
  const handleLocate = () => map.locate({ setView: true, maxZoom: 16 });
  return (
    <div className="leaflet-bottom leaflet-right mb-8 mr-4 md:mr-8" style={{ zIndex: 999 }}>
      <button
        className="w-14 h-14 bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl flex items-center justify-center hover:bg-white hover:scale-110 active:scale-95 transition-all text-primary border border-white/50"
        onClick={handleLocate}
        title="Locate me"
      >
        <MdOutlineMyLocation className="text-3xl" />
      </button>
    </div>
  );
}

// Fix for Leaflet size issues in flex/dynamic containers
function MapInvalidator() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 500);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

function MapEvents({ setMapBounds }) {
  const map = useMap();

  useEffect(() => {
    const handleMove = () => {
      setMapBounds(map.getBounds());
    };

    map.on('moveend', handleMove);
    map.on('zoomend', handleMove);

    // Set initial bounds
    setMapBounds(map.getBounds());

    return () => {
      map.off('moveend', handleMove);
      map.off('zoomend', handleMove);
    };
  }, [map, setMapBounds]);

  return null;
}

const FastAlertMarkers = ({ alerts, selectedAlert, setSelectedAlert, mapBounds, setIsRendering }) => {
  const map = useMap();
  const layerGroupRef = useRef(null);

  // Initialization & Cleanup of the Layer Group
  useEffect(() => {
    if (!layerGroupRef.current) {
      layerGroupRef.current = L.layerGroup().addTo(map);
    }
    return () => {
      if (layerGroupRef.current) {
        layerGroupRef.current.clearLayers();
        map.removeLayer(layerGroupRef.current);
        layerGroupRef.current = null;
      }
    };
  }, [map]);

  // Render loop to update markers when alerts or bounds change
  useEffect(() => {
    const layerGroup = layerGroupRef.current;
    if (!layerGroup || !map || !Array.isArray(alerts)) return;

    layerGroup.clearLayers();
    if (setIsRendering) setIsRendering(true);

    const typeColorHexMap = {
      fire: { high: '#dc2626', medium: '#f87171', low: '#fca5a5' },
      deforestation: { high: '#047857', medium: '#10b981', low: '#6ee7b7' },
      pollution: { high: '#0e7490', medium: '#06b6d4', low: '#67e8f9' },
      fishing: { high: '#1d4ed8', medium: '#3b82f6', low: '#93c5fd' },
      inland_fishing_risk: { high: '#0369a1', medium: '#0ea5e9', low: '#7dd3fc' },
      mining: { high: '#b45309', medium: '#f59e0b', low: '#fcd34d' },
    };

    const buffer = 0.05;

    // Optimize: Pre-calculate bounds values to avoid calling methods inside the loop
    const bounds = mapBounds;
    const south = bounds ? bounds.getSouth() - buffer : -90;
    const north = bounds ? bounds.getNorth() + buffer : 90;
    const west = bounds ? bounds.getWest() - buffer : -180;
    const east = bounds ? bounds.getEast() + buffer : 180;

    if (setIsRendering) setIsRendering(true);

    // Synchronous loop to render all markers at once as requested
    for (let i = 0; i < alerts.length; i++) {
      const alert = alerts[i];
      if (!alert) continue;

      const lat = parseFloat(alert.latitude);
      const lng = parseFloat(alert.longitude);

      // Safety check for valid coordinates
      if (isNaN(lat) || isNaN(lng)) continue;

      // Spatial filtering
      if (lat < south || lat > north || lng < west || lng > east) continue;

      const typeColors = typeColorHexMap[alert.type] || { high: '#475569', medium: '#94a3b8', low: '#cbd5e1' };
      const color = typeColors[alert.severity] || typeColors.medium;
      const isSelected = selectedAlert?.id === alert.id;

      const marker = L.circleMarker([lat, lng], {
        radius: isSelected ? 6 : 3,
        fillColor: color,
        fillOpacity: 0.8,
        color: isSelected ? '#ffffff' : color,
        weight: isSelected ? 3 : 1,
      });

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        setSelectedAlert(alert);
      });

      layerGroup.addLayer(marker);
    }

    if (setIsRendering) setIsRendering(false);

    return () => {
      if (setIsRendering) setIsRendering(false);
    };
  }, [alerts, selectedAlert, mapBounds, map, setSelectedAlert, setIsRendering]);

  return null;
};

const Map = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const lang = i18n.language || 'en';

  const getTranslated = (val, langCode = window?.localStorage?.getItem('i18nextLng')?.split('-')[0] || 'en') => {
    if (!val || val === 'null' || val === 'undefined') return '';
    if (typeof val === 'string') {
      if (val === '{"en": "", "fr": ""}' || val === '{"en":"","fr":""}') return '';
      try {
        const parsed = JSON.parse(val);
        if (!parsed) return '';
        if (typeof parsed === 'object') {
          const translated = parsed[langCode] || parsed['en'] || Object.values(parsed)[0];
          return (translated && translated.trim && translated.trim() !== '') ? translated : '';
        }
        return parsed;
      } catch (e) {
        return val.trim() !== '' ? val : '';
      }
    }
    if (typeof val === 'object') {
      const translated = val[langCode] || val['en'] || Object.values(val)[0];
      return (translated && translated.trim && translated.trim() !== '') ? translated : '';
    }
    return val;
  };

  const { currentUser, userCountry } = useAuth();
  const { showToast } = useToast();
  const role = currentUser?.role || 'observer';
  const isAdmin = role === 'admin';
  const isObserver = role === 'observer';

  const [activeCountry, setActiveCountry] = useState(null);
  const [availableProvinces, setAvailableProvinces] = useState([]);
  const [countryGeoJSON, setCountryGeoJSON] = useState(null);
  const [selectedProvinceObj, setSelectedProvinceObj] = useState(null);

  const [showAreaModal, setShowAreaModal] = useState(false);
  const [editingArea, setEditingArea] = useState(null);
  const [areaFormData, setAreaFormData] = useState({
    name: '', description: '', status: 'Stable', biodiversity_level: 'Medium',
    ecosystem_types: '', area_size: 0, area_unit: 'km²', established_year: new Date().getFullYear(),
    boundaries: ''
  });

  const handleEditArea = (area) => {
    setEditingArea(area);
    setAreaFormData({
      name: area.properties.name || '',
      description: area.properties.description || '',
      status: area.properties.status || 'Stable',
      biodiversity_level: area.properties.biodiversity_level || 'Medium',
      ecosystem_types: area.properties.ecosystem_types || '',
      area_size: area.properties.area || 0,
      area_unit: area.properties.area_unit || 'km²',
      established_year: area.properties.establishment_year || new Date().getFullYear(),
      boundaries: JSON.stringify(area.geometry, null, 2)
    });
    setShowAreaModal(true);
  };

  const handleDeleteArea = async (id) => {
    if (!window.confirm(t('map_page.delete_area_confirm', "Delete this protected area? This action cannot be reversed."))) return;
    try {
      await protectedAreaAPI.deleteProtectedArea(id);
      setSelectedArea(null);
      const geoJSONResponse = await protectedAreaAPI.getGeoJSON();
      setProtectedAreasGeoJSON(geoJSONResponse.data);
      showToast("success", t('map_page.area_removed_success', "Protected area removed successfully."));
    } catch (err) {
      console.error(err);
      showToast("error", t('map_page.area_remove_error', "Could not remove area."));
    }
  };

  const handleSaveArea = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...areaFormData };
      if (payload.boundaries) payload.boundaries = JSON.parse(payload.boundaries);
      else payload.boundaries = null;

      if (editingArea) {
        await protectedAreaAPI.updateProtectedArea(editingArea.properties.id, payload);
        showToast("success", t('map_page.area_updated_success', "Protected area updated."));
      } else {
        await protectedAreaAPI.createProtectedArea(payload);
        showToast("success", t('map_page.area_created_success', "New protected area created."));
      }
      setShowAreaModal(false);
      setEditingArea(null);
      const geoJSONResponse = await protectedAreaAPI.getGeoJSON();
      setProtectedAreasGeoJSON(geoJSONResponse.data);
    } catch (err) {
      console.error(err);
      showToast("error", t('map_page.area_update_failed', "Update failed: Please check the area coordinates."));
    }
  };

  // Indicator Component for alerting
  const SelectedPulse = ({ alert }) => {
    const pulseColors = {
      high: '#ef4444', // Red-500
      medium: '#f59e0b', // Amber-500
      low: '#3b82f6' // Blue-500
    };

    return (
      <>
        <Circle
          center={[alert.latitude, alert.longitude]}
          pathOptions={{
            fillColor: pulseColors[alert.severity] || '#ffffff',
            fillOpacity: 0.9,
            color: 'white',
            weight: 2
          }}
          radius={50}
        />
        <Circle
          center={[alert.location.lat, alert.location.lng]}
          pathOptions={{
            fillColor: pulseColors[alert.severity] || '#ffffff',
            fillOpacity: 0.2,
            color: pulseColors[alert.severity] || '#ffffff',
            weight: 1,
            className: 'animate-pulse'
          }}
          radius={500}
        />
      </>
    );
  };

  const [alerts, setAlerts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [protectedAreasGeoJSON, setProtectedAreasGeoJSON] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('layers');
  const [showSidebar, setShowSidebar] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [selectedArea, setSelectedArea] = useState(null);
  const [mapType, setMapType] = useState('streets');
  const [mapBounds, setMapBounds] = useState(null);
  const mapRef = useRef(null);
  const mapContainerRef = useRef(null);

  const handleDownloadMap = async () => {
    try {
      showToast('info', t('map_page.capturing_map', 'Capturing map...'));
      const mapEl = mapContainerRef.current;
      if (!mapEl) return;

      const rect = mapEl.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      const scale = 2;

      // Create final output canvas
      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = W * scale;
      finalCanvas.height = H * scale;
      const ctx = finalCanvas.getContext('2d');

      // ---- Step 1: Draw tile images from the tile pane ----
      const tileImgs = mapEl.querySelectorAll('.leaflet-tile-pane img.leaflet-tile');
      const tilePromises = Array.from(tileImgs).map(img => new Promise(resolve => {
        const tileRect = img.getBoundingClientRect();
        const x = (tileRect.left - rect.left) * scale;
        const y = (tileRect.top - rect.top) * scale;
        const w = tileRect.width * scale;
        const h = tileRect.height * scale;

        const src = img.src;
        if (!src) return resolve();

        const tempImg = new Image();
        tempImg.crossOrigin = 'anonymous';
        tempImg.onload = () => { ctx.drawImage(tempImg, x, y, w, h); resolve(); };
        tempImg.onerror = () => {
          // Fallback: try without crossOrigin (Google tiles block CORS)
          const img2 = new Image();
          img2.onload = () => { try { ctx.drawImage(img2, x, y, w, h); } catch (e) { } resolve(); };
          img2.onerror = () => resolve();
          img2.src = src;
        };
        tempImg.src = src;
      }));

      await Promise.all(tilePromises);

      // ---- Step 1.5: Draw Leaflet Canvas Overlay (Markers/Vectors when preferCanvas is true) ----
      const overlayCanvas = mapEl.querySelector('.leaflet-overlay-pane canvas');
      if (overlayCanvas) {
        ctx.drawImage(overlayCanvas, 0, 0, W * scale, H * scale);
      }

      // ---- Step 2: Draw SVG overlays (province/country boundaries) ----
      const svgs = mapEl.querySelectorAll('.leaflet-overlay-pane svg');
      const svgPromises = Array.from(svgs).map(svg => new Promise(resolve => {
        const svgRect = svg.getBoundingClientRect();
        const x = (svgRect.left - rect.left) * scale;
        const y = (svgRect.top - rect.top) * scale;
        const w = svgRect.width * scale;
        const h = svgRect.height * scale;

        const svgData = new XMLSerializer().serializeToString(svg);
        const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => { ctx.drawImage(img, x, y, w, h); URL.revokeObjectURL(url); resolve(); };
        img.onerror = () => { URL.revokeObjectURL(url); resolve(); };
        img.src = url;
      }));

      await Promise.all(svgPromises);

      // ---- Step 3: Draw Leaflet marker div icons ----
      const markers = mapEl.querySelectorAll('.leaflet-marker-pane .leaflet-marker-icon');
      const markerPromises = Array.from(markers).map(marker => new Promise(resolve => {
        const mRect = marker.getBoundingClientRect();
        const x = (mRect.left - rect.left) * scale;
        const y = (mRect.top - rect.top) * scale;
        const w = mRect.width * scale;
        const h = mRect.height * scale;

        // Marker is typically an img or a div with SVG innerHTML
        const img = marker.querySelector('img');
        if (img) {
          const tempImg = new Image();
          tempImg.crossOrigin = 'anonymous';
          tempImg.onload = () => { ctx.drawImage(tempImg, x, y, w, h); resolve(); };
          tempImg.onerror = () => resolve();
          tempImg.src = img.src;
          return;
        }
        // SVG marker icon (custom divIcon with SVG)
        const svgEl = marker.querySelector('svg');
        if (svgEl) {
          const svgData = new XMLSerializer().serializeToString(svgEl);
          const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const tempImg = new Image();
          tempImg.onload = () => { ctx.drawImage(tempImg, x, y, w, h); URL.revokeObjectURL(url); resolve(); };
          tempImg.onerror = () => { URL.revokeObjectURL(url); resolve(); };
          tempImg.src = url;
          return;
        }
        resolve();
      }));

      await Promise.all(markerPromises);

      // ---- Step 4: Add TevaGuard watermark overlay ----
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, finalCanvas.height - 36 * scale, finalCanvas.width, 36 * scale);
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${11 * scale}px "Segoe UI", Arial, sans-serif`;
      ctx.letterSpacing = '0.1em';
      ctx.fillText('TevaGuard Environmental Intelligence Platform', 16 * scale, finalCanvas.height - 14 * scale);
      ctx.textAlign = 'right';
      ctx.fillText(new Date().toLocaleDateString(), finalCanvas.width - 16 * scale, finalCanvas.height - 14 * scale);

      const link = document.createElement('a');
      link.download = `tevaguard-map-${Date.now()}.png`;
      link.href = finalCanvas.toDataURL('image/png');
      link.click();
      showToast('success', t('map_page.download_success', 'Map downloaded successfully!'));
    } catch (err) {
      console.error('Map capture error:', err);
      showToast('error', t('map_page.download_error', 'Failed to capture map. Please try again.'));
    }
  };

  const handleShareMap = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      showToast('success', t('map_page.link_copied', 'Map link copied to clipboard!'));
    }).catch(() => {
      // Fallback for browsers without clipboard API
      const el = document.createElement('textarea');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      showToast('success', t('map_page.link_copied', 'Map link copied to clipboard!'));
    });
  };

  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });

  const handleStartDrag = (e) => {
    if (e.target.closest('button')) return;
    const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;

    setIsDragging(true);
    dragStartPos.current = {
      x: clientX - dragOffset.x,
      y: clientY - dragOffset.y
    };
  };

  useEffect(() => {
    const handleDragMove = (e) => {
      if (!isDragging) return;
      if (e.type === 'touchmove') e.preventDefault();

      const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
      const clientY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;

      setDragOffset({
        x: clientX - dragStartPos.current.x,
        y: clientY - dragStartPos.current.y
      });
    };
    const handleDragUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragUp);
      window.addEventListener('touchmove', handleDragMove, { passive: false });
      window.addEventListener('touchend', handleDragUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragUp);
      window.removeEventListener('touchmove', handleDragMove);
      window.removeEventListener('touchend', handleDragUp);
    };
  }, [isDragging]);

  useEffect(() => {
    if (!selectedAlert && !selectedArea) {
      setDragOffset({ x: 0, y: 0 });
    }
  }, [selectedAlert, selectedArea]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterArea, setFilterArea] = useState('all');
  const [filterProvince, setFilterProvince] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [dateRangePreset, setDateRangePreset] = useState('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [filteredAlerts, setFilteredAlerts] = useState([]);
  const [provincesGeoJSON, setProvincesGeoJSON] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [alertIntelligenceTypes, setAlertIntelligenceTypes] = useState([
    { id: 'fire', name: 'Fires', active: true, icon: <MdLocalFireDepartment className="text-error" /> },
    { id: 'deforestation', name: 'Forest Loss', active: true, icon: <MdOutlineForest className="text-warning" /> },
    { id: 'pollution', name: 'Pollution', active: true, icon: <MdWater className="text-info" /> },
    { id: 'mining', name: 'Mining', active: true, icon: <MdConstruction className="text-secondary" /> },
    { id: 'inland_fishing_risk', name: 'Inland Fishing', active: true, icon: <MdAnchor className="text-purple-500" /> },
    { id: 'fishing', name: 'Coastal Fishing', active: true, icon: <MdAnchor className="text-sky-500" /> },
  ]);

  const alertStatuses = [
    { id: 'all', label: 'All Status' },
    { id: 'active', label: 'Active' },
    { id: 'investigating', label: 'Checking' },
    { id: 'confirmed', label: 'Verified' },
    { id: 'resolved', label: 'Resolved' }
  ];

  // Default fallback center (Africa central)
  const fallbackCenter = [1.6508, 11.5571];
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (alerts.length > 0) setIsRefreshing(true);
        else setLoading(true);

        // Map always fetches ALL markers (unlimited) — sidebar list remains paginated separately
        const mapParams = {};
        if (userCountry?.id && !isAdmin) mapParams.country_id = userCountry.id;

        // Fetch alerts (unlimited for markers), protected areas, and province list in parallel
        const [alertsResponse, geoJSONResponse, provincesListResponse] = await Promise.all([
          alertAPI.getAlertsForMap(mapParams),
          protectedAreaAPI.getGeoJSON(isAdmin ? {} : { country_id: userCountry?.id }),
          geographyAPI.getProvinces(isAdmin ? null : userCountry?.id)
        ]);

        // If user has a country, try to find it in the global list to get its coords and ISO code
        if (userCountry?.id) {
          try {
            const countryDetails = await geographyAPI.getCountry(userCountry.id);
            const countryData = countryDetails.data;
            setActiveCountry(countryData);

            if (mapRef.current && countryData) {
              mapRef.current.setView([countryData.latitude, countryData.longitude], 6);
            }

            // Fetch national boundary GeoJSON if ISO code is available
            if (countryData.iso_code) {
              const iso = countryData.iso_code.toUpperCase();

              // ADM0: National Boundary
              fetch(`https://raw.githubusercontent.com/johan/world.geo.json/master/countries/${iso}.geo.json`)
                .then(res => res.ok ? res.json() : null)
                .then(data => setCountryGeoJSON(data))
                .catch(() => setCountryGeoJSON(null));

              // ADM1: Provincial Boundaries (geoBoundaries)
              fetch(`https://raw.githubusercontent.com/wmgeolab/geoBoundaries/main/releaseData/gbOpen/${iso}/ADM1/geoBoundaries-${iso}-ADM1.geojson`)
                .then(res => res.ok ? res.json() : null)
                .then(data => setProvincesGeoJSON(data))
                .catch(() => setProvincesGeoJSON(null));
            } else {
              setCountryGeoJSON(null);
              setProvincesGeoJSON(null);
            }
          } catch (e) { /* ignore */ }
        }

        // Handle Provinces list for filtering
        setAvailableProvinces(provincesListResponse.data || []);

        const alertItems = alertsResponse.data?.items || alertsResponse.data || [];
        const sortedAlerts = [...alertItems]
          .map(alert => ({
            ...alert,
            location: {
              lat: alert.latitude || 0,
              lng: alert.longitude || 0
            }
          }))
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        setAlerts(sortedAlerts);
        setFilteredAlerts(sortedAlerts);
        setTotalCount(alertsResponse.data?.total_count || sortedAlerts.length);

        const dbGeoJSON = geoJSONResponse.data || { type: "FeatureCollection", features: [] };
        setProtectedAreasGeoJSON(dbGeoJSON);
        setLoading(false);
        setIsRefreshing(false);
      } catch (err) {
        console.error('Error fetching map data:', err);
        setError('Failed to load data from the network');
        setLoading(false);
        setIsRefreshing(false);
      }
    };
    fetchData();
  }, [userCountry?.id]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const targetAlertId = params.get('alert_id');
    if (targetAlertId && alerts.length > 0) {
      const found = alerts.find(a => String(a.id) === targetAlertId);
      if (found) {
        setSelectedAlert(found);
        setSelectedArea(null);
        if (mapRef.current) {
          mapRef.current.setView([found.latitude || found.location?.lat, found.longitude || found.location?.lng], 14);
        }
      }
    }
  }, [location.search, alerts]);

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const activeIssues = alertIntelligenceTypes.filter(t => t.active).map(t => t.id);
    const filtered = alerts.filter(alert => {
      // Translated content for matching
      const alertRegionVal = getTranslated(alert.region, lang).toLowerCase();
      const alertLocationVal = getTranslated(alert.location_name, lang).toLowerCase();
      const alertDescVal = getTranslated(alert.description, lang).toLowerCase();

      const regionMatch = alertRegionVal.includes(term) || alertLocationVal.includes(term);
      const descriptionMatch = alertDescVal.includes(term);

      const typeMatch = (filterType === 'all' || alert.type === filterType) && activeIssues.includes(alert.type);
      const statusMatch = filterStatus === 'all' || alert.status === filterStatus;
      const severityMatch = filterSeverity === 'all' || alert.severity === filterSeverity;
      const areaMatch = filterArea === 'all' || (alert.region || alert.location_name || '').toLowerCase().includes(filterArea.toLowerCase());

      // Robust Province Matching
      const targetProvince = filterProvince.toLowerCase();

      const provinceMatch = filterProvince === 'all' ||
        alertRegionVal.includes(targetProvince) ||
        alertLocationVal.includes(targetProvince);

      // Handle array or single string for ecosystem types
      let ecoMatch = true;
      if (alert.ecosystem_type) {
        ecoMatch = activeIssues.includes(alert.ecosystem_type.toLowerCase());
      } else if (alert.ecosystem_types) {
        const types = alert.ecosystem_types.split(',').map(t => t.trim().toLowerCase());
        ecoMatch = types.some(t => activeIssues.includes(t));
      }

      let matchesDateTime = true;
      if (dateRangePreset !== 'all') {
        const alertDateObj = new Date(alert.timestamp || alert.created_at);
        const now = new Date();
        if (dateRangePreset === 'today') {
          matchesDateTime = alertDateObj.toDateString() === now.toDateString();
        } else if (dateRangePreset === '24h') {
          matchesDateTime = (now - alertDateObj) <= 24 * 60 * 60 * 1000;
        } else if (dateRangePreset === '7d') {
          matchesDateTime = (now - alertDateObj) <= 7 * 24 * 60 * 60 * 1000;
        } else if (dateRangePreset === 'month') {
          matchesDateTime = alertDateObj.getMonth() === now.getMonth() && alertDateObj.getFullYear() === now.getFullYear();
        } else if (dateRangePreset === 'year') {
          matchesDateTime = alertDateObj.getFullYear() === now.getFullYear();
        } else if (dateRangePreset === 'custom') {
          if (customStartDate) {
            matchesDateTime = matchesDateTime && alertDateObj >= new Date(customStartDate);
          }
          if (customEndDate) {
            const endDay = new Date(customEndDate);
            endDay.setHours(23, 59, 59, 999);
            matchesDateTime = matchesDateTime && alertDateObj <= endDay;
          }
        }
      }

      return (regionMatch || descriptionMatch) && typeMatch && statusMatch && severityMatch && areaMatch && provinceMatch && ecoMatch && matchesDateTime;
    });
    setFilteredAlerts(filtered);
  }, [alerts, searchTerm, filterType, filterStatus, filterSeverity, filterArea, filterProvince, dateRangePreset, customStartDate, customEndDate, alertIntelligenceTypes, lang]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterStatus, filterSeverity, filterArea, filterProvince, dateRangePreset, customStartDate, customEndDate]);

  const totalPages = Math.ceil(filteredAlerts.length / itemsPerPage);
  const paginatedAlerts = filteredAlerts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const filteredGeoJSON = useMemo(() => {
    if (!protectedAreasGeoJSON) return null;
    return protectedAreasGeoJSON; // We don't filter the country boundary by alert type
  }, [protectedAreasGeoJSON]);

  const protectedAreaStyle = { fillColor: '#10b981', weight: 2, opacity: 1, color: '#059669', fillOpacity: 0.15 };

  const getAlertIcon = (type) => alertIcons[type] || alertIcons.fire;
  const getAlertTypeIcon = (type) => {
    switch (type) {
      case 'fire': return <MdLocalFireDepartment className="text-error" />;
      case 'deforestation': return <MdOutlineForest className="text-warning" />;
      case 'pollution': return <MdWater className="text-info" />;
      case 'fishing': return <MdWater className="text-info" />;
      case 'inland_fishing_risk': return <MdSailing className="text-sky-500" />;
      case 'mining': return <MdConstruction className="text-secondary" />;
      default: return <MdWarning className="text-primary" />;
    }
  };

  const getAlertTypeColor = (type) => {
    switch (type) {
      case 'fire': return 'bg-error';
      case 'deforestation': return 'bg-warning';
      case 'pollution': return 'bg-info';
      case 'fishing': return 'bg-infol';
      case 'inland_fishing_risk': return 'bg-sky-500';
      case 'mining': return 'bg-secondary';
      default: return 'bg-primary';
    }
  };

  // Color grouped by alert type (stays in the type's color family), shade varies by severity
  const getTypeAndSeverityColor = (type, severity) => {
    const typeColorMap = {
      // Fire: Red family
      fire: {
        high: 'bg-red-600',
        medium: 'bg-red-400',
        low: 'bg-red-200',
        default: 'bg-red-400'
      },
      // Deforestation: Green family
      deforestation: {
        high: 'bg-emerald-700',
        medium: 'bg-emerald-500',
        low: 'bg-emerald-300',
        default: 'bg-emerald-500'
      },
      // Pollution: Teal/Cyan family
      pollution: {
        high: 'bg-cyan-700',
        medium: 'bg-cyan-500',
        low: 'bg-cyan-300',
        default: 'bg-cyan-500'
      },
      // Fishing: Blue family
      fishing: {
        high: 'bg-blue-700',
        medium: 'bg-blue-500',
        low: 'bg-blue-300',
        default: 'bg-blue-500'
      },
      // Inland fishing risk: Sky/Light-blue family
      inland_fishing_risk: {
        high: 'bg-sky-700',
        medium: 'bg-sky-500',
        low: 'bg-sky-300',
        default: 'bg-sky-500'
      },
      // Mining: Amber/Orange family
      mining: {
        high: 'bg-amber-700',
        medium: 'bg-amber-500',
        low: 'bg-amber-300',
        default: 'bg-amber-500'
      },
    };
    const colorSet = typeColorMap[type] || {
      high: 'bg-slate-600',
      medium: 'bg-slate-400',
      low: 'bg-slate-300',
      default: 'bg-slate-400'
    };
    return colorSet[severity] || colorSet.default;
  };

  // Keep getSeverityColor as alias for backward compat (now delegates to type+severity)
  const getSeverityColor = (severity, type) => getTypeAndSeverityColor(type || 'fire', severity);

  const getStatusBadge = (status) => {
    const base = "px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border";
    switch (status) {
      case 'active': return <span className={`${base} bg-error/10 text-error border-error/10`}>{t('dashboard_sub.alert_status.active', 'Active')}</span>;
      case 'investigating': return <span className={`${base} bg-warning/10 text-warning border-warning/10`}>{t('dashboard_sub.alert_status.investigating', 'Checking')}</span>;
      case 'confirmed': return <span className={`${base} bg-info/10 text-info border-info/10`}>{t('dashboard_sub.alert_status.confirmed', 'Verified')}</span>;
      case 'resolved': return <span className={`${base} bg-success/10 text-success border-success/10`}>{t('dashboard_sub.alert_status.resolved', 'Resolved')}</span>;
      case 'monitoring': return <span className={`${base} bg-muted text-muted-foreground border-border/50`}>{t('dashboard_sub.alert_status.monitoring', 'Monitoring')}</span>;
      default: return <span className={`${base} bg-muted text-muted-foreground`}>{status}</span>;
    }
  };

  const getMapIcon = (type, color) => {
    let shapeHtml = '';
    // SVG shapes for instant risk identification 
    switch (type) {
      // case 'fire':
      //   shapeHtml = `<circle cx="10" cy="10" r="7" fill="${color}" stroke="white" stroke-width="2" />`;
      //   break;
      // case 'deforestation':
      //   shapeHtml = `<circle cx="10" cy="10" r="7" fill="${color}" stroke="white" stroke-width="2" />`;
      //   break;
      // case 'mining':
      //   shapeHtml = `<circle cx="10" cy="10" r="7" fill="${color}" stroke="white" stroke-width="2" />`;
      //   break;
      // case 'fishing':
      //   shapeHtml = `<circle cx="10" cy="10" r="7" fill="${color}" stroke="white" stroke-width="2" />`;
      //   break;
      // case 'inland_fishing_risk':
      //   shapeHtml = `<circle cx="10" cy="10" r="7" fill="${color}" stroke="white" stroke-width="2" />`;
      //   break;
      default:
        shapeHtml = `<circle cx="6" cy="6" r="3" fill="${color}" stroke="none" />`;
    }

    return L.divIcon({
      className: 'map-icon',
      html: `<svg width="12" height="12" viewBox="0 0 12 12" style="filter: drop-shadow(0 0 2px ${color}88);">${shapeHtml}</svg>`,
      iconSize: [12, 12],
      iconAnchor: [6, 6],
      popupAnchor: [0, -6]
    });
  };

  const toggleAlertIntelligence = (id) => {
    setAlertIntelligenceTypes(prev => prev.map(t => t.id === id ? { ...t, active: !t.active } : t));
  };

  if (showSplash) {
    return (
      <div className="h-full w-full flex flex-col justify-center items-center rounded-[2.5rem] p-12 relative overflow-hidden">
        <div className="relative z-10 flex flex-col justify-center items-center">
          <div className="w-32 h-32 relative mb-10">
            <div className="absolute inset-0 border-4 border-primary/20 rounded-[2.5rem] animate-ping opacity-20"></div>
            <div className="absolute inset-0 border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent rounded-[2.5rem] animate-spin"></div>
            <div className="absolute inset-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl flex items-center justify-center">
              <img src="/images/tevaguard-logo.svg" alt="TevaGuard" className="w-16 h-16 object-contain animate-pulse-soft" />
            </div>
          </div>
          <div className="text-center group">
            <h3 className="text-3xl font-black font-display text-primary-hover uppercase tracking-[-0.04em] mb-2 scale-110">
              TEVA<span className="text-primary">GUARD</span> <span className="text-primary-hover/30">{t('map_page.map_loading_explorer')}</span>
            </h3>
            <div className="flex items-center justify-center gap-3">
              <div className="h-0.5 w-6 bg-primary/30 rounded-full"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary-light">{t('map_page.map_loading_loading')}</p>
              <div className="h-0.5 w-6 bg-primary/30 rounded-full"></div>
            </div>
          </div>
          <div className="mt-12 flex gap-1.5">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: `${i * 0.2}s` }}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-full bg-error/5 p-12 rounded-[2.5rem] border border-error/10">
        <div className="w-20 h-20 bg-error/10 rounded-3xl flex items-center justify-center text-error mb-6"><MdWarning className="text-5xl" /></div>
        <h3 className="text-2xl font-black font-display text-foreground uppercase tracking-tight">{error}</h3>
        <button onClick={() => window.location.reload()} className="mt-8 btn-premium py-4 px-10 rounded-2xl">
          <MdOutlineRefresh className="text-xl" /> <span className="ml-2 uppercase tracking-widest text-xs font-black">{t('map_page.map_loading_reload')}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="h-auto md:h-[calc(100vh-2rem)] flex flex-col md:flex-row md:overflow-hidden rounded-[2.5rem] glass-card border-white/20 relative animate-visible">
      {/* Sidebar - Block layout on mobile (auto height), side-by-side on desktop */}
      <div className={`glass border-b md:border-b-0 md:border-r border-white/20 overflow-hidden transition-all duration-500 flex flex-col z-[40] shadow-2xl relative ${showSidebar ? 'w-full md:w-96 h-auto md:h-full opacity-100' : 'h-0 md:h-full md:w-0 opacity-0'}`}>
        {showSidebar && (
          <div className="flex flex-col h-full w-full">
            <div className="p-6 lg:p-8 bg-white/5 border-b border-white/10 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl lg:text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight">{t('map_page.explorer', 'Ecosystem Explorer')}</h2>
                </div>
                <div className="flex items-center mt-1">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-primary/60">{t('map_page.title_connection', 'Map Connection')}</p>
                </div>
              </div>
              <button className="w-10 h-10 rounded-2xl glass flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-90" onClick={() => setShowSidebar(false)}>
                <MdClose className="text-2xl md:hidden" />
                <MdChevronLeft className={`text-2xl transition-transform duration-500 hidden md:block ${showSidebar ? '' : 'rotate-180'}`} />
              </button>
            </div>

            <div className="p-6 border-b border-white/10 bg-white/5 space-y-4">
              <div className="relative group">
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={t('map_page.search_placeholder', 'Search areas...')} className="w-full bg-muted/50 border border-border/50 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium text-sm" />
                <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-muted-foreground group-focus-within:text-primary" />
              </div>

              <div className="mt-4">
                <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">{getTranslated(userCountry?.name, lang)} {t('map_page.area_filter', 'Area Filter')}</label>
                <select
                  className="w-full bg-primary/5 border border-primary/20 rounded-2xl py-3 px-4 text-xs font-black text-primary uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
                  value={filterProvince}
                  onChange={(e) => {
                    setFilterProvince(e.target.value);
                    if (e.target.value !== 'all') {
                      const prov = availableProvinces.find(p => getTranslated(p.name) === e.target.value);
                      if (prov) {
                        setSelectedProvinceObj(prov);

                        // Fit to area: Try to find GeoJSON for the selected to fit bounds
                        if (provincesGeoJSON) {
                          const feature = provincesGeoJSON.features.find(f =>
                          (f.properties?.shapeName?.toLowerCase() === getTranslated(prov.name).toLowerCase() ||
                            f.properties?.ADM1_EN?.toLowerCase() === getTranslated(prov.name).toLowerCase() ||
                            f.properties?.name?.toLowerCase() === getTranslated(prov.name).toLowerCase() ||
                            f.properties?.PROVINCE?.toLowerCase() === getTranslated(prov.name).toLowerCase() ||
                            f.properties?.PROVINCE_NAME?.toLowerCase() === getTranslated(prov.name).toLowerCase())
                          );

                          if (feature && mapRef.current) {
                            const bounds = L.geoJSON(feature).getBounds();
                            // Fit to area: Increased padding to ensure full province visibility
                            mapRef.current.fitBounds(bounds, { padding: [80, 80], maxZoom: 9, animate: true });
                            return;
                          }
                        }

                        // Fallback to flyTo if no GeoJSON match
                        mapRef.current?.flyTo([prov.latitude, prov.longitude], 10);
                      }
                    } else {
                      setSelectedProvinceObj(null);
                    }
                  }}
                >
                  <option value="all">{t('map_page.all_provinces', 'All Provinces')}</option>
                  {availableProvinces.map(p => (
                    <option key={p.id} value={getTranslated(p.name)}>{getTranslated(p.name)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex p-1.5 gap-2 bg-muted/30 mx-4 lg:mx-6 mb-6 rounded-2xl border border-border/50">
              <button className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeTab === 'layers' ? 'bg-white shadow-sm text-primary border border-primary/10' : 'text-muted-foreground'}`} onClick={() => setActiveTab('layers')}><MdLayers className="text-lg hidden sm:block" /> {t('map_page.layers', 'Layers')}</button>
              <button className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeTab === 'alerts' ? 'bg-white shadow-sm text-primary border border-primary/10' : 'text-muted-foreground'}`} onClick={() => setActiveTab('alerts')}><MdWarning className="text-lg hidden sm:block" /> {t('map_page.alerts', 'Alerts')} <span className="bg-primary/10 px-2 py-0.5 rounded-full text-[9px]">{totalCount || filteredAlerts.length}</span></button>
              <button className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeTab === 'legends' ? 'bg-white shadow-sm text-primary border border-primary/10' : 'text-muted-foreground'}`} onClick={() => setActiveTab('legends')}><MdOutlineAnalytics className="text-lg hidden sm:block" /> {t('map_page.legends', 'Legends')}</button>
            </div>

            <div className="flex-1 max-h-[400px] lg:max-h-full overflow-y-auto custom-scrollbar p-6">
              {activeTab === 'layers' ? (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-[9px] lg:text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 lg:ml-1">{t('map_page.map_style', 'Map Style')}</h3>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 lg:gap-3">
                      {[
                        { id: 'streets', label: 'OpenStreet', icon: <MdMapIcon /> },
                        { id: 'google_streets', label: 'Google Maps', icon: <MdOutlineDirectionsCar /> },
                        { id: 'google_satellite', label: 'Satellite+', icon: <MdPublic className="text-blue-400" /> },
                        { id: 'satellite', label: 'Esri World', icon: <MdSatelliteAlt /> },
                        { id: 'terrain', label: 'Topography', icon: <MdTerrain /> },
                        { id: 'sentinel2', label: 'ESA S2', icon: <MdSatelliteAlt className="text-warning" /> }
                      ].map(type => (
                        <button key={type.id} title={type.id === 'sentinel2' ? "Requires Sentinel Hub Instance ID in .env" : "Map Layer"} className={`p-3 lg:p-4 rounded-[1.5rem] lg:rounded-3xl text-center transition-all flex flex-col items-center gap-2 group border ${mapType === type.id ? 'bg-primary/5 border-primary/20 text-primary shadow-sm' : 'bg-muted/30 border-transparent hover:bg-muted/50 text-muted-foreground'}`} onClick={() => setMapType(type.id)}>
                          <span className="text-xl lg:text-2xl transition-transform group-hover:scale-110">{type.icon}</span>
                          <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest">{type.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-[9px] lg:text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 lg:ml-1">{t('map_page.alert_types', 'Alert Types')}</h3>
                    <div className="space-y-2 lg:space-y-3">
                      {alertIntelligenceTypes.map(type => (
                        <button key={type.id} className={`w-full flex items-center p-2 lg:p-3 rounded-2xl transition-all border ${type.active ? 'bg-primary/5 border-primary/20 shadow-sm' : 'bg-muted/30 border-transparent text-muted-foreground opacity-60'}`} onClick={() => toggleAlertIntelligence(type.id)}>
                          <span className={`w-8 h-8 lg:w-10 lg:h-10 rounded-xl flex items-center justify-center text-lg lg:text-xl mr-3 lg:mr-4 ${type.active ? 'bg-white shadow-sm' : 'bg-muted/50'}`}>{type.icon}</span>
                          <span className="font-bold text-xs lg:text-sm flex-1 text-left">{t(`alerts_page.types.${type.id}`, type.name)}</span>
                          <div className={`w-4 h-4 lg:w-5 lg:h-5 rounded-full border-2 flex items-center justify-center transition-all ${type.active ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>{type.active && <MdCheckCircle className="text-white text-[8px] lg:text-[10px]" />}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-6 bg-nature-gradient rounded-[2rem] border border-primary/10 relative overflow-hidden group">
                    <div className="relative z-10">
                      <h3 className="text-[11px] lg:text-sm font-black text-foreground uppercase tracking-tight mb-2">{t('map_page.protected_area', 'Protected Area')}</h3>
                      <div className="flex items-center gap-2 lg:gap-3 mb-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[11px] lg:text-xs font-bold">{selectedArea ? selectedArea.properties.name : t('map_page.system_standby', 'System Standby')}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.status', 'Status')}</span>
                          <p className="text-[10px] lg:text-xs font-bold text-primary">{selectedArea?.properties.status ? t(`protected_area.status.${selectedArea.properties.status.toLowerCase()}`, selectedArea.properties.status) : t('map_page.active_protection', 'Active Protection')}</p>
                        </div>
                        <div className="space-y-1 text-right">
                          <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.biodiversity', 'Biodiversity')}</span>
                          <p className="text-[10px] lg:text-xs font-bold">{selectedArea?.properties.biodiversity_level ? t(`protected_area.biodiversity.${selectedArea.properties.biodiversity_level.toLowerCase()}`, selectedArea.properties.biodiversity_level) : t('map_page.monitoring', 'Monitoring')}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : activeTab === 'alerts' ? (
                <div className="space-y-6">
                  <div className="bg-muted/30 p-4 rounded-[1.5rem] border border-border/50">
                    <h3 className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3 ml-1">{t('map_page.alert_status', 'Alert Status')}</h3>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {alertStatuses.map(status => (
                        <button
                          key={status.id}
                          onClick={() => setFilterStatus(status.id)}
                          className={`px-2.5 py-1 rounded-xl text-[8px] lg:text-[9px] font-black uppercase tracking-widest transition-all border ${filterStatus === status.id
                            ? 'bg-primary border-primary text-white shadow-md'
                            : 'bg-white border-border/50 text-muted-foreground hover:bg-muted'
                            }`}
                        >
                          {status.id === 'all' ? t('map_page.all_status', 'All Status') : t(`dashboard_sub.alert_status.${status.id}`, status.label)}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">{t('map_page.issue_type', 'Issue Type')}</label>
                        <select
                          className="w-full bg-white border border-border/50 rounded-xl py-2 px-3 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                          value={filterType}
                          onChange={(e) => setFilterType(e.target.value)}
                        >
                          <option value="all">{t('map_page.all_types', 'All Types')}</option>
                          <option value="fire">{t('alerts_page.types.fire', 'Fire')}</option>
                          <option value="deforestation">{t('alerts_page.types.deforestation', 'Deforestation')}</option>
                          <option value="pollution">{t('alerts_page.types.pollution', 'Pollution')}</option>
                          <option value="mining">{t('alerts_page.types.mining', 'Illegal Mining')}</option>
                          <option value="inland_fishing_risk">{t('alerts_page.types.inland_fishing_risk', 'Illegal Fishing')}</option>
                          <option value="fishing">{t('alerts_page.types.coastal_fishing', 'Coastal Fishing')}</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        <div>
                          <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">{t('map_page.severity', 'Severity')}</label>
                          <select
                            className="w-full bg-white border border-border/50 rounded-xl py-2 px-3 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                            value={filterSeverity}
                            onChange={(e) => setFilterSeverity(e.target.value)}
                          >
                            <option value="all">{t('map_page.all_levels', 'All Levels')}</option>
                            <option value="high">{t('alerts_page.severity.high', 'Critical')}</option>
                            <option value="medium">{t('alerts_page.severity.medium', 'Elevated')}</option>
                            <option value="low">{t('alerts_page.severity.low', 'Standard')}</option>
                          </select>
                        </div>
                        {/* <div>
                          <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">Sector</label>
                          <select
                            className="w-full bg-white border border-border/50 rounded-xl py-2 px-3 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                            value={filterArea}
                            onChange={(e) => setFilterArea(e.target.value)}
                          >
                            <option value="all">All Sectors</option>
                            {protectedAreasGeoJSON?.features.map((f, i) => (
                              <option key={i} value={f.properties.name}>{f.properties.name}</option>
                            ))}
                          </select>
                        </div> */}
                      </div>

                      <div className="grid grid-cols-1 gap-3 mt-3">
                        <div>
                          <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">{t('common.date_filter', 'Timeframe')}</label>
                          <div className="grid grid-cols-2 lg:grid-cols-3 gap-1.5">
                            <button onClick={() => setDateRangePreset('all')} className={`flex-1 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === 'all' ? 'bg-primary text-white shadow-md' : 'bg-white border-border/50 text-muted-foreground border'}`}>{t('common.all_time', 'All')}</button>
                            <button onClick={() => setDateRangePreset('today')} className={`flex-1 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === 'today' ? 'bg-primary text-white shadow-md' : 'bg-white border-border/50 text-muted-foreground border'}`}>{t('common.today', 'Today')}</button>
                            <button onClick={() => setDateRangePreset('24h')} className={`flex-1 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === '24h' ? 'bg-primary text-white shadow-md' : 'bg-white border-border/50 text-muted-foreground border'}`}>{t('common.next_24h', '24H')}</button>
                            <button onClick={() => setDateRangePreset('7d')} className={`flex-1 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === '7d' ? 'bg-primary text-white shadow-md' : 'bg-white border-border/50 text-muted-foreground border'}`}>{t('common.next_7d', '7D')}</button>
                            <button onClick={() => setDateRangePreset('month')} className={`flex-1 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === 'month' ? 'bg-primary text-white shadow-md' : 'bg-white border-border/50 text-muted-foreground border'}`}>{t('common.this_month', '1M')}</button>
                            <button onClick={() => setDateRangePreset('year')} className={`flex-1 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === 'year' ? 'bg-primary text-white shadow-md' : 'bg-white border-border/50 text-muted-foreground border'}`}>{t('common.this_year', '1Y')}</button>
                            <button onClick={() => setDateRangePreset('custom')} className={`flex-1 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-colors ${dateRangePreset === 'custom' ? 'bg-primary text-white shadow-md' : 'bg-white border-border/50 text-muted-foreground border'}`}>{t('common.custom', 'Range')}</button>
                          </div>
                        </div>

                        {dateRangePreset === 'custom' && (
                          <div className="grid grid-cols-2 gap-3 animate-visible">
                            <div>
                              <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">{t('common.start_date', 'Start Date')}</label>
                              <input
                                type="date"
                                className="w-full bg-white border border-border/50 rounded-xl py-2 px-3 text-[10px] font-bold text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                                value={customStartDate}
                                onChange={(e) => setCustomStartDate(e.target.value)}
                              />
                            </div>
                            <div>
                              <label className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1.5 ml-1 block">{t('common.end_date', 'End Date')}</label>
                              <input
                                type="date"
                                className="w-full bg-white border border-border/50 rounded-xl py-2 px-3 text-[10px] font-bold text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                                value={customEndDate}
                                onChange={(e) => setCustomEndDate(e.target.value)}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-3 mt-3">
                        <button onClick={() => { setSearchTerm(''); setFilterStatus('all'); setFilterType('all'); setFilterSeverity('all'); setFilterArea('all'); setFilterProvince('all'); setDateRangePreset('all'); setCustomStartDate(''); setCustomEndDate(''); }}
                          className="text-[9px] py-3 px-3 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white lg:text-[10px] font-black uppercase"
                        >
                          {t('map_page.reset_scan', 'Reset Scan')}
                        </button>
                      </div>

                    </div>
                  </div>
                  <div className="space-y-3 lg:space-y-4 pt-2">
                    {filteredAlerts.length === 0 ? (
                      <div className="p-8 lg:p-12 text-center bg-muted/20 rounded-3xl border border-dashed border-border/50">
                        <MdInfoOutline className="text-3xl lg:text-4xl text-muted-foreground/30 mx-auto mb-3" />
                        <h3 className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.zero_vectors', 'Zero vectors found')}</h3>
                      </div>
                    ) : paginatedAlerts.map(alert => (
                      <div key={alert.id} className={`p-4 lg:p-5 glass-card !shadow-sm group cursor-pointer border-transparent hover:border-primary/30 ${selectedAlert?.id === alert.id ? 'ring-2 ring-primary ring-inset !bg-primary/[0.03]' : ''}`} onClick={() => { setSelectedAlert(alert); setSelectedArea(null); mapRef.current?.flyTo([alert.location.lat, alert.location.lng], 14); }}>
                        <div className="flex items-start gap-3 lg:gap-4">
                          <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-2xl ${getAlertTypeColor(alert.type)} bg-opacity-10 flex items-center justify-center text-lg lg:text-xl flex-shrink-0 transition-transform group-hover:scale-110 shadow-sm`}>{getAlertTypeIcon(alert.type)}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-2"><h4 className="text-[11px] lg:text-xs font-black uppercase tracking-tight text-foreground truncate">{getTranslated(alert.location_name) || getTranslated(alert.region)}</h4><div className={`w-1.5 h-1.5 rounded-full ${getTypeAndSeverityColor(alert.type, alert.severity)}`}></div></div>
                            <p className="text-[10px] lg:text-[11px] text-muted-foreground font-medium line-clamp-2 mb-3">"{getTranslated(alert.description)}"</p>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 font-black">
                              <div className="flex items-center gap-1.5 text-[8px] lg:text-[9px] uppercase tracking-widest text-muted-foreground/60 leading-none">
                                <MdAccessTime />
                                {new Date(alert.timestamp).toLocaleDateString()}
                              </div>
                              <div className="flex items-center">
                                {getStatusBadge(alert.status)}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {activeTab === 'alerts' && filteredAlerts.length > itemsPerPage && (
                    <div className="mt-4 pb-6">
                      <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        compact={true}
                      />
                    </div>
                  )}
                </div>
              ) : activeTab === 'legends' ? (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                  <div className="bg-muted/30 p-4 rounded-[1.5rem] border border-border/50">
                    <h3 className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 ml-1">{t('map_page.threat_legend', 'Threat Intelligence Legend')}</h3>
                    <div className="space-y-3">
                      {alertIntelligenceTypes.map(type => (
                        <div key={type.id} className="flex flex-col gap-2 p-3 bg-white rounded-2xl border border-border/50 shadow-sm">
                          <div className="flex items-center gap-3 border-b border-border/30 pb-2">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-lg shadow-sm ${getAlertTypeColor(type.id)} bg-opacity-20`}>{getAlertTypeIcon(type.id)}</div>
                            <span className="font-black text-xs uppercase tracking-tight text-foreground">{t(`alerts_page.types.${type.id}`)}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 pt-1">
                            <div className="flex flex-col gap-1 items-center bg-muted/20 p-2 rounded-xl text-center">
                              <div className={`w-3 h-3 rounded-full ${getTypeAndSeverityColor(type.id, 'high')} shadow-sm ring-2 ring-white`}></div>
                              <span className="text-[7px] font-black uppercase tracking-widest text-muted-foreground">{t('alerts_page.severity.high', 'High')}</span>
                            </div>
                            <div className="flex flex-col gap-1 items-center bg-muted/20 p-2 rounded-xl text-center">
                              <div className={`w-3 h-3 rounded-full ${getTypeAndSeverityColor(type.id, 'medium')} shadow-sm ring-2 ring-white`}></div>
                              <span className="text-[7px] font-black uppercase tracking-widest text-muted-foreground">{t('alerts_page.severity.medium', 'Medium')}</span>
                            </div>
                            <div className="flex flex-col gap-1 items-center bg-muted/20 p-2 rounded-xl text-center">
                              <div className={`w-3 h-3 rounded-full ${getTypeAndSeverityColor(type.id, 'low')} shadow-sm ring-2 ring-white`}></div>
                              <span className="text-[7px] font-black uppercase tracking-widest text-muted-foreground">{t('alerts_page.severity.low', 'Low')}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-muted/30 p-4 rounded-[1.5rem] border border-border/50">
                    <h3 className="text-[8px] lg:text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-4 ml-1">{t('map_page.map_markers', 'Map Markers')}</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-border/50">
                        <div className="w-8 h-8 rounded-full border-2 border-emerald-500 bg-emerald-500/20 animate-pulse flex items-center justify-center shrink-0"></div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-tight text-foreground">{t('map_page.protected_area', 'Protected Area')}</span>
                          <span className="text-[8px] text-muted-foreground uppercase tracking-widest font-bold">{t('map_page.healthy_ecosystem', 'Healthy Ecosystem')}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-border/50">
                        <div className="w-8 h-8 rounded-full bg-blue-500/10 flex flex-col items-center justify-center border border-blue-500 border-dashed shrink-0"></div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-tight text-foreground">{t('map_page.focus_sector', 'Focus Sector')}</span>
                          <span className="text-[8px] text-muted-foreground uppercase tracking-widest font-bold">{t('map_page.active_scan', 'Active Scan')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col relative bg-muted/10 overflow-hidden min-h-[75vh] md:min-h-0 h-[75vh] md:h-full">
        {/* Responsive Map Header */}
        <div className="absolute top-4 left-4 right-4 lg:top-6 lg:left-6 lg:right-6 z-[9999] flex justify-between items-center pointer-events-none">
          <div className="flex items-center gap-2 lg:gap-3 pointer-events-auto">
            {!showSidebar && (
              <button
                className="group flex items-center bg-primary rounded-xl lg:rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all duration-500 overflow-hidden pr-3 lg:pr-6"
                onClick={() => setShowSidebar(true)}
              >
                <div className="w-10 h-10 lg:w-14 lg:h-14 bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                  <MdChevronRight className="text-2xl lg:text-3xl text-white" />
                </div>
                <div className="pl-2 lg:pl-4 text-left hidden sm:block">
                  <p className="text-[7px] lg:text-[8px] font-black text-white/50 uppercase tracking-[0.3em] leading-none mb-1">{t('map_page.unlock_data', 'Unlock Data')}</p>
                  <p className="text-[9px] lg:text-[11px] font-black text-white uppercase tracking-widest leading-none">{t('map_page.open_explorer', 'Open Explorer')}</p>
                </div>
              </button>
            )}
            <div className="glass px-3 lg:px-6 py-2 lg:py-4 rounded-xl lg:rounded-2xl flex items-center gap-2 lg:gap-4 shadow-2xl border-white/50 backdrop-blur-xl">
              <div className="relative flex h-2 w-2 lg:h-3 lg:w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 lg:h-3 lg:w-3 bg-success shadow-sm"></span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.2em] text-foreground leading-none mb-1">{t('map_page.sector_uplink', 'Sector Uplink')}</span>
                <span className="text-[7px] lg:text-[9px] font-bold text-primary/60 uppercase leading-none hidden sm:block">{t('map_page.telemetry_feed', 'Live Telemetry Feed')}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 lg:gap-3 pointer-events-auto">
            <div className="flex glass p-1 lg:p-1.5 rounded-xl lg:rounded-2xl border-white/50 shadow-xl">
              <button onClick={handleDownloadMap} title={t('map_page.download_map', 'Download Map')} className="w-8 h-8 lg:w-10 lg:h-10 rounded-[0.5rem] lg:rounded-xl hover:bg-white/50 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors active:scale-90"><MdDownload className="text-lg lg:text-xl" /></button>
              <button onClick={handleShareMap} title={t('map_page.share_map', 'Copy Map Link')} className="w-8 h-8 lg:w-10 lg:h-10 rounded-[0.5rem] lg:rounded-xl hover:bg-white/50 flex items-center justify-center text-muted-foreground hover:text-primary hidden md:flex transition-colors active:scale-90"><MdOutlineShare className="text-lg lg:text-xl" /></button>
              {/* <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-[0.5rem] lg:rounded-xl hover:bg-white/50 flex items-center justify-center text-muted-foreground hover:text-primary"><MdOutlineSettings className="text-lg lg:text-xl" /></button>
              {isAdmin && (
                <button
                  onClick={() => {
                    setEditingArea(null);
                    setAreaFormData({ name: '', description: '', status: 'Stable', biodiversity_level: 'Medium', ecosystem_types: '', area_size: 0, area_unit: 'km²', established_year: new Date().getFullYear(), boundaries: '' });
                    setShowAreaModal(true);
                  }}
                  className="w-8 h-8 lg:w-10 lg:h-10 bg-primary/10 rounded-[0.5rem] lg:rounded-xl hover:bg-primary/20 flex items-center justify-center text-primary transition-colors" title="Create Sector Uplink">
                  <MdAdd className="text-lg lg:text-xl" />
                </button>
              )} */}
            </div>
          </div>
        </div>

        <div className="flex-1 relative h-full w-full" ref={mapContainerRef}>
          {(isRefreshing || loading || isRendering) && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[1000] glass px-4 py-2 rounded-2xl border-white/50 flex items-center gap-3 animate-in fade-in slide-in-from-top-4 shadow-2xl">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="text-[10px] font-black uppercase tracking-widest text-primary">{(loading || isRendering) ? t('map_page.loading_alerts_data', 'Loading Alerts Data...') : t('map_page.updating_feed', 'Updating Feed...')}</span>
            </div>
          )}
          <MapContainer
            center={activeCountry ? [activeCountry.latitude, activeCountry.longitude] : fallbackCenter}
            zoom={activeCountry ? 6 : 4}
            style={{ height: '100%', width: '100%', minHeight: '1000px' }}
            zoomControl={false}
            ref={mapRef}
            preferCanvas={true}
          >
            <MapInvalidator />
            <MapEvents setMapBounds={setMapBounds} />
            {mapType === 'streets' && <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />}
            {mapType === 'satellite' && <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" attribution='Esri' />}
            {mapType === 'terrain' && <TileLayer url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png" attribution='OpenTopoMap' />}

            {/* Google Maps Premium Layers */}
            {mapType === 'google_streets' && <TileLayer url="https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}" subdomains={['mt0', 'mt1', 'mt2', 'mt3']} attribution='&copy; Google Maps' />}
            {mapType === 'google_satellite' && <TileLayer url="https://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}" subdomains={['mt0', 'mt1', 'mt2', 'mt3']} attribution='&copy; Google Maps Satellite' />}

            {/* Active Country Highlight Layer (Solid) */}
            {countryGeoJSON && (
              <GeoJSON
                data={countryGeoJSON}
                style={{
                  color: '#22c55e',
                  weight: 3,
                  fillColor: 'rgba(34, 197, 94, 0.1)',
                  fillOpacity: 0.1,
                  dashArray: '',
                }}
              />
            )}

            {/* Provincial Boundaries & Highlight (Blue) */}
            {provincesGeoJSON && (
              <GeoJSON
                data={provincesGeoJSON}
                style={(feature) => {
                  // Enhanced matching with multiple fallback checks
                  const provinceName = filterProvince;
                  if (!provinceName || provinceName === 'all') {
                    return {
                      color: 'rgba(255, 255, 255, 0.2)',
                      weight: 1,
                      fillColor: 'transparent',
                      fillOpacity: 0,
                      dashArray: '5, 5'
                    };
                  }

                  // Check all possible property names for province name
                  const featureName = feature.properties.shapeName ||
                    feature.properties.ADM1_EN ||
                    feature.properties.name ||
                    feature.properties.PROVINCE ||
                    feature.properties.PROVINCE_NAME ||
                    feature.properties.adm1name ||
                    feature.properties.province_name ||
                    '';

                  const isSelected = featureName.toLowerCase() === provinceName.toLowerCase() ||
                    featureName.toLowerCase().includes(provinceName.toLowerCase()) ||
                    provinceName.toLowerCase().includes(featureName.toLowerCase());

                  return {
                    color: isSelected ? '#2563eb' : 'rgba(255, 255, 255, 0.2)',
                    weight: isSelected ? 4 : 1,
                    fillColor: isSelected ? '#3b82f6' : 'transparent',
                    fillOpacity: isSelected ? 0.3 : 0,
                    dashArray: isSelected ? '' : '5, 5'
                  };
                }}
              />
            )}

            {/* ESA Sentinel-2 Web Map Service (WMS) Hook */}
            {mapType === 'sentinel2' && (
              <WMSTileLayer
                url={`https://services.sentinel-hub.com/ogc/wms/${process.env.REACT_APP_SENTINEL_HUB_INSTANCE_ID}`}
                layers="1_TRUE_COLOR" // Automatically maps to the real optical satellite feed
                format="image/jpeg" // HUGE SPEED BOOST: JPEG compresses strictly 10x faster than PNG for raw satellite imagery pipelines
                transparent={false} // Halts the CPU from generating invisible transparency alpha-channels for solid earth tiles
                version="1.3.0" // CRITICAL FIX: Forces Leaflet to map the axes correctly for Copernicus/ESA EPSG protocols
                maxcc="20" // Limits visual imagery to blocks with under 20% cloud cover to prevent solid white blocks
                minZoom={8} // Stops the map from crashing when attempting to render continental scale 10m resolutions
                maxZoom={16}
                attribution='&copy; Copernicus Sentinel data, processed by Sentinel Hub'
              />
            )}

            {filteredGeoJSON && filteredGeoJSON.features.length > 0 && (
              <GeoJSON
                key={filteredGeoJSON.features.map(f => f.properties.id || f.properties.name).join('-') + '-' + filteredGeoJSON.features.length}
                data={filteredGeoJSON}
                style={protectedAreaStyle}
                onEachFeature={(feature, layer) => {
                  layer.on('click', (e) => {
                    L.DomEvent.stopPropagation(e);
                    setSelectedArea(feature);
                    setSelectedAlert(null);
                  });
                }}
              />
            )}

            {/* Province Highlighting Layer - Solid Blue Tactical Silhouette */}
            {filterProvince !== 'all' && provincesGeoJSON && (
              <GeoJSON
                key={`province-highlight-${filterProvince}`}
                data={provincesGeoJSON.features.filter(f => {
                  const provinceName = filterProvince;
                  if (!provinceName || provinceName === 'all') return false;

                  // Check all possible property names for province name
                  const featureName = f.properties.shapeName ||
                    f.properties.ADM1_EN ||
                    f.properties.name ||
                    f.properties.PROVINCE ||
                    f.properties.PROVINCE_NAME ||
                    f.properties.adm1name ||
                    f.properties.province_name ||
                    '';

                  return featureName.toLowerCase() === provinceName.toLowerCase() ||
                    featureName.toLowerCase().includes(provinceName.toLowerCase()) ||
                    provinceName.toLowerCase().includes(featureName.toLowerCase());
                })}
                style={{
                  fillColor: '#2563eb',
                  weight: 6,
                  opacity: 1,
                  color: '#1d4ed8', // Darker blue for border
                  fillOpacity: 0.4,
                  dashArray: '', // Solid line
                  className: 'selected-province-highlight'
                }}
              />
            )}

            {selectedAlert && <SelectedPulse alert={selectedAlert} />}

            <FastAlertMarkers
              alerts={filteredAlerts}
              selectedAlert={selectedAlert}
              setSelectedAlert={(alert) => {
                setSelectedAlert(alert);
                setSelectedArea(null);
              }}
              mapBounds={mapBounds}
              setIsRendering={setIsRendering}
            />

            {/* Single Global Popup for Selected Alert to prevent DOM bloat */}
            {selectedAlert && (
              <Popup
                position={[selectedAlert.latitude, selectedAlert.longitude]}
                className="premium-popup"
                onClose={() => setSelectedAlert(null)}
              >
                <div className="p-1">
                  <div className="font-black font-display uppercase text-[10px] text-primary mb-1">{t(`alerts_page.types.${selectedAlert.type}`, selectedAlert.type)} {t('map_page.alert', 'alert')}</div>
                  <div className="text-xs font-bold text-foreground mb-1">{getTranslated(selectedAlert.location_name) || getTranslated(selectedAlert.region)}</div>
                  {selectedAlert.severity && <div className="text-[10px] font-bold text-warning mb-1 uppercase tracking-widest">{t('map_page.urgency', 'Urgency')}: {t(`alerts_page.severity.${selectedAlert.severity}`, selectedAlert.severity)}</div>}
                  <div className="text-[10px] text-muted-foreground leading-relaxed italic border-t border-border/30 pt-1 mt-1">"{getTranslated(selectedAlert.description)}"</div>
                </div>
              </Popup>
            )}

            <LocateControl />
            <div className="leaflet-top leaflet-right" style={{ zIndex: 999, marginTop: '80px', marginRight: '12px' }}>
              <div className="leaflet-control leaflet-bar shadow-none border-none bg-transparent">
                <div className="glass p-1 lg:p-1.5 rounded-xl lg:rounded-2xl flex flex-col gap-2 shadow-2xl border-white/50">
                  <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-[0.5rem] lg:rounded-xl hover:bg-white flex items-center justify-center text-foreground transition-all" onClick={() => mapRef.current?.zoomIn()}><MdAdd className="text-xl" /></button>
                  <div className="h-[1px] bg-border/50 mx-2"></div>
                  <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-[0.5rem] lg:rounded-xl hover:bg-white flex items-center justify-center text-foreground transition-all" onClick={() => mapRef.current?.zoomOut()}><MdRemove className="text-xl" /></button>
                </div>
              </div>
            </div>
          </MapContainer>

          {(selectedAlert || selectedArea) && (
            <div
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[90%] md:translate-x-0 md:left-auto md:top-24 md:right-6 md:bottom-auto md:w-96 glass-card shadow-[0_30px_100px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col z-[9999] border-white/40 backdrop-blur-3xl select-none"
              style={{
                transform: (typeof window !== 'undefined' && window.innerWidth < 768)
                  ? `translate(calc(-50% + ${dragOffset.x}px), ${dragOffset.y}px)`
                  : `translate(${dragOffset.x}px, ${dragOffset.y}px)`,
                opacity: 1,
                transition: isDragging ? 'none' : 'transform 0.3s ease-out'
              }}
            >
              <div
                className="relative h-32 md:h-44 overflow-hidden group cursor-grab active:cursor-grabbing touch-none"
                onMouseDown={handleStartDrag}
                onTouchStart={handleStartDrag}
              >
                <div className={`${selectedAlert ? getTypeAndSeverityColor(selectedAlert.type, selectedAlert.severity) : 'bg-success'} absolute inset-0 opacity-80 mix-blend-multiply transition-opacity z-0`}></div>
                <img
                  src={selectedAlert && selectedAlert.images && selectedAlert.images.length > 0
                    ? `${API_URL}${selectedAlert.images[0]}`
                    : (selectedAlert ? `https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=400&q=60` : `https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=400&q=60`)}
                  alt={selectedAlert ? selectedAlert.type : selectedArea.properties.name}
                  className="w-full h-full object-cover z-[-1]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
                <div className="absolute inset-0 p-4 lg:p-8 flex flex-col justify-end z-20">
                  <div className="flex justify-between items-start mb-2">
                    <div className={`p-2 lg:p-2.5 rounded-xl lg:rounded-2xl bg-white shadow-xl text-xl lg:text-2xl group-hover:scale-110 transition-transform ${selectedAlert ? getAlertTypeColor(selectedAlert.type).replace('bg-', 'text-') : 'text-success'}`}>
                      {selectedAlert ? getAlertTypeIcon(selectedAlert.type) : <MdCheckCircle />}
                    </div>
                    <button className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl lg:rounded-2xl glass flex items-center justify-center text-white hover:bg-white hover:text-primary transition-all shadow-xl" onClick={() => { setSelectedAlert(null); setSelectedArea(null); }}>
                      <MdClose className="text-xl" />
                    </button>
                  </div>
                  <p className="text-[8px] lg:text-[10px] font-black uppercase tracking-[0.3em] text-white/70 mb-1">{selectedAlert ? t('map_page.alert_detected', '{{type}} alert detected').replace('{{type}}', t(`alerts_page.types.${selectedAlert.type}`, selectedAlert.type)) : t('map_page.protected_area_info', 'Protected Area Info')}</p>
                  <h3 className="text-[8px] lg:text-[15px] font-black font-display text-white m-0 uppercase tracking-tight">{selectedAlert ? (getTranslated(selectedAlert.location_name) || getTranslated(selectedAlert.region)) : getTranslated(selectedArea.properties.name)}</h3>
                </div>
              </div>
              <div className="p-4 lg:p-8 space-y-4 lg:space-y-6 max-h-[40vh] md:max-h-[50vh] overflow-y-auto custom-scrollbar">

                <div className="flex items-center justify-between">
                  {selectedAlert ? getStatusBadge(selectedAlert.status) : <span className="px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border bg-success/10 text-success border-success/10">{selectedArea.properties.status || t('map_page.active_protection', 'Active Protection')}</span>}
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.priority', 'Priority')}</span>
                    <div className="flex gap-0.5">
                      {selectedAlert ?
                        <div className={`text-[10px] font-bold uppercase tracking-widest ${getTypeAndSeverityColor(selectedAlert.type, selectedAlert.severity).replace('bg-', 'text-')}`}>
                          {t(`alerts_page.severity.${selectedAlert.severity}`, selectedAlert.severity)}
                        </div>
                        : <div className="text-[10px] font-bold text-primary">{t(`map_page.bio_${(selectedArea.properties.biodiversity_level || "High").toLowerCase()}`, selectedArea.properties.biodiversity_level || "Critical")}</div>
                      }
                    </div>
                  </div>
                </div>

                <div className="bg-muted/30 p-4 lg:p-5 rounded-2xl lg:rounded-3xl border border-border/50">
                  <p className="text-[11px] lg:text-sm font-medium leading-relaxed m-0 italic text-foreground text-center">
                    "{selectedAlert ? getTranslated(selectedAlert.description) : (getTranslated(selectedArea.properties.description) || t('map_page.real_time_monitoring', 'Real-time monitoring of important biodiversity areas.'))}"
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 lg:gap-6 pb-2">
                  <div className="space-y-0.5 lg:space-y-1">
                    <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground block">{selectedAlert ? t('map_page.verification', 'Verification') : t('map_page.established', 'Established')}</span>
                    <div className="flex items-center gap-1.5 text-[10px] lg:text-xs font-bold leading-none">
                      <MdAccessTime className="text-primary text-sm shrink-0" />
                      <span className="truncate">{selectedAlert ? new Date(selectedAlert.timestamp).toLocaleTimeString() : (selectedArea.properties.establishment_year || "Unknown")}</span>
                    </div>
                  </div>
                  <div className="space-y-0.5 lg:space-y-1">
                    <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest text-muted-foreground block text-right md:text-left">{t('map_page.area_size', 'Area Size')}</span>
                    <div className="flex items-center justify-end md:justify-start gap-1.5 text-[10px] lg:text-xs font-bold leading-none">
                      <MdZoomOutMap className="text-primary text-sm shrink-0" />
                      {selectedAlert ? selectedAlert.affected_area : `${selectedArea.properties.area || "?"} ${selectedArea.properties.area_unit || "km²"}`}
                    </div>
                  </div>
                </div>

                {selectedAlert && (
                  <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
                    <h4 className="text-[9px] font-black uppercase tracking-widest text-primary mb-2">{t('map_page.satellite_info', 'Satellite Information')}</h4>
                    <div className="grid grid-cols-1 gap-2">
                      <div className="flex justify-between text-[10px] font-medium border-b border-primary/5 pb-1">
                        <span className="text-muted-foreground">{t('common.latitude', 'Latitude')}</span>
                        <span className="font-mono text-primary">{selectedAlert.latitude?.toFixed(5)}</span>
                      </div>
                      <div className="flex justify-between text-[10px] font-medium border-b border-primary/5 pb-1">
                        <span className="text-muted-foreground">{t('common.longitude', 'Longitude')}</span>
                        <span className="font-mono text-primary">{selectedAlert.longitude?.toFixed(5)}</span>
                      </div>
                      <div className="flex justify-between text-[10px] font-medium">
                        <span className="text-muted-foreground">{t('map_page.data_source', 'Data Source')}</span>
                        <span className="text-primary font-bold">ESA SENTINEL-2 (STAC)</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-4 border-t border-border/50">
                  {selectedAlert ? (
                    <button
                      onClick={() => navigate(`/alerts/${selectedAlert.id}`)}
                      className={`flex-1 btn-premium py-3 rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest ${isObserver ? 'opacity-50 cursor-not-allowed' : ''}`}
                      disabled={isObserver}
                    >
                      {isObserver ? t('map_page.view_only', 'View Only') : t('map_page.view_details', 'View Details')}
                    </button>
                  ) : isAdmin ? (
                    <>
                      <button onClick={() => handleEditArea(selectedArea)} className="flex-1 btn-premium py-3 rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest">{t('map_page.edit_sector', 'Edit Sector')}</button>
                      <button onClick={() => handleDeleteArea(selectedArea.properties.id)} className="flex-1 bg-error/10 hover:bg-error/20 text-error py-3 rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest transition-colors font-display">{t('common.delete', 'Delete')}</button>
                    </>
                  ) : (
                    <button className="flex-1 btn-premium py-3 rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-widest">{t('map_page.area_analysis', 'Area Analysis')}</button>
                  )}
                  <button
                    onClick={handleShareMap}
                    title={t('map_page.share_map', 'Copy Link')}
                    className="w-10 h-10 lg:w-12 lg:h-12 glass rounded-2xl flex items-center justify-center text-primary transition-all hover:bg-white shadow-sm active:scale-90"
                  >
                    <MdShare className="text-lg lg:text-xl" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showAreaModal && (
        <div className="fixed inset-0 z-[10000] bg-background/80 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col border border-primary/20 shadow-2xl">
            <div className="p-6 border-b border-border/30 flex justify-between items-center bg-white/5">
              <h2 className="text-xl font-black font-display uppercase tracking-tight text-foreground">{editingArea ? t('map_page.update_area', 'Update Area') : t('map_page.new_protected_area', 'New Protected Area')}</h2>
              <button onClick={() => setShowAreaModal(false)} className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <MdClose />
              </button>
            </div>
            <form onSubmit={handleSaveArea} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.area_name', 'Area Name')}</label>
                  <input required value={areaFormData.name} onChange={e => setAreaFormData({ ...areaFormData, name: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.ecosystem', 'Ecosystem')}</label>
                  <input value={areaFormData.ecosystem_types} onChange={e => setAreaFormData({ ...areaFormData, ecosystem_types: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" placeholder="forest,wetland" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.status', 'Status')}</label>
                  <select value={areaFormData.status} onChange={e => setAreaFormData({ ...areaFormData, status: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm">
                    <option value="Stable">{t('map_page.status_stable', 'Stable')}</option>
                    <option value="Vulnerable">{t('map_page.status_vulnerable', 'Vulnerable')}</option>
                    <option value="Endangered">{t('map_page.status_endangered', 'Endangered')}</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.biodiversity', 'Biodiversity')}</label>
                  <select value={areaFormData.biodiversity_level} onChange={e => setAreaFormData({ ...areaFormData, biodiversity_level: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm">
                    <option value="High">{t('map_page.bio_high', 'High')}</option>
                    <option value="Medium">{t('map_page.bio_medium', 'Medium')}</option>
                    <option value="Low">{t('map_page.bio_low', 'Low')}</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.est_year', 'Est. Year')}</label>
                  <input type="number" value={areaFormData.established_year} onChange={e => setAreaFormData({ ...areaFormData, established_year: parseInt(e.target.value) })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.area_size', 'Area Size')}</label>
                  <input type="number" step="0.01" value={areaFormData.area_size} onChange={e => setAreaFormData({ ...areaFormData, area_size: parseFloat(e.target.value) })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.area_unit', 'Area Unit')}</label>
                  <input value={areaFormData.area_unit} onChange={e => setAreaFormData({ ...areaFormData, area_unit: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.description', 'Description')}</label>
                <textarea value={areaFormData.description} onChange={e => setAreaFormData({ ...areaFormData, description: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm" rows="2"></textarea>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('map_page.boundaries', 'GeoJSON Boundaries (Coordinates)')}</label>
                <textarea required value={areaFormData.boundaries} onChange={e => setAreaFormData({ ...areaFormData, boundaries: e.target.value })} className="w-full bg-background border border-border rounded-xl py-2 px-3 text-sm font-mono" rows="5" placeholder='{"type": "Polygon", "coordinates": [...]}'></textarea>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowAreaModal(false)} className="px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-muted/50 hover:bg-muted text-foreground transition-colors">{t('common.cancel', 'Cancel')}</button>
                <button type="submit" className="px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest btn-premium">{t('common.save_changes', 'Save Changes')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Map;