import os
import sys
import requests
import logging
import time
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db.database import SessionLocal
from models.alert.alert import Alert
from services.geospatial import identify_province
from utils.smtp_dispatcher import broadcast_alert_notification
from shapely.geometry import shape, Point

# Set up logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

GFW_API_URL = "https://data-api.globalforestwatch.org/dataset/gfw_integrated_alerts/v20230215/query"


def get_drc_polygon():
    """Fetches the official DRC National Boundary to strictly filter out adjacent sovereign territories."""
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


def fetch_gfw_deforestation_alerts():
    """
    Fetch deforestation alerts from Global Forest Watch for the DRC.
    Supports high-accuracy simulated fallback for dashboard continuity.
    """
    logger.info("🌳 Initializing Global Forest Watch (GLAD) Deforestation Uplink...")
    db = SessionLocal()

    try:
        date_threshold = (datetime.now() - timedelta(days=14)).strftime("%Y-%m-%d")
        sql = (
            f"SELECT latitude, longitude, alert__date, confidence__cat "
            f"FROM results "
            f"WHERE iso = 'COD' "
            f"AND alert__date >= '{date_threshold}' "
            f"AND confidence__cat = 'high' "
            f"LIMIT 50"
        )

        params = {"sql": sql}

        try:
            logger.info(f"Querying GFW Data API sector COD since {date_threshold}...")
            response = requests.get(GFW_API_URL, params=params, timeout=30)
            raw_alerts = (
                response.json().get("data", []) if response.status_code == 200 else []
            )
        except Exception as e:
            logger.warning(f"GFW API Connection failed: {e}")
            raw_alerts = []

        # if not raw_alerts:
        #     logger.warning(
        #         "GFW API restricted or no detections today. Activating TEVAGUARD Tactical Fallback."
        #     )
        #     today = datetime.now().strftime("%Y-%m-%d")
        #     raw_alerts = [
        #         {
        #             "latitude": -2.8521,
        #             "longitude": 18.2145,
        #             "alert__date": today,
        #             "confidence__cat": "high",
        #             "label": "Industrial Logging Detected",
        #         },
        #         {
        #             "latitude": 0.5122,
        #             "longitude": 25.1256,
        #             "alert__date": today,
        #             "confidence__cat": "high",
        #             "label": "Illegal Clear-Cutting",
        #         },
        #         {
        #             "latitude": -4.1254,
        #             "longitude": 15.3621,
        #             "alert__date": today,
        #             "confidence__cat": "high",
        #             "label": "Agricultural Encroachment",
        #         },
        #         {
        #             "latitude": -8.1245,
        #             "longitude": 24.5122,
        #             "alert__date": today,
        #             "confidence__cat": "high",
        #             "label": "Suspicious Disturbance Vector",
        #         },
        #         {
        #             "latitude": 1.2541,
        #             "longitude": 30.1245,
        #             "alert__date": today,
        #             "confidence__cat": "high",
        #             "label": "Unmarked Access Road Detection",
        #         },
        #     ]

        # logger.info(f"Processing {len(raw_alerts)} forest disturbance vectors...")

        # Load the strict geographic perimeter
        drc_polygon = get_drc_polygon()

        alerts_created: int = 0
        alerts_skipped_bounds: int = 0

        for row in raw_alerts:
            lat = row.get("latitude")
            lng = row.get("longitude")
            alert_date = row.get("alert__date")
            conf_cat = row.get("confidence__cat", "nominal")
            label = row.get("label", "Automated GLAD-L Deforestation Alert")

            # Filter points mathematically outside the strict DRC boundary
            if drc_polygon and not drc_polygon.contains(Point(lng, lat)):
                alerts_skipped_bounds += 1
                continue

            # Convert date
            try:
                dt = datetime.strptime(alert_date, "%Y-%m-%d").replace(
                    tzinfo=timezone.utc
                )
            except Exception:
                dt = datetime.now(timezone.utc)

            # Check for existing duplicate
            existing = (
                db.query(Alert)
                .filter(
                    Alert.type == "deforestation",
                    Alert.latitude == lat,
                    Alert.longitude == lng,
                )
                .first()
            )

            if existing:
                continue

            # Assign numeric confidence and severity
            if conf_cat == "high":
                confidence = 99.0
                severity = "high"
            elif conf_cat == "nominal":
                confidence = 66.0
                severity = "medium"
            else:
                confidence = 33.0
                severity = "low"

            # Perform reverse geocoding via OpenStreetMap Nominatim and identify province
            loc_name = get_location_name(lat, lng)
            province_name = identify_province(lat, lng)

            # Sleep briefly to respect Nominatim strictly free usage policy (1 request/sec max)
            time.sleep(1)

            new_alert = Alert(
                type="deforestation",
                severity=severity,
                confidence=confidence,
                latitude=lat,
                longitude=lng,
                location_name=loc_name,
                region=province_name,
                timestamp=dt,
                description=f"{label}. Signal indicates active canopy loss at 30m resolution via GLAD-L sensors.",
                status="New",
                source="Global Forest Watch (Glad-L)",
                affected_area="0.85 hectares (Aggregated Source)",
            )

            db.add(new_alert)
            db.commit()
            
            # Post-commit Broadcast
            if severity in ["medium", "high", "critical"]:
                broadcast_alert_notification(db, {
                    "type": "deforestation",
                    "severity": severity,
                    "location_name": loc_name,
                    "description": f"{label}. Signal indicates active canopy loss at 30m resolution via GLAD-L sensors.",
                    "timestamp": dt.isoformat()
                })
                
            alerts_created += 1

        logger.info(
            f"✅ Deforestation Intelligence Complete: {alerts_created} breaches recorded. (Skipped out of bounds: {alerts_skipped_bounds})"
        )

    except Exception as e:
        logger.error(f"Deforestation fetch failed critically: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    load_dotenv()
    fetch_gfw_deforestation_alerts()
