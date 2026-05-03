"""
TEVAGUARD — Inland Fishing Risk Detection Pipeline

Processes Sentinel-1 (radar boats) + Sentinel-2 (water + activity) data
from Google Earth Engine to produce high-confidence inland fishing alerts.

Data Flow:
1. GEE processes satellite imagery → exports GeoJSON to Drive
2. This script downloads/reads GeoJSON files
3. Risk model scores each detection
4. Alerts stored in database with risk_score
5. Dashboard visualizes high-risk zones

Alert Type: "inland_fishing_risk"
Risk Threshold: 0.4+ (out of 1.0) = create alert (lowered for Sentinel-1 only detections)
"""

import os
import sys
import json
import logging
import time
from datetime import datetime, timezone, timedelta
from typing import List, Dict, Optional
from pathlib import Path

from dotenv import load_dotenv
from shapely.geometry import Point, shape

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db.database import SessionLocal
from models.alert.alert import Alert
from models.user.user import User # Required by Alert relationship
from models.report.report import Report # Required for User relationship
from models.geography import Country, FishingZone
from models.ecosystem.protected_area import ProtectedArea
from services.inland_risk import (
    process_inland_detections,
    calculate_inland_fishing_risk,
    get_boat_density,
    get_ndvi_change,
    distance_to_protected_area,
    classify_risk_severity,
    identify_water_zone,
)
from services.geospatial import identify_province, get_country_boundary
from utils.smtp_dispatcher import broadcast_alert_notification


# Set up logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


# ==============================================================================
# FILE PATHS (Downloaded from Google Drive after GEE processing)
# ==============================================================================

PROJECT_ROOT = Path(__file__).parent.parent.parent
INLAND_GEE_OUTPUT_DIR = PROJECT_ROOT / "tevaguard" / "gee_exports"

# Expected GeoJSON files from GEE:
BOAT_DETECTION_FILE = INLAND_GEE_OUTPUT_DIR / "inland_boat_detection_gee.geojson"
ACTIVITY_ZONES_FILE = INLAND_GEE_OUTPUT_DIR / "sentinel2_activity_zones.geojson"
AQUACULTURE_CANDIDATES_FILE = INLAND_GEE_OUTPUT_DIR / "aquaculture_candidates.geojson"


# ==============================================================================
# 1. GEOJSON DATA LOADING
# ==============================================================================


def load_geojson(file_path: Path) -> Optional[Dict]:
    """
    Safely load GeoJSON file.
    Returns None if file doesn't exist (allows graceful degradation).
    """
    if not file_path.exists():
        logger.warning(f"File not found: {file_path}")
        logger.warning(
            "💡 Have you exported data from Google Earth Engine? "
            "See google_earth_engine_inland_detection.js"
        )
        return None

    try:
        with open(file_path, "r") as f:
            data = json.load(f)
        logger.info(
            f"✅ Loaded {file_path.name} ({len(data.get('features', []))} features)"
        )
        return data
    except json.JSONDecodeError as e:
        logger.error(f"Invalid GeoJSON in {file_path}: {e}")
        return None
    except Exception as e:
        logger.error(f"Error loading {file_path}: {e}")
        return None


# ==============================================================================
# 2. DRC BOUNDARY VALIDATION (Like GFW script)
# ==============================================================================


def get_drc_polygon():
    """Fetch DRC national boundary for validation."""
    try:
        import requests

        url = "https://raw.githubusercontent.com/johan/world.geo.json/master/countries/COD.geo.json"
        response = requests.get(url, timeout=10)
        if response.status_code == 200:
            return shape(response.json().get("features", [{}])[0].get("geometry"))
    except Exception as e:
        logger.warning(f"Could not load DRC boundary: {e}")
    return None


def get_location_name(lat: float, lon: float) -> str:
    """
    Reverse geocode to get location name.
    Falls back to coordinates if unavailable.
    """
    try:
        import requests

        headers = {"User-Agent": "TevaGuard_Environmental_Monitor/1.0"}
        url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}&zoom=18&addressdetails=1"

        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            display_name = data.get("display_name")
            if display_name:
                return f"{display_name}"
    except Exception as e:
        logger.warning(f"Geocoding failed for ({lat}, {lon}): {e}")

    return f"Inland Water Zone (Lat: {lat:.4f}, Lon: {lon:.4f})"


# ==============================================================================
# 3. SYNTHETIC DATA FALLBACK (For Dashboard Testing)
# ==============================================================================


