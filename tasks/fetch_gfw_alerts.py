import os
import sys
import requests
import logging
import time
from datetime import datetime, timedelta, timezone
import random

# pyrefly: ignore [missing-import]
from dotenv import load_dotenv

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db.database import SessionLocal
from models.alert.alert import Alert
from models.user.user import User # Required by Alert relationship
from models.report.report import Report # Required for User relationship
from models.geography import Country
from services.geospatial import identify_province, get_country_boundary
from utils.smtp_dispatcher import broadcast_alert_notification
from shapely.geometry import shape, Point

# Set up logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Hardcoded base for versioned discovery
GFW_DATA_API_BASE = "https://data-api.globalforestwatch.org/dataset"


def get_gfw_dataset_version(dataset_name: str) -> str:
    """
    Fetch the latest version string for a given dataset from GFW metadata.
    This prevents hardcoding date-based versions like 'v20260509' which change daily.
    """
    try:
        url = f"{GFW_DATA_API_BASE}/{dataset_name}"
        headers = get_gfw_headers()
        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code == 200:
            versions = response.json().get("data", {}).get("versions", [])
            if versions:
                # The last version in the list is typically the most recent
                return versions[-1]
    except Exception as e:
        logger.error(f"Failed to discover latest version for {dataset_name}: {e}")
    
    # Fallback to 'latest' alias if discovery fails
    return "latest"


def get_gfw_headers():
    """
    Construct headers for GFW Data API.
    Detects if the provided key is a JWT (Auth Token) or a standard API Key.
    """
    gfw_key = os.getenv("GFW_DATA_API_KEY") or os.getenv("GFW_API_KEY")
    headers = {"Content-Type": "application/json"}
    if gfw_key:
        if gfw_key.startswith("ey"):
            # JWT tokens must be sent via Authorization header
            headers["Authorization"] = f"Bearer {gfw_key}"
        else:
            # Standard API keys use x-api-key
            headers["x-api-key"] = gfw_key
    return headers


def get_country_polygon(iso_code):
    try:
        return get_country_boundary(iso_code)
    except Exception:
        pass
    return None


# In-memory cache for geocoding to avoid redundant API calls for clusters
_GEO_CACHE = {}

def get_location_name(lat: float, lon: float, iso_code: str = None) -> str:
    """
    Hybrid Geocoding:
    1. Checks local cache (clusters within ~110m)
    2. Uses Nominatim for precision (throttled)
    3. Falls back to Province for speed/errors
    """
    # 1. Spatial Cache (round to 3 decimal places ~110m accuracy)
    cache_key = (round(lat, 3), round(lon, 3))
    if cache_key in _GEO_CACHE:
        return _GEO_CACHE[cache_key]

    # 2. Local Province Fallback (Get this first for context)
    province = None
    if iso_code:
        province = identify_province(lat, lon, iso_code)

    # 3. Precise Nominatim Geocoding
    try:
        # Respect OSM 1-second rate limit
        time.sleep(1) 
        headers = {"User-Agent": "TevaGuard_Environmental_Monitor/1.0"}
        url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}&zoom=18&addressdetails=1"
        
        response = requests.get(url, headers=headers, timeout=5)
        if response.status_code == 200:
            display_name = response.json().get("display_name")
            if display_name:
                _GEO_CACHE[cache_key] = display_name
                return display_name
    except Exception as e:
        logger.warning(f"Nominatim failed: {e}")

    # 4. Final Fallback
    loc = f"{province}" if province else f"Remote Area ({lat:.4f}, {lon:.4f})"
    _GEO_CACHE[cache_key] = loc
    return loc


