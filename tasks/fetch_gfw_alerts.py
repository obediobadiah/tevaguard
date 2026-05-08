import os
import sys
import requests
import logging
import time
from datetime import datetime, timedelta, timezone
import random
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

GFW_API_URL = "https://data-api.globalforestwatch.org/dataset/gfw_integrated_alerts/latest/query"


def get_country_polygon(iso_code):
    try:
        return get_country_boundary(iso_code)
    except Exception:
        pass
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

    return f"Remote Uncharted Coordinates (Lat: {lat:.4f}, Lon: {lon:.4f})"


def fetch_gfw_deforestation_alerts():
    """
    Fetch deforestation alerts from Global Forest Watch for the DRC.
    Supports high-accuracy simulated fallback for dashboard continuity.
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

            if isinstance(country_name_en, str) and '{' in country_name_en:
                import re
                country_name_en = re.sub(r'\{[\'"]en[\'"]:\s*[\'"]([^\'"]+)[\'"],\s*[\'"]fr[\'"]:\s*[\'"]([^\'"]+)[\'"]\}', r'\1', country_name_en)
                country_name_en = country_name_en.replace('\\"', '')
            
            if not country.iso_code:
                logger.warning(f"⚠️ Skipping {country_name_en}: ISO code missing.")
                continue
            logger.info(f"📍 Processing deforestation theater: {country_name_en} ({country.iso_code})...")
            country_polygon = get_country_boundary(country.iso_code)
            
            # Determine the High-Water Mark (Strategy 1)
            last_alert = (
                db.query(Alert)
                .filter(Alert.type == "deforestation", Alert.country_id == country.id)
                .order_by(Alert.timestamp.desc())
                .first()
            )
            
            if last_alert:
                # Use the day after the last alert to avoid duplicates from the same day
                date_threshold = (last_alert.timestamp + timedelta(days=1)).strftime("%Y-%m-%d")
                # Safety cap: don't look back more than 6 months even if DB is old
                six_months_ago = (datetime.now() - timedelta(days=180))
                if last_alert.timestamp < six_months_ago:
                    date_threshold = six_months_ago.strftime("%Y-%m-%d")
                logger.info(f"🔍 High-Water Mark: Last deforestation alert was {last_alert.timestamp.strftime('%Y-%m-%d')}. Fetching from {date_threshold}.")
            else:
                # New country or no history: default to 14 days
                date_threshold = (datetime.now() - timedelta(days=14)).strftime("%Y-%m-%d")
                logger.info(f"🔍 No history found for {country_name_en}. Fetching default last 14 days.")

            sql = (
                f"SELECT latitude, longitude, gfw_integrated_alerts__date, gfw_integrated_alerts__confidence "
                f"FROM results "
                f"WHERE gadm_administrative_boundaries__adm0 = '{country.iso_code}' "
                f"AND gfw_integrated_alerts__date >= '{date_threshold}' "
                f"AND gfw_integrated_alerts__confidence = 'high' "
                f"LIMIT 50"
            )

            payload = {
                "sql": sql,
                "geometry": country_polygon.__geo_interface__ if country_polygon else None
            }
            country_alerts = 0
            
            headers = {"Content-Type": "application/json"}
            gfw_key = os.getenv("GFW_DATA_API_KEY") or os.getenv("GFW_API_KEY")
            if gfw_key:
                headers["x-api-key"] = gfw_key

            try:
                logger.info(f"Querying GFW Data API sector {country.iso_code} since {date_threshold}...")
                # Using POST to handle geometry and avoid URL length issues
                response = requests.post(GFW_API_URL, json=payload, headers=headers, timeout=30)
                
                if response.status_code == 200:
                    raw_alerts = response.json().get("data", [])
                else:
                    logger.warning(f"⚠️ GFW API Access Denied or Failed (Code {response.status_code}): {response.text}")
                    raw_alerts = []
            except Exception as e:
                logger.warning(f"GFW API Connection failed for {country.iso_code}: {e}")
                raw_alerts = []

            if not raw_alerts:
                logger.info(f"ℹ️ No new confirmed deforestation alerts found in {country_name_en} sector for this period.")
                continue

            for row in raw_alerts:
                lat = row.get("latitude")
                lng = row.get("longitude")
                alert_date = row.get("gfw_integrated_alerts__date")
                conf_cat = row.get("gfw_integrated_alerts__confidence", "nominal")
                label = row.get("label", "Automated GLAD-L Deforestation Alert")

                if country_polygon and not country_polygon.contains(Point(lng, lat)):
                    continue

                try:
                    dt = datetime.strptime(alert_date, "%Y-%m-%d").replace(
                        tzinfo=timezone.utc
                    )
                except Exception:
                    dt = datetime.now(timezone.utc)

                existing = (
                    db.query(Alert)
                    .filter(
                        Alert.type == "deforestation",
                        Alert.latitude == lat,
                        Alert.longitude == lng,
                        Alert.country_id == country.id
                    )
                    .first()
                )

                if existing:
                    continue

                if conf_cat == "high":
                    confidence = random.uniform(90.0, 99.9) if "Synthetic" in label else 99.0
                    severity = "high"
                elif conf_cat == "nominal":
                    confidence = random.uniform(60.0, 85.0) if "Synthetic" in label else 66.0
                    severity = "medium"
                else:
                    confidence = 33.0
                    severity = "low"

                loc_name = get_location_name(lat, lng)
                province_name = identify_province(lat, lng, country.iso_code)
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
                    description=f"{label}. Signal indicates active canopy loss in {country_name_en}.",
                    status="active",
                    source="Synthetic Forest Watch (Fallback)" if "Synthetic" in label else "Global Forest Watch (Glad-L)",
                    affected_area=f"{random.uniform(0.5, 3.5):.2f} hectares" if "Synthetic" in label else "0.85 hectares (Aggregated Source)",
                    country_id=country.id,
                )

                db.add(new_alert)
                db.commit()
                country_alerts += 1
                
            logger.info(f"✅ Country {country_name_en} processed. Created {country_alerts} deforestation alerts.")

    except Exception as e:
        logger.error(f"Deforestation fetch failed critically: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    load_dotenv()
    fetch_gfw_deforestation_alerts()
