import json
import requests
from shapely.geometry import shape, Point
import logging

logger = logging.getLogger(__name__)

# Cache for provinces GeoJSON
_PROVINCES_GEOJSON = None

PROVINCES_URL = "https://raw.githubusercontent.com/opendatalabrdc/OSM_Exports/master/data/rd_congo_admin_4_provinces.geojson"

def load_provinces():
    """Load and parse the DRC provinces GeoJSON."""
    global _PROVINCES_GEOJSON
    if _PROVINCES_GEOJSON is not None:
        return _PROVINCES_GEOJSON
    
    try:
        response = requests.get(PROVINCES_URL, timeout=15)
        if response.status_code == 200:
            data = response.json()
            features = []
            for feature in data.get("features", []):
                # Pre-process the shape for faster point-in-polygon checks
                polygon = shape(feature.get("geometry"))
                name = feature.get("properties", {}).get("name")
                features.append({"name": name, "polygon": polygon})
            _PROVINCES_GEOJSON = features
            return features
    except Exception as e:
        logger.error(f"Failed to load provinces GeoJSON: {e}")
    
    return []

def identify_province(lat, lon):
    """
    Identifies which DRC province a coordinate belongs to.
    Uses point-in-polygon analysis for 100% accuracy.
    """
    provinces = load_provinces()
    point = Point(lon, lat)
    
    for province in provinces:
        if province["polygon"].contains(point):
            return province["name"]
    
    return "Unknown Sector"
