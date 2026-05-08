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
            
            if last_alert:
                date_threshold = (last_alert.timestamp + timedelta(days=1)).strftime("%Y-%m-%d")
            else:
                date_threshold = (datetime.now() - timedelta(days=14)).strftime("%Y-%m-%d")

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

            raw_alerts = []
            try:
                logger.info(f"   📡 Querying GFW Point API sector {country.iso_code}...")
                response = requests.post(GFW_API_URL, json=payload, headers=headers, timeout=20)
                
                if response.status_code == 200:
                    raw_alerts = response.json().get("data", [])
                else:
                    logger.warning(f"   ⚠️  GFW Point API Error {response.status_code}: {response.text}")
                    # Try Summary fallback only for REAL data
                    summary_url = "https://data-api.globalforestwatch.org/dataset/gadm__integrated_alerts__iso_daily_alerts/latest/query"
                    summary_sql = (
                        f"SELECT sum(alert__count) as total_alerts "
                        f"FROM data "
                        f"WHERE iso = '{country.iso_code}' "
                        f"AND gfw_integrated_alerts__date >= '{date_threshold}'"
                    )
                    summary_res = requests.get(summary_url, params={"sql": summary_sql}, headers=headers, timeout=15)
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

                new_alert = Alert(
                    type="deforestation",
                    severity="high",
                    confidence=99.0,
                    latitude=lat,
                    longitude=lng,
                    location_name=get_location_name(lat, lng),
                    region=identify_province(lat, lng, country.iso_code),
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
