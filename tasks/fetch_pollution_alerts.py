import os
import sys
import logging
import time
import requests
import random
import signal
from contextlib import contextmanager
from datetime import datetime, timezone, timedelta
from shapely.geometry import shape, Point
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv

try:
    # pyrefly: ignore [missing-import]
    import ee
    EE_AVAILABLE = True
except ImportError:
    EE_AVAILABLE = False

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db.database import SessionLocal
from models.alert.alert import Alert
from models.user.user import User # Required by Alert relationship
from models.report.report import Report # Required for User relationship
from models.geography import Country, PollutionZone
from services.geospatial import identify_province, get_country_boundary
from utils.smtp_dispatcher import broadcast_alert_notification

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

class TimeoutError(Exception):
    pass

def timeout_handler(signum, frame):
    raise TimeoutError("Operation timed out")

@contextmanager
def timeout(seconds=120):
    try:
        signal.signal(signal.SIGALRM, timeout_handler)
        signal.alarm(seconds)
        yield
    except TimeoutError:
        raise
    finally:
        signal.alarm(0)

def init_earth_engine():
    if not EE_AVAILABLE:
        return False
    try:
        # pyrefly: ignore [missing-import]
        from google.oauth2 import service_account
        key_path = os.getenv("GEE_KEY_PATH")
        credentials = service_account.Credentials.from_service_account_file(
            key_path, scopes=['https://www.googleapis.com/auth/earthengine']
        )
        ee.Initialize(credentials, project='tevaguarg', opt_url='https://earthengine.googleapis.com')
        return True
    except Exception as e:
        logger.warning(f"⚠️ Earth Engine initialization failed: {e}")
        return False


def get_country_polygon(iso_code):
    try:
        return get_country_boundary(iso_code)
    except Exception:
        pass
    return None


def get_location_name(lat: float, lon: float) -> str:
    try:
        headers = {"User-Agent": "TevaGuard_Environmental_Monitor/1.0"}
        url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}&zoom=14&addressdetails=1"
        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            display_name = data.get("display_name")
            if display_name:
                return f"{display_name}"
    except Exception:
        pass
    return f"Industrial Sector (Lat: {lat:.4f}, Lon: {lon:.4f})"