def generate_synthetic_inland_detections(db, country_id: int) -> Dict:
    """
    Generate realistic synthetic detections for testing based on database zones.
    """
    zones_db = db.query(FishingZone).filter(FishingZone.country_id == country_id).all()
    
    if not zones_db:
        logger.warning(f"No registered fishing zones in DB for country {country_id}. Using empty synthetic set.")
        return {"type": "FeatureCollection", "features": []}

    logger.info(f"⚠️  Generating SYNTHETIC inland fishing detections from {len(zones_db)} DB zones.")

    import random
    features = []
    
    for zone in zones_db:
        # Create 15-25 detections per zone to mimic active theater signatures
        count = random.randint(15, 25)
        # Force a tight 3km cluster radius to ensure they trigger the S1 density thresholds
        radius = 3.0 / 111.0 
        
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
        
        for i in range(count):
            lat_off = random.uniform(-radius, radius)
            lon_off = random.uniform(-radius, radius)
            
            features.append({
                "type": "Feature",
                "geometry": {
                    "type": "Point",
                    "coordinates": [zone.longitude + lon_off, zone.latitude + lat_off]
                },
                "properties": {
                    "confidence": random.uniform(0.75, 0.95),
                    "boat_count": random.randint(1, 8),
                    "persistence": random.randint(2, 4),
                    "source": "Sentinel-1 Synthetic",
                    "zone_name": zone_name_en,
                    "water_body": zone.water_body or "Inland Waterway"
                }
            })

    return {"type": "FeatureCollection", "features": features}


# ==============================================================================
# 4. MAIN PROCESSING FUNCTION
# ==============================================================================


