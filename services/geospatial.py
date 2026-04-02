import json
import requests
from shapely.geometry import shape, Point
import logging

logger = logging.getLogger(__name__)

# GLOBAL GEOSPATIAL CACHES
_COUNTRIES_CACHE = {}
_PROVINCES_CACHE = {}

# SOURCE URLS
COUNTRY_URL_TPL = "https://raw.githubusercontent.com/johan/world.geo.json/master/countries/{iso}.geo.json"
PROVINCES_URL_TPL = "https://github.com/wmgeolab/geoBoundaries/raw/main/releaseData/gbOpen/{iso}/ADM1/geoBoundaries-{iso}-ADM1.geojson"

def get_country_boundary(iso_code: str):
    """Fetch and parse a national boundary for any country."""
    if not iso_code:
        return None
    iso = iso_code.upper()
    if iso in _COUNTRIES_CACHE:
        return _COUNTRIES_CACHE[iso]
    
    try:
        url = COUNTRY_URL_TPL.format(iso=iso)
        response = requests.get(url, timeout=10)
        if response.status_code == 200:
            data = response.json()
            # Most ADM0 GeoJSONs have a single feature or a few MultiPolygons
            # We combine them if necessary, but usually just take the first one
            geom = data.get("features", [{}])[0].get("geometry")
            if geom:
                poly = shape(geom)
                _COUNTRIES_CACHE[iso] = poly
                return poly
    except Exception as e:
        logger.error(f"Failed to load country boundary for {iso}: {e}")
        
    return None

def load_provinces_for_country(iso_code: str):
    """Load subnational (ADM1) boundaries for a specific country."""
    if not iso_code:
        return []
    iso = iso_code.upper()
    if iso in _PROVINCES_CACHE:
        return _PROVINCES_CACHE[iso]
    
    try:
        url = PROVINCES_URL_TPL.format(iso=iso)
        response = requests.get(url, timeout=15)
        if response.status_code == 200:
            data = response.json()
            features = []
            for feature in data.get("features", []):
                poly = shape(feature.get("geometry"))
                # shapeName is common in geoBoundaries, fall back to ADM1_EN or name
                props = feature.get("properties", {})
                name = props.get("shapeName") or props.get("ADM1_EN") or props.get("name")
                features.append({"name": name, "polygon": poly})
            
            _PROVINCES_CACHE[iso] = features
            return features
    except Exception as e:
        logger.error(f"Failed to load provinces for {iso}: {e}")
    
    return []

def identify_province(lat, lon, iso_code: str = "COD"):
    """
    Identifies which province a coordinate belongs to within a specific country.
    Default is COD for backward compatibility, but can be any ISO code.
    """
    provinces = load_provinces_for_country(iso_code)
    if not provinces:
        return "Unknown Sector"
        
    point = Point(lon, lat)
    for province in provinces:
        if province["polygon"].contains(point):
            return province["name"]
    
    return "Unknown Sector"