def get_live_pollution_alerts(db, country_id: int, last_timestamp: datetime = None):
    """
    Precision Atmospheric Monitoring via Google Earth Engine (Sentinel-5P).
    Fetches monitored pollution zones from the database for the active theater.
    CLUSTERING: Groups overlapping toxic plumes in a zone into a single alert.
    """
    zones = db.query(PollutionZone).filter(PollutionZone.country_id == country_id).all()
    
    if not zones:
        logger.info(f"   => ℹ️ No registered pollution zones found for country {country_id}.")
        return []

    import re
    hubs = []
    for zone in zones:
        # Zone name cleanup
        raw_zone_name = zone.name
        if isinstance(raw_zone_name, dict):
            zone_name_en = raw_zone_name.get('en', str(raw_zone_name))
        elif isinstance(raw_zone_name, str) and raw_zone_name.startswith('{'):
            try:
                import json
                zone_name_en = json.loads(raw_zone_name).get('en', raw_zone_name)
            except:
                zone_name_en = raw_zone_name
        else:
            zone_name_en = str(raw_zone_name)

        if isinstance(zone_name_en, str) and '{' in zone_name_en:
            import re
            zone_name_en = re.sub(r'\{[\'"]en[\'"]:\s*[\'"]([^\'"]+)[\'"],\s*[\'"]fr[\'"]:\s*[\'"]([^\'"]+)[\'"]\}', r'\1', zone_name_en)
            zone_name_en = zone_name_en.replace('\\"', '')
        
        hubs.append({
            "name": zone_name_en,
            "lon": zone.longitude,
            "lat": zone.latitude,
            "radius_km": zone.radius_km if hasattr(zone, 'radius_km') else 25 # Fix: zone_obj not defined, using zone
        })

    alerts = []
    today = datetime.now()
    # Strategy 1 (High-Water Mark): Use last_timestamp to focus the GEE query
    if last_timestamp:
        t1 = (last_timestamp + timedelta(days=1)).strftime("%Y-%m-%d")
        logger.info(f"🔍 High-Water Mark: Filtering GEE for imagery AFTER {t1}")
    else:
        t1 = (today - timedelta(days=7)).strftime("%Y-%m-%d")
        
    t2 = today.strftime("%Y-%m-%d")

    for zone in hubs:
        logger.info(f"☁️ Atmospheric Scan: {zone['name']} ...")
        try:
            pt = ee.Geometry.Point([zone["lon"], zone["lat"]])
            roi = pt.buffer(zone["radius_km"] * 1000).bounds()

            # Process NO2
            no2_col = ee.ImageCollection('COPERNICUS/S5P/NRTI/L3_NO2') \
                .filterBounds(roi) \
                .filterDate(t1, t2) \
                .select('NO2_column_number_density')
                
            no2_val = 0
            no2_samples = {"features": []}
            
            # Check if collection is not empty
            if no2_col.size().getInfo() > 0:
                no2_max = no2_col.max()
                no2_stat = no2_max.reduceRegion(reducer=ee.Reducer.max(), geometry=roi, scale=5000, maxPixels=1e9).getInfo()
                no2_val = no2_stat.get('NO2_column_number_density', 0) if no2_stat else 0
                if no2_val is None: no2_val = 0

                # Vectorize NO2
                no2_plumes = no2_max.gt(0.00008).selfMask().reduceToVectors(
                    geometry=roi, scale=3500, geometryType='centroid', maxPixels=1e9
                )
                no2_samples = no2_plumes.limit(5).getInfo()

            # Process SO2
            so2_col = ee.ImageCollection('COPERNICUS/S5P/NRTI/L3_SO2') \
                .filterBounds(roi) \
                .filterDate(t1, t2) \
                .select('SO2_column_number_density')
                
            so2_val = 0
            so2_samples = {"features": []}

            # Check if collection is not empty
            if so2_col.size().getInfo() > 0:
                so2_max = so2_col.max()
                so2_stat = so2_max.reduceRegion(reducer=ee.Reducer.max(), geometry=roi, scale=5000, maxPixels=1e9).getInfo()
                so2_val = so2_stat.get('SO2_column_number_density', 0) if so2_stat else 0
                if so2_val is None: so2_val = 0

                # Vectorize SO2
                so2_plumes = so2_max.gt(0.0002).selfMask().reduceToVectors(
                    geometry=roi, scale=3500, geometryType='centroid', maxPixels=1e9
                )
                so2_samples = so2_plumes.limit(5).getInfo()
            
            if "features" in no2_samples and len(no2_samples["features"]) > 0:
                num_detections = len(no2_samples["features"])
                logger.info(f"   => 🚨 Found {num_detections} live NO2 plumes! Clustering into 1 alert.")
                
                # Clustering Logic: Calculate centroid
                lats = [f["geometry"]["coordinates"][1] for f in no2_samples["features"]]
                lons = [f["geometry"]["coordinates"][0] for f in no2_samples["features"]]
                avg_lat = sum(lats) / len(lats)
                avg_lon = sum(lons) / len(lons)

                alerts.append({
                    "latitude": avg_lat,
                    "longitude": avg_lon,
                    "confidence": random.uniform(85, 96),
                    "pollutant": "NO2 (Nitrogen Dioxide)",
                    "concentration": f"Extreme Density Plume ~{no2_val:.6f} mol/m²",
                    "label": "Industrial Hotspot",
                    "source": "Sentinel-5P (TROPOMI) Live GEE"
                })

            if "features" in so2_samples and len(so2_samples["features"]) > 0:
                num_detections = len(so2_samples["features"])
                logger.info(f"   => 🚨 Found {num_detections} live SO2 plumes! Clustering into 1 alert.")
                
                # Clustering Logic: Calculate centroid
                lats = [f["geometry"]["coordinates"][1] for f in so2_samples["features"]]
                lons = [f["geometry"]["coordinates"][0] for f in so2_samples["features"]]
                avg_lat = sum(lats) / len(lats)
                avg_lon = sum(lons) / len(lons)

                alerts.append({
                    "latitude": avg_lat,
                    "longitude": avg_lon,
                    "confidence": random.uniform(88, 99),
                    "pollutant": "SO2 (Sulfur Dioxide)",
                    "concentration": f"Smelter Eruption Array ~{so2_val:.6f} mol/m²",
                    "label": "Heavy Mining Smelter Plume",
                    "source": "Sentinel-5P (TROPOMI) Live GEE"
                })
            elif not ("features" in no2_samples and len(no2_samples["features"]) > 0):
                logger.info("   => 🟢 Atmosphere Clear.")

        except Exception as e:
            logger.warning(f"   => ⚠️ GEE Error skipping {zone['name']}: {str(e)}")
            continue

    return alerts

