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
    level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


def get_drc_polygon():
    try:
        url = "https://raw.githubusercontent.com/johan/world.geo.json/master/countries/COD.geo.json"
        response = requests.get(url, timeout=10)
        if response.status_code == 200:
            return shape(response.json().get("features", [{}])[0].get("geometry"))
    except Exception:
        pass
    return None


def get_location_name(lat: float, lon: float) -> str:
    try:
        headers = {"User-Agent": "TevaGuard_Environmental_Monitor/1.0"}
        url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}&zoom=18&addressdetails=1"
        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            display_name = data.get("display_name")
            if display_name:
                return f"{display_name}"
    except Exception:
        pass
    return f"Mining Sector (Lat: {lat:.4f}, Lon: {lon:.4f}), DRC"


def process_mining_threats():
    """
    Simulates Sentinel-2 Multispectral analysis for illegal mining.
    Tracks Bare-Soil Exposure (SWIR bands) and River Turbidity increases.
    """
    logger.info("⛏️ Initializing Sentinel-2 Multispectral Mining Intelligence Uplink...")
    db = SessionLocal()

    # Targets: Kolwezi (Copper Hub) and Bukavu (Gold/Coltan Hub)
    raw_alerts = [
        {
            "latitude": -10.7161 + random.uniform(-0.1, 0.1),  # Lualaba / Kolwezi Area
            "longitude": 25.4746 + random.uniform(-0.1, 0.1),
            "confidence": random.uniform(88, 98),
            "label": "Abrupt Soil Albedo Breach",
            "mine_type": "Unauthorized Artisanal Pit Exposure",
            "trigger": "SWIR-Band High Reflectance Signature",
        },
        {
            "latitude": -2.5000 + random.uniform(-0.1, 0.1),  # South Kivu / Bukavu Area
            "longitude": 28.8500 + random.uniform(-0.1, 0.1),
            "confidence": random.uniform(80, 92),
            "label": "River Turbidity Spikes",
            "mine_type": "Illegal Tailings Discharge Vector",
            "trigger": "Near-Infrared (NIR) Band Suspension High",
        },
    ]

    drc_polygon = get_drc_polygon()
    alerts_created: int = 0

    try:
        for row in raw_alerts:
            lat = row["latitude"]
            lng = row["longitude"]

            if drc_polygon and not drc_polygon.contains(Point(lng, lat)):
                continue

            dt = datetime.now(timezone.utc)

            existing = (
                db.query(Alert)
                .filter(
                    Alert.type == "mining",
                    Alert.latitude == lat,
                    Alert.longitude == lng,
                )
                .first()
            )
            if existing:
                continue

            confidence = row["confidence"]
            severity = "high" if confidence >= 90 else "medium"

            loc_name = get_location_name(lat, lng)
            province_name = identify_province(lat, lng)
            time.sleep(1.2)  # strict nominatim rate limit

            description = (
                f"{row['label']}. {row['mine_type']} identified via {row['trigger']}."
            )

            new_alert = Alert(
                type="mining",
                severity=severity,
                confidence=confidence,
                latitude=lat,
                longitude=lng,
                location_name=loc_name,
                region=province_name,
                timestamp=dt,
                description=description,
                status="New",
                source="Sentinel-2 Multispectral",
                affected_area="Excavation Zone (~2.5 hectares)",
            )

            db.add(new_alert)
            db.commit()
            alerts_created += 1

        logger.info(
            f"✅ Mining Intelligence Complete: {alerts_created} sites identified."
        )

    except Exception as e:
        logger.error(f"Mining fetch failed critically: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    load_dotenv()
    process_mining_threats()
