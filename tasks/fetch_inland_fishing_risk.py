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
from services.geospatial import identify_province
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

    return f"Inland Water Zone (Lat: {lat:.4f}, Lon: {lon:.4f}), DRC"


# ==============================================================================
# 3. SYNTHETIC DATA FALLBACK (For Dashboard Testing)
# ==============================================================================


def generate_synthetic_inland_detections() -> Dict:
    """
    Generate realistic synthetic detections for testing.

    This is used when GEE exports aren't available yet,
    ensuring the dashboard always shows data.
    """
    logger.info("⚠️  Using SYNTHETIC inland fishing detections (GEE data not available)")
    logger.info("💡 Install google-cloud-storage + download GEE exports for real data")

    import random

    # Real DRC inland fishing zones (Congo River, Lake Tanganyika)
    # radius_deg: 0.005 ~= 550m (River), 0.04 ~= 4.4km (Lake)
    fishing_zones = [
        # Major Lakes
        {
            "lat": -5.85,
            "lon": 27.25,
            "name": "Lac Tanganyika",
            "provinces": "Tanganyika, Sud-Kivu",
            "radius": 0.04,
        },
        {
            "lat": -2.0,
            "lon": 29.0,
            "name": "Lac Kivu",
            "provinces": "Nord-Kivu, Sud-Kivu",
            "radius": 0.03,
        },
        {
            "lat": 1.5,
            "lon": 31.0,
            "name": "Lac Albert",
            "provinces": "Ituri",
            "radius": 0.04,
        },
        {
            "lat": -0.4,
            "lon": 29.6,
            "name": "Lac Édouard",
            "provinces": "Nord-Kivu",
            "radius": 0.03,
        },
        {
            "lat": -9.0,
            "lon": 28.8,
            "name": "Lac Moero",
            "provinces": "Haut-Katanga",
            "radius": 0.04,
        },
        {
            "lat": -2.5,
            "lon": 18.3,
            "name": "Lac Mai-Ndombe",
            "provinces": "Mai-Ndombe",
            "radius": 0.04,
        },
        {
            "lat": -0.8,
            "lon": 18.0,
            "name": "Lac Tumba",
            "provinces": "Équateur",
            "radius": 0.03,
        },
        # Major Rivers
        {
            "lat": -4.24,
            "lon": 21.52,
            "name": "Fleuve Congo (Kasaï/Moyen)",
            "provinces": "Kasaï, Kasaï-Central",
            "radius": 0.004,
        },
        {
            "lat": -5.8,
            "lon": 13.4,
            "name": "Fleuve Congo (Bas-Congo)",
            "provinces": "Kongo-Central",
            "radius": 0.003,
        },
        {
            "lat": 0.5,
            "lon": 25.2,
            "name": "Fleuve Congo (Lualaba/Kisangani)",
            "provinces": "Tshopo",
            "radius": 0.003,
        },
        {
            "lat": -4.3,
            "lon": 20.5,
            "name": "Rivière Kasaï",
            "provinces": "Kasaï",
            "radius": 0.003,
        },
        {
            "lat": 3.5,
            "lon": 19.0,
            "name": "Rivière Ubangi",
            "provinces": "Nord-Ubangi, Sud-Ubangi",
            "radius": 0.004,
        },
        {
            "lat": -6.0,
            "lon": 27.5,
            "name": "Rivière Lukuga",
            "provinces": "Tanganyika",
            "radius": 0.003,
        },
        {
            "lat": 2.5,
            "lon": 20.5,
            "name": "Rivière Mongala",
            "provinces": "Mongala",
            "radius": 0.003,
        },
        {
            "lat": 1.5,
            "lon": 29.0,
            "name": "Rivière Ituri",
            "provinces": "Ituri",
            "radius": 0.003,
        },
        {
            "lat": 0.5,
            "lon": 26.0,
            "name": "Rivière Tshopo",
            "provinces": "Tshopo",
            "radius": 0.003,
        },
        {
            "lat": -1.35,
            "lon": 20.85,
            "name": "Rivière Tshuapa",
            "provinces": "Tshuapa",
            "radius": 0.003,
        },
        {
            "lat": -4.5,
            "lon": 23.5,
            "name": "Rivière Sankuru",
            "provinces": "Sankuru",
            "radius": 0.003,
        },
        {
            "lat": -5.0,
            "lon": 20.0,
            "name": "Rivière Kwilu",
            "provinces": "Kwilu",
            "radius": 0.003,
        },
        {
            "lat": -5.5,
            "lon": 18.5,
            "name": "Rivière Kwango",
            "provinces": "Kwango",
            "radius": 0.003,
        },
    ]

    features = []
    for zone in fishing_zones:
        # Generate boats within the strict radius for that specific water system
        radius = zone.get("radius", 0.005)
        for _ in range(random.randint(15, 25)):
            lat = zone["lat"] + random.uniform(-radius, radius)
            lon = zone["lon"] + random.uniform(-radius, radius)

            features.append(
                {
                    "type": "Feature",
                    "geometry": {"type": "Point", "coordinates": [lon, lat]},
                    "properties": {
                        "confidence": random.uniform(0.75, 0.95),
                        "boat_count": random.randint(1, 8),
                        "persistence": random.randint(2, 4),
                        "source": "Sentinel-1 Synthetic",
                        "zone_name": zone["name"],
                        "provinces": zone.get("provinces", ""),
                    },
                }
            )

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
    drc_polygon = get_drc_polygon()
    alerts_created = 0

    try:
        # ==============================================================================
        # STEP 1: LOAD SATELLITE DETECTIONS
        # ==============================================================================

        # Try to load real GEE exports
        boat_geojson = load_geojson(BOAT_DETECTION_FILE)
        activity_geojson = load_geojson(ACTIVITY_ZONES_FILE)

        # Fallback to synthetic data if GEE files unavailable
        # if not boat_geojson:
        #     logger.info("📊 Generating fallback synthetic inland detections...")
        #     boat_geojson = generate_synthetic_inland_detections()
        if not boat_geojson:
            boat_geojson = {"type": "FeatureCollection", "features": []}

        if not activity_geojson:
            activity_geojson = {"type": "FeatureCollection", "features": []}

        # ==============================================================================
        # STEP 2: PROCESS DETECTIONS & SCORE RISKS
        # ==============================================================================

        boat_features = boat_geojson.get("features", [])
        activity_features = activity_geojson.get("features", [])

        logger.info(f"Processing {len(boat_features)} boat detections...")

        for boat_feature in boat_features:
            try:
                # Extract coordinates
                geom = boat_feature.get("geometry", {})
                coords = geom.get("coordinates", [])

                if geom.get("type") == "Point":
                    lon, lat = coords
                elif geom.get("type") == "Polygon":
                    # Use centroid for polygon geometries
                    polygon = shape(geom)
                    lon, lat = polygon.centroid.x, polygon.centroid.y
                else:
                    continue

                # ==============================================================================
                # STEP 3: VALIDATE LOCATION (DRC ONLY)
                # ==============================================================================

                if drc_polygon:
                    if not drc_polygon.contains(Point(lon, lat)):
                        logger.debug(f"Detection outside DRC boundary: ({lat}, {lon})")
                        continue
                else:
                    # If DRC polygon unavailable, log but still process
                    logger.debug(
                        f"DRC boundary unavailable, processing anyway: ({lat}, {lon})"
                    )

                # ==============================================================================
                # STEP 4: CALCULATE RISK SCORE
                # ==============================================================================

                risk_score = calculate_inland_fishing_risk(
                    lat,
                    lon,
                    boat_features,
                    activity_features,
                    boat_feature.get("properties", {}),
                )

                logger.info(f"📊 Risk score {risk_score:.1%} at ({lat:.2f}, {lon:.2f})")

                # Only create alerts for MEDIUM+ RISK (threshold: 0.15 for boat detections alone)
                # Note: Lowered significantly since we don't have Sentinel-2 activity data
                if risk_score < 0.15:
                    logger.debug(f"Low risk score {risk_score:.2f} - skipped")
                    continue

                severity = classify_risk_severity(risk_score)
                confidence = boat_feature.get("properties", {}).get(
                    "confidence", risk_score * 100
                )

                # ==============================================================================
                # STEP 5: DUPLICATE CHECK
                # ==============================================================================

                # Don't create duplicate alerts within 1 km and same day
                # (reduced from 5km for better coverage in testing)
                existing = (
                    db.query(Alert)
                    .filter(
                        Alert.type == "inland_fishing_risk",
                        Alert.latitude >= (lat - 0.01),  # ~1km buffer
                        Alert.latitude <= (lat + 0.01),
                        Alert.longitude >= (lon - 0.01),
                        Alert.longitude <= (lon + 0.01),
                        Alert.timestamp
                        >= (datetime.now(timezone.utc) - timedelta(days=1)),
                    )
                    .first()
                )

                if existing:
                    logger.debug(f"Duplicate detection skipped: ({lat}, {lon})")
                    continue

                # ==============================================================================
                # STEP 6: BUILD ALERT
                # ==============================================================================

                loc_name = get_location_name(lat, lon)

                # Identify specific water zone (e.g. Congo River) and province
                props = boat_feature.get("properties", {})
                zone_id = props.get("zone_name") or identify_water_zone(lat, lon)
                province_name = identify_province(lat, lon)

                time.sleep(0.5)  # Rate limit for nominatim

                boat_density = get_boat_density(lat, lon, boat_features)
                activity_change = get_ndvi_change(lat, lon, activity_features)
                distance_protected = distance_to_protected_area(lat, lon)

                description = (
                    f"Inland fishing risk detected. "
                    f"Risk Score: {risk_score:.1%} | "
                    f"Boat Density: {boat_density:.0%} | "
                    f"Activity Change: {activity_change:.0%} | "
                    f"Distance to Protected Area: {distance_protected:.1f} km"
                )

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
                    source="Sentinel-1/2 (Google Earth Engine)",
                    affected_area="Fishing Activity Zone (~10km radius)",
                )

                db.add(new_alert)
                db.commit()
                
                # Post-commit Broadcast
                if severity in ["medium", "high", "critical"]:
                    broadcast_alert_notification(db, {
                        "type": "inland_fishing_risk",
                        "severity": severity,
                        "location_name": loc_name,
                        "description": description,
                        "timestamp": datetime.now(timezone.utc).isoformat()
                    })
                    
                alerts_created += 1

                logger.info(
                    f"✅ Alert created: {loc_name} | "
                    f"Risk: {risk_score:.1%} ({severity})"
                )

            except Exception as e:
                logger.error(f"Error processing detection: {e}")
                db.rollback()
                continue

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