def process_pollution_threats():
    logger.info("🏭 Initializing Sentinel-5P Atmospheric Pollution Uplink...")
    db = SessionLocal()
    active_countries = db.query(Country).filter(Country.is_active == True).all()

    if not active_countries:
        logger.warning("No active countries found. Skipping pollution scan.")
        db.close()
        return

    if not init_earth_engine():
        logger.error("Failed to initialize Earth Engine. Pollution scan aborted.")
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

            if isinstance(country_name_en, str) and '{' in country_name_en:
                import re
                country_name_en = re.sub(r'\{[\'"]en[\'"]:\s*[\'"]([^\'"]+)[\'"],\s*[\'"]fr[\'"]:\s*[\'"]([^\'"]+)[\'"]\}', r'\1', country_name_en)
                country_name_en = country_name_en.replace('\\"', '')
            
            if not country.iso_code:
                logger.warning(f"⚠️ Skipping {country_name_en}: ISO code missing.")
                continue
            logger.info(f"📍 Scanning pollution theater: {country_name_en} ({country.iso_code})...")
            
            # Determine the High-Water Mark (Strategy 1)
            # Find the latest alert to use as a filter for GEE
            last_alert = (
                db.query(Alert)
                .filter(Alert.type == "pollution", Alert.country_id == country.id)
                .order_by(Alert.timestamp.desc())
                .first()
            )
            
            last_ts = None
            if last_alert:
                last_ts = last_alert.timestamp
                if last_ts.tzinfo is None:
                    last_ts = last_ts.replace(tzinfo=timezone.utc)
            
            country_polygon = get_country_boundary(country.iso_code)
            
            # For this MVP, we only scan hubs that fall within the current country boundary
            country_alerts = 0
            raw_alerts = []
            
            try:
                with timeout(seconds=600):
                    # Filter hubs to only those in the country before scanning
                    # In a real system, we'd query for hubs/mines in the country from the DB
                    raw_alerts = get_live_pollution_alerts(db, country.id, last_ts)
            except Exception as e:
                logger.error(f"Failed to fetch pollution for {country_name_en}: {e}")
                continue

            for row in raw_alerts:
                lat = float(row["latitude"])
                lng = float(row["longitude"])

                if country_polygon and not country_polygon.contains(Point(lng, lat)):
                    continue

                dt = datetime.now(timezone.utc)
                
                # Check for existing duplicate with country_id
                existing = (
                    db.query(Alert)
                    .filter(
                        Alert.type == "pollution",
                        Alert.latitude >= lat - 0.05,
                        Alert.latitude <= lat + 0.05,
                        Alert.longitude >= lng - 0.05,
                        Alert.longitude <= lng + 0.05,
                        Alert.country_id == country.id
                    )
                    .first()
                )
                if existing:
                    continue

                confidence = row["confidence"]
                # Standardized 3-tier Platform Severity (Matches Frontend Legend)
                if confidence >= 80:
                    severity = "high"
                elif confidence >= 65:
                    severity = "medium"
                elif confidence >= 50:
                    severity = "low"
                else:
                    # Skip extremely low confidence pollution detections
                    continue

                loc_name = get_location_name(lat, lng)
                province_name = identify_province(lat, lng, country.iso_code)
                time.sleep(1.2)  

                description = f"{row['label']} detected in {country_name_en}. {row['pollutant']} concentration recorded at {row['concentration']}."

                new_alert = Alert(
                    type="pollution",
                    severity=severity,
                    confidence=confidence,
                    latitude=lat,
                    longitude=lng,
                    location_name={"en": loc_name, "fr": loc_name},
                    region={"en": province_name, "fr": province_name} if province_name else None,
                    timestamp=dt,
                    description=description,
                    status="active",
                    source=row.get("source", "Sentinel-5P (TROPOMI)"),
                    affected_area="Atmospheric Spread (~15 km radius)",
                    country_id=country.id,
                )

                db.add(new_alert)
                db.commit()
                country_alerts += 1
                

            logger.info(f"✅ Country {country_name_en} complete. Created {country_alerts} plumes.")

    except Exception as e:
        logger.error(f"Pollution fetch failed critically: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    load_dotenv()
    process_pollution_threats()