def fetch_gfw_deforestation_alerts():
    """
    Fetch deforestation alerts from Global Forest Watch.
    STRICT MODE: Only real data from GFW API. No simulation.
    """
    logger.info("🌳 Initializing Global Forest Watch (GLAD) Deforestation Uplink...")
    db = SessionLocal()
    active_countries = db.query(Country).filter(Country.is_active == True).all()

    if not active_countries:
        logger.warning("No active countries found. Skipping deforestation scan.")
        db.close()
        return

    try:
        for country in active_countries:
            # Country name cleanup
            raw_country_name = country.name
            if isinstance(raw_country_name, dict):
                country_name_en = raw_country_name.get('en', str(raw_country_name))
            elif isinstance(raw_country_name, str) and raw_country_name.startswith('{'):
                try:
                    import json
                    country_name_en = json.loads(raw_country_name).get('en', raw_country_name)
                except:
                    country_name_en = raw_country_name
            else:
                country_name_en = str(raw_country_name)

            if not country.iso_code:
                continue
                
            logger.info(f"📍 Processing deforestation theater: {country_name_en} ({country.iso_code})...")
            country_polygon = get_country_boundary(country.iso_code)
            
            last_alert = (
                db.query(Alert)
                .filter(Alert.type == "deforestation", Alert.country_id == country.id)
                .order_by(Alert.timestamp.desc())
                .first()
            )
            
            # Discover latest versions dynamically to avoid stale IDs
            alerts_version = get_gfw_dataset_version("gfw_integrated_alerts")
            gfw_query_url = f"{GFW_DATA_API_BASE}/gfw_integrated_alerts/{alerts_version}/query/json"

            if last_alert:
                # Look back 2 days before the last alert to account for GFW processing lag
                date_threshold = (last_alert.timestamp - timedelta(days=2)).strftime("%Y-%m-%d")
            else:
                date_threshold = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")

            logger.info(f"Query Window: Alerts since {date_threshold}")
            
            sql = (
                f"SELECT latitude, longitude, gfw_integrated_alerts__date, gfw_integrated_alerts__confidence "
                f"FROM data "
                f"WHERE gfw_integrated_alerts__date >= '{date_threshold}' "
                f"AND (gfw_integrated_alerts__confidence = 'high' OR gfw_integrated_alerts__confidence = 'nominal') "
                f"LIMIT 1000"
            )

            # Convert shapely polygon to GeoJSON-like dict for the API
            geometry_dict = None
            if country_polygon:
                from shapely.geometry import mapping
                geometry_dict = mapping(country_polygon)

            payload = {
                "sql": sql,
                "geometry": geometry_dict
            }
            country_alerts = 0
            headers = get_gfw_headers()

            raw_alerts = []
            try:
                logger.info(f"   📡 Querying GFW Point API sector {country.iso_code}...")
                response = requests.post(gfw_query_url, json=payload, headers=headers, timeout=20)
                
                if response.status_code == 200:
                    raw_alerts = response.json().get("data", [])
                    logger.info(f"   📡 GFW Point API returned {len(raw_alerts)} alerts.")
                else:
                    logger.warning(f"   ⚠️  GFW Point API Error {response.status_code}: {response.text}")
                    # Discover latest summary version dynamically
                    summary_version = get_gfw_dataset_version("gadm__integrated_alerts__iso_daily_alerts")
                    summary_url = f"{GFW_DATA_API_BASE}/gadm__integrated_alerts__iso_daily_alerts/{summary_version}/query/json"
                    summary_sql = (
                        f"SELECT sum(alert__count) as total_alerts "
                        f"FROM data "
                        f"WHERE iso = '{country.iso_code}' "
                        f"AND gfw_integrated_alerts__date >= '{date_threshold}'"
                    )
                    summary_payload = {"sql": summary_sql}
                    summary_res = requests.post(summary_url, json=summary_payload, headers=headers, timeout=15)
                    if summary_res.status_code == 200:
                        total = summary_res.json().get("data", [{}])[0].get("total_alerts", 0) or 0
                        logger.info(f"   ℹ️ GFW Summary shows {total} alerts in this period (No point data available).")
            except Exception as e:
                logger.error(f"   ❌ GFW Connection Failed: {e}")

            for row in raw_alerts:
                lat, lng = row.get("latitude"), row.get("longitude")
                alert_date = row.get("gfw_integrated_alerts__date", date_threshold)
                
                if country_polygon and not country_polygon.contains(Point(lng, lat)):
                    continue

                existing = db.query(Alert).filter(
                    Alert.type == "deforestation",
                    Alert.latitude == lat,
                    Alert.longitude == lng,
                    Alert.country_id == country.id
                ).first()
                if existing: continue

                province_name = identify_province(lat, lng, country.iso_code)
                new_alert = Alert(
                    type="deforestation",
                    severity="high",
                    confidence=99.0,
                    latitude=lat,
                    longitude=lng,
                    location_name=get_location_name(lat, lng, country.iso_code),
                    region=province_name,
                    timestamp=datetime.now(timezone.utc),
                    description=f"Automated GLAD-L Deforestation Alert. Signal indicates active canopy loss in {country_name_en}.",
                    status="active",
                    source="Global Forest Watch (Glad-L)",
                    affected_area="0.85 hectares",
                    country_id=country.id,
                )
                db.add(new_alert)
                db.commit()
                country_alerts += 1
                
            logger.info(f"   ✅ Sector {country.iso_code} complete. Total Real Created: {country_alerts}")

    except Exception as e:
        logger.error(f"Deforestation scan failed: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    load_dotenv()
    fetch_gfw_deforestation_alerts()
