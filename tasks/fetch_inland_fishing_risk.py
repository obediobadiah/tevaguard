"""
TEVAGUARD — Inland Fishing Risk Detection Pipeline

Processes Sentinel-1 (radar boats) + Sentinel-2 (water + activity) data
from Google Earth Engine to produce high-confidence inland fishing alerts.

STRICT MODE: Only real data from GEE exports is processed. No synthetic fallbacks.
"""

import os
import sys
import json
import logging
import time
from datetime import datetime, timezone, timedelta
from typing import List, Dict, Optional
from pathlib import Path

# pyrefly: ignore [missing-import]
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
    Returns None if file doesn't exist.
    """
    if not file_path.exists():
        logger.warning(f"File not found: {file_path}")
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


def get_location_name(lat: float, lon: float) -> str:
    """Reverse geocode coordinates using OpenStreetMap Nominatim for highly detailed routing."""
    try:
        import requests
        # Nominatim strictly requires a custom User-Agent to avoid blocking
        headers = {"User-Agent": "TevaGuard_Environmental_Monitor/1.0"}
        # Zoom 18 provides full street-level granularity (Avenue, Quarter, City, Province)
        url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}&zoom=18&addressdetails=1"

        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()

            # Nomintim's display_name inherently builds a comma-separated string from
            # Street -> Suburb/Quarter -> City -> Province -> Country
            # So we can just use the full string!
            display_name = data.get("display_name")
            if display_name:
                return f"{display_name}"

    except Exception as e:
        logger.warning(f"Reverse geocoding failed for ({lat}, {lon}): {str(e)}")

    return f"Remote Inland Coordinates (Lat: {lat:.4f}, Lon: {lon:.4f})"


# ==============================================================================
# 2. MAIN PROCESSING FUNCTION
# ==============================================================================


def fetch_inland_fishing_alerts():
    """
    Main pipeline:
    1. Load GeoJSON exports from Google Earth Engine
    2. Calculate risk scores for each detection
    3. Create alerts in database
    """

    logger.info("🚀 Initializing Inland Fishing Risk Detection Pipeline (STRICT MODE)...")

    db = SessionLocal()
    active_countries = db.query(Country).filter(Country.is_active == True).all()
    
    if not active_countries:
        logger.warning("No active countries found in database. Skipping pipeline.")
        return 0

    alerts_created = 0

    try:
        # Load satellite detections
        boat_geojson = load_geojson(BOAT_DETECTION_FILE)
        activity_geojson = load_geojson(ACTIVITY_ZONES_FILE)

        if not boat_geojson:
            logger.warning("⚠️ No real boat detection data found. Scan aborted for data integrity.")
            return 0
            
        boat_features = boat_geojson.get("features", [])
        activity_features = activity_geojson.get("features", []) if activity_geojson else []

        # Iterate over each active country theater
        for country in active_countries:
            # Robust name extraction
            raw_name = country.name
            if isinstance(raw_name, dict):
                country_name_en = raw_name.get('en', str(raw_name))
            elif isinstance(raw_name, str) and raw_name.startswith('{'):
                try:
                    import json
                    country_name_en = json.loads(raw_name).get('en', raw_name)
                except:
                    country_name_en = raw_name
            else:
                country_name_en = str(raw_name)

            # Final regex scrub for nested stringified JSON
            if isinstance(country_name_en, str) and '{' in country_name_en:
                import re
                country_name_en = re.sub(r'\{[\'"]en[\'"]:\s*[\'"]([^\'"]+)[\'"],\s*[\'"]fr[\'"]:\s*[\'"]([^\'"]+)[\'"]\}', r'\1', country_name_en)
                country_name_en = country_name_en.replace('\\"', '')
            
            if not country.iso_code:
                continue

            logger.info(f"📍 Processing theater: {country_name_en} ({country.iso_code})...")
            
            # Determine the High-Water Mark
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
            
            # FILE-LEVEL HIGH-WATER MARK
            if last_ts and BOAT_DETECTION_FILE.exists():
                file_mtime = datetime.fromtimestamp(BOAT_DETECTION_FILE.stat().st_mtime, tz=timezone.utc)
                if file_mtime <= last_ts:
                    logger.info(f"⏭️  High-Water Mark: File ({file_mtime.strftime('%Y-%m-%d %H:%M')}) is not newer than last alert.")
                    continue
            
            country_polygon = get_country_boundary(country.iso_code)
            country_alerts = 0

            for boat_feature in boat_features:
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

                    # Validate Location
                    if country_polygon:
                        if not country_polygon.contains(Point(lon, lat)):
                             continue

                    # Calculate Risk Score
                    risk_score = calculate_inland_fishing_risk(
                        lat,
                        lon,
                        boat_features,
                        activity_features,
                        boat_feature.get("properties", {}),
                    )

                    # Standardized 0.50 floor for 'low' severity and above
                    if risk_score < 0.50:
                        continue

                    severity = classify_risk_severity(risk_score)
                    if not severity:
                        # Skip low severity threats to maintain platform standards
                        continue

                    confidence = boat_feature.get("properties", {}).get(
                        "confidence", risk_score * 100
                    )

                    # Duplicate Check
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

                    # Build Alert
                    loc_name = get_location_name(lat, lon)
                    province_name = identify_province(lat, lon, country.iso_code)
                    time.sleep(1) # Respect OSM Nominatim rate limit

                    description = (
                        f"Inland fishing risk detected in {country_name_en}. "
                        f"Risk Score: {risk_score:.1%} | "
                        f"Distance to Protected Area: {distance_to_protected_area(lat, lon):.1f} km"
                    )

                    new_alert = Alert(
                        type="inland_fishing_risk",
                        severity=severity,
                        confidence=float(confidence),
                        latitude=lat,
                        longitude=lon,
                        location_name={"en": loc_name, "fr": loc_name},
                        region={"en": province_name, "fr": province_name} if province_name else None,
                        timestamp=datetime.now(timezone.utc),
                        description=description,
                        status="active",
                        source=boat_feature.get("properties", {}).get("source", "Sentinel-1/2 (Google Earth Engine)"),
                        affected_area="Fishing Activity Zone (~10km radius)",
                        country_id=country.id,
                    )

                    db.add(new_alert)
                    db.commit()
                        
                    alerts_created += 1
                    country_alerts += 1

                except Exception as e:
                    logger.error(f"Error processing detection: {e}")
                    db.rollback()
                    continue
            
            logger.info(f"✅ Country {country_name_en} processed. Real alerts created: {country_alerts}")

        return alerts_created

    except Exception as e:
        logger.error(f"Pipeline failed: {e}", exc_info=True)
        db.rollback()
        return 0
    finally:
        db.close()


if __name__ == "__main__":
    load_dotenv()
    INLAND_GEE_OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    fetch_inland_fishing_alerts()