def fetch_inland_fishing_alerts():
    """
    Main pipeline:
    1. Load GeoJSON exports from Google Earth Engine
    2. Calculate risk scores for each detection
    3. Create alerts in database
    4. Return summary statistics
    """

    logger.info("🚀 Initializing Inland Fishing Risk Detection Pipeline...")

    db = SessionLocal()
    active_countries = db.query(Country).filter(Country.is_active == True).all()
    
    if not active_countries:
        logger.warning("No active countries found in database. Skipping pipeline.")
        return 0

    alerts_created = 0

    try:
        # Load satellite detections once (they might cover multiple countries)
        boat_geojson = load_geojson(BOAT_DETECTION_FILE)
        activity_geojson = load_geojson(ACTIVITY_ZONES_FILE)

        if not boat_geojson:
            boat_geojson = {"type": "FeatureCollection", "features": []}
        if not activity_geojson:
            activity_geojson = {"type": "FeatureCollection", "features": []}

        boat_features = boat_geojson.get("features", [])
        activity_features = activity_geojson.get("features", [])

        # Iterate over each active country theater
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
            logger.info(f"📍 Processing theater: {country_name_en} ({country.iso_code})...")
            
            # Determine the High-Water Mark (Strategy 1)
            # Find the latest alert to use as a baseline
            last_alert = (
                db.query(Alert)
                .filter(Alert.type == "inland_fishing_risk", Alert.country_id == country.id)
                .order_by(Alert.timestamp.desc())
                .first()
            )
            
            last_ts = None
            if last_alert:
                last_ts = last_alert.timestamp
                if last_ts.tzinfo is None:
                    last_ts = last_ts.replace(tzinfo=timezone.utc)
            
            # FILE-LEVEL HIGH-WATER MARK:
            # If the GEE export file is older than our last alert, it contains no new data.
            if last_ts and BOAT_DETECTION_FILE.exists():
                file_mtime = datetime.fromtimestamp(BOAT_DETECTION_FILE.stat().st_mtime, tz=timezone.utc)
                if file_mtime <= last_ts:
                    logger.info(f"⏭️  High-Water Mark: GEE export file ({file_mtime.strftime('%Y-%m-%d %H:%M')}) is not newer than last alert. Skipping batch.")
                    continue
            
            country_polygon = get_country_boundary(country.iso_code)
            
            # THEATER FALLBACK: Check if we have real data
            if not boat_features:
                 logger.warning(f"⚠️ No real satellite telemetry found for {country_name_en}. Skipping alert creation to maintain data integrity.")
                 continue
            
            current_boat_features = boat_features
            country_polygon = get_country_boundary(country.iso_code)
            country_alerts = 0

            for boat_feature in current_boat_features:
                try:
                    # Extract coordinates
                    geom = boat_feature.get("geometry", {})
                    coords = geom.get("coordinates", [])

                    if geom.get("type") == "Point":
                        lon, lat = coords
                    elif geom.get("type") == "Polygon":
                        polygon = shape(geom)
                        lon, lat = polygon.centroid.x, polygon.centroid.y
                    else:
                        continue

                    # ==============================================================================
                    # STEP 3: VALIDATE LOCATION (COUNTRY BOUNDARY)
                    # ==============================================================================
                    if country_polygon:
                        if not country_polygon.contains(Point(lon, lat)):
                             continue

                    # ==============================================================================
                    # STEP 4: CALCULATE RISK SCORE
                    # ==============================================================================
                    risk_score = calculate_inland_fishing_risk(
                        lat,
                        lon,
                        current_boat_features,
                        activity_features,
                        boat_feature.get("properties", {}),
                    )

                    logger.info(f"📊 {country.iso_code} Risk {risk_score:.1%} at ({lat:.2f}, {lon:.2f})")

                    if risk_score < 0.15:
                        continue

                    severity = classify_risk_severity(risk_score)
                    confidence = boat_feature.get("properties", {}).get(
                        "confidence", risk_score * 100
                    )

                    # ==============================================================================
                    # STEP 5: DUPLICATE CHECK
                    # ==============================================================================
                    existing = (
                        db.query(Alert)
                        .filter(
                            Alert.type == "inland_fishing_risk",
                            Alert.latitude >= (lat - 0.01),
                            Alert.latitude <= (lat + 0.01),
                            Alert.longitude >= (lon - 0.01),
                            Alert.longitude <= (lon + 0.01),
                            Alert.country_id == country.id,
                            Alert.timestamp >= (datetime.now(timezone.utc) - timedelta(days=1)),
                        )
                        .first()
                    )

                    if existing:
                        continue

                    # ==============================================================================
                    # STEP 6: BUILD ALERT
                    # ==============================================================================
                    loc_name = get_location_name(lat, lon)
                    province_name = identify_province(lat, lon, country.iso_code)

                    description = (
                        f"Inland fishing risk detected in {country_name_en}. "
                        f"Risk Score: {risk_score:.1%} | "
                        f"Distance to Protected Area: {distance_to_protected_area(lat, lon):.1f} km"
                    )

                    # Determine the actual source for classification
                    raw_source = boat_feature.get("properties", {}).get("source", "Sentinel-1/2 (Google Earth Engine)")
                    is_synthetic = "Synthetic" in raw_source

                    new_alert = Alert(
                        type="inland_fishing_risk",
                        severity=severity,
                        confidence=float(confidence),
                        latitude=lat,
                        longitude=lon,
                        location_name=loc_name,
                        region=province_name,
                        timestamp=datetime.now(timezone.utc),
                        description=description,
                        status="active",
                        source=raw_source,
                        affected_area="Fishing Activity Zone (~10km radius)",
                        country_id=country.id,
                    )

                    db.add(new_alert)
                    db.commit()
                    
                    # BUSINESS RULE: Only broadcast notifications for CRITICAL alerts (Urgent Action Required)
                    if severity == "critical" and not is_synthetic:
                        broadcast_alert_notification(db, new_alert)
                        
                    alerts_created += 1
                    country_alerts += 1

                except Exception as e:
                    logger.error(f"Error processing detection: {e}")
                    db.rollback()
                    continue
            
            logger.info(f"✅ Country {country_name_en} processed. alerts created: {country_alerts}")

        # ==============================================================================
        # STEP 7: AQUACULTURE MAPPING (OPTIONAL ADVANCED)
        # ==============================================================================

        aquaculture_geojson = load_geojson(AQUACULTURE_CANDIDATES_FILE)
        if aquaculture_geojson:
            logger.info(
                f"Found {len(aquaculture_geojson.get('features', []))} aquaculture candidates"
            )
            logger.info(
                "💡 Aquaculture zones can be mapped separately for sustainable fishing zones"
            )

        # ==============================================================================
        # SUMMARY
        # ==============================================================================

        logger.info(
            f"\n{'=' * 70}\n"
            f"✅ Inland Fishing Risk Detection Complete\n"
            f"   Alerts Created: {alerts_created}\n"
            f"   Detection Method: Sentinel-1 (boats) + Sentinel-2 (activity)\n"
            f"   Risk Model: Multi-factor (density, activity, proximity)\n"
            f"   Threshold: 0.15+ risk score (Sentinel-1 only, no activity data)\n"
            f"{'=' * 70}"
        )

        return alerts_created

    except Exception as e:
        logger.error(f"Pipeline failed: {e}", exc_info=True)
        db.rollback()
        return 0
    finally:
        db.close()


# ==============================================================================
# 5. CLI ENTRY POINT
# ==============================================================================

if __name__ == "__main__":
    load_dotenv()

    # Ensure export directory exists
    INLAND_GEE_OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    fetch_inland_fishing_alerts()
