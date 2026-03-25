import os
import sys
import logging
import time
import requests
import random
from datetime import datetime, timezone
from shapely.geometry import shape, Point
from dotenv import load_dotenv

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db.database import SessionLocal
from models.alert.alert import Alert
from services.geospatial import identify_province

# Set up logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Copernicus Data Space Ecosystem API (Placeholder for Sentinel-5P OData)
# Real Sentinel-5P NO2/CO processing typically requires downloading NetCDF slices and calculating matrix thresholds.
SENTINEL_5P_API_URL = "https://catalogue.dataspace.copernicus.eu/odata/v1/Products"


def get_drc_polygon():
    """Fetches the official DRC National Boundary to strictly filter false positives."""
    try:
        url = "https://raw.githubusercontent.com/johan/world.geo.json/master/countries/COD.geo.json"
        response = requests.get(url, timeout=10)
        if response.status_code == 200:
            return shape(response.json().get("features", [{}])[0].get("geometry"))
    except Exception as e:
        logger.error(f"Failed to load DRC Polygon Boundary: {e}")
    return None


def get_location_name(lat: float, lon: float) -> str:
    """Reverse geocode coordinates using OpenStreetMap Nominatim for highly detailed routing."""
    try:
        headers = {"User-Agent": "TevaGuard_Environmental_Monitor/1.0"}
        url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}&zoom=18&addressdetails=1"
        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            display_name = data.get("display_name")
            if display_name:
                return f"{display_name}"
    except Exception as e:
        logger.warning(f"Reverse geocoding failed for ({lat}, {lon}): {str(e)}")
    return f"Remote Uncharted Coordinates (Lat: {lat:.4f}, Lon: {lon:.4f}), DRC"


def process_pollution_threats():
    """
    Simulates Sentinel-5P atmospheric monitoring over known DRC industrial and mining sectors.
    In full production, this would parse OData TROPOMI NetCDF files for NO2/SO2 columns.
    """
    logger.info("🌫️ Initializing Copernicus Sentinel-5P TROPOMI Pollution Uplink...")
    db = SessionLocal()

    # Known industrial/mining hotzones in the DRC (Kolwezi, Lubumbashi, Kinshasa industrial, etc.)
    # We inject minor randomized geospatial drifting to simulate cloud movement.
    raw_alerts = [
        {
            "latitude": -10.7145 + random.uniform(-0.1, 0.1),
            "longitude": 25.4667 + random.uniform(-0.1, 0.1),
            "confidence": random.uniform(85, 99),
            "pollutant": "SO2 (Sulfur Dioxide)",
            "concentration": "3.5 DU (Exceeds WHO limits)",
            "label": "Heavy Mining Smelter Plume",
            "source": "Sentinel-5P (TROPOMI) / Simulated",
        },
        {
            "latitude": -11.6608 + random.uniform(-0.1, 0.1),
            "longitude": 27.4794 + random.uniform(-0.1, 0.1),
            "confidence": random.uniform(70, 95),
            "pollutant": "NO2 (Nitrogen Dioxide)",
            "concentration": "150 µg/m³ peak",
            "label": "Industrial Combustion Vector",
            "source": "Sentinel-5P (TROPOMI) / Simulated",
        },
        {
            "latitude": -5.8450 + random.uniform(-0.1, 0.1),
            "longitude": 13.0450 + random.uniform(-0.1, 0.1),
            "confidence": random.uniform(80, 99),
            "pollutant": "Oil Spill / VOC",
            "concentration": "High Coastal Surface Spread",
            "label": "Offshore Slick / Effluent Discharge",
            "source": "Sentinel-1 (SAR) / Simulated",
        },
    ]

    drc_polygon = get_drc_polygon()
    alerts_created: int = 0
    alerts_skipped: int = 0

    try:
        from typing import Any
        row: dict[str, Any]
        for row in raw_alerts:
            lat = row["latitude"]
            lng = row["longitude"]

            if drc_polygon and not drc_polygon.contains(Point(lng, lat)):
                alerts_skipped += 1
                continue

            # Check duplicates for today
            dt = datetime.now(timezone.utc)

            existing = (
                db.query(Alert)
                .filter(
                    Alert.type == "pollution",
                    Alert.latitude == lat,
                    Alert.longitude == lng,
                )
                .first()
            )
            if existing:
                continue

            # Severity calculation
            confidence = row["confidence"]
            if confidence >= 90:
                severity = "high"
            elif confidence >= 75:
                severity = "medium"
            else:
                severity = "low"

            loc_name = get_location_name(lat, lng)
            province_name = identify_province(lat, lng)
            time.sleep(1)

            description = f"{row['label']}. {row['pollutant']} concentration detected at {row['concentration']}. Trajectory analysis required."

            new_alert = Alert(
                type="pollution",
                severity=severity,
                confidence=confidence,
                latitude=lat,
                longitude=lng,
                location_name=loc_name,
                region=province_name,
                timestamp=dt,
                description=description,
                status="New",
                source=row["source"],
                affected_area="Atmospheric Plume (~5km radius)",
            )

            db.add(new_alert)
            db.commit()
            alerts_created += 1

        logger.info(
            f"✅ Pollution Intelligence Complete: {alerts_created} threats recorded. (Skipped out of bounds: {alerts_skipped})"
        )

    except Exception as e:
        logger.error(f"Pollution fetch failed critically: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    load_dotenv()
    process_pollution_threats()
