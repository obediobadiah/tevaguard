import os
import sys
import argparse
import logging
import csv
import io
import time
import requests
from datetime import datetime, timezone
# pyrefly: ignore [missing-import]
from sqlalchemy.exc import IntegrityError
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv
from shapely.geometry import shape, Point

# Add parent directory to path so we can import our modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db.database import SessionLocal
from models.alert.alert import Alert
from models.user.user import User # Required by Alert relationship
from models.report.report import Report # Required for User relationship
from models.geography import Country
from services.geospatial import identify_province, get_country_boundary
from utils.smtp_dispatcher import broadcast_alert_notification


# Set up logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


def get_location_name(lat: float, lon: float) -> str:
    """Reverse geocode coordinates using OpenStreetMap Nominatim for highly detailed routing."""
    try:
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
                # Force append extremely precise coordinate referencing for immediate map tracking
                # E.g. "...Kinshasa, DRC (Réf GPS: -4.0125, 21.0021)"
                return f"{display_name}"

    except Exception as e:
        logger.warning(f"Reverse geocoding failed for ({lat}, {lon}): {str(e)}")

    return f"Remote Uncharted Coordinates (Lat: {lat:.4f}, Lon: {lon:.4f})"


# NASA FIRMS API Endpoints for MODIS (which provides 0-100% confidence)
# To get a MAP_KEY, register at: https://firms.modaps.eosdis.nasa.gov/api/map_key
DEFAULT_FIRMS_URL = (
    "https://firms.modaps.eosdis.nasa.gov/api/area/csv/{map_key}/{source}/{area}/{days}"
)


def get_bbox_from_polygon(polygon):
    """Calculates a simple (west, south, east, north) bounding box string from a shapely polygon."""
    if not polygon:
        return None
    bounds = polygon.bounds # (minx, miny, maxx, maxy)
    return f"{bounds[0]:.2f},{bounds[1]:.2f},{bounds[2]:.2f},{bounds[3]:.2f}"


def fetch_and_process_fires(map_key: str, min_confidence: int = 50):
    """
    Fetch fire data from NASA FIRMS API and save new high-confidence alerts to the database.
    This function is designed to run periodically (e.g., every 15 minutes).
    """
    # Open Database Session
    db = SessionLocal()
    active_countries = db.query(Country).filter(Country.is_active == True).all()

    if not active_countries:
        logger.warning("No active countries found in database. Skipping fire alerts fetch.")
        db.close()
        return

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
        logger.info(f"📍 Fetching fires for {country_name_en} ({country.iso_code})...")
        
        country_polygon = get_country_boundary(country.iso_code)
        bbox = get_bbox_from_polygon(country_polygon)
        
        if not bbox:
            logger.warning(f"Could not calculate BBox for {country.name}, using fallback.")
            bbox = f"{country.longitude-5:.1f},{country.latitude-5:.1f},{country.longitude+5:.1f},{country.latitude+5:.1f}"

        # Determine the "High-Water Mark" (Strategy 1)
        # Find the latest alert for this country to calculate how many days back we need to fetch.
        last_alert = (
            db.query(Alert)
            .filter(Alert.type == "fire", Alert.country_id == country.id)
            .order_by(Alert.timestamp.desc())
            .first()
        )
        
        fetch_days = 1 # Default: last 24h
        if last_alert:
            # Handle both timezone-aware and naive timestamps
            last_ts = last_alert.timestamp
            if last_ts.tzinfo is None:
                last_ts = last_ts.replace(tzinfo=timezone.utc)
            
            time_diff = datetime.now(timezone.utc) - last_ts
            # Fetch at least 1 day, up to 10 days (NASA FIRMS API limit)
            # We add 1 to ensure overlap and catch any missed alerts in the same day
            fetch_days = min(max(int(time_diff.days) + 1, 1), 10)
            logger.info(f"🔍 High-Water Mark: Last alert was {time_diff.days} days ago. Fetching {fetch_days} days of history.")
        else:
            fetch_days = 3 # New country or no history: get last 3 days for initial seed
            logger.info(f"🔍 No history found for {country_name_en}. Fetching default 3 days.")

        url = DEFAULT_FIRMS_URL.format(
            map_key=map_key,
            source="MODIS_NRT",
            area=bbox,
            days=str(fetch_days),
        )

        try:
            response = requests.get(url, timeout=30)
            if response.status_code != 200:
                continue
            
            text_data = response.text
            if "Invalid MAP_KEY" in text_data or "Error" in text_data:
                continue

            reader = csv.DictReader(io.StringIO(text_data))
            country_alerts = 0
            
            for row in reader:
                confidence_str = row.get("confidence", "0")
                try:
                    confidence = float(confidence_str)
                except ValueError:
                    continue

                # Standardized 3-tier Platform Severity (Skipping 'low' < 65%)
                if confidence >= 95:
                    severity = "critical"
                elif confidence >= 80:
                    severity = "high"
                elif confidence >= 65:
                    severity = "medium"
                else:
                    # Skip 'low' confidence alerts to maintain platform reliability
                    continue

                acq_date = row.get("acq_date")
                acq_time = row.get("acq_time") or "" 
                if acq_date and acq_time:
                    try:
                        acq_time_str = str(acq_time)
                        dt_str = f"{acq_date} {acq_time_str[:2]}:{acq_time_str[2:]}:00"
                        detected_at = datetime.strptime(dt_str, "%Y-%m-%d %H:%M:%S")
                        detected_at = detected_at.replace(tzinfo=timezone.utc)
                    except ValueError:
                        detected_at = datetime.now(timezone.utc)
                else:
                    detected_at = datetime.now(timezone.utc)

                lat = float(row.get("latitude", 0.0))
                lon = float(row.get("longitude", 0.0))

                if country_polygon and not country_polygon.contains(Point(lon, lat)):
                    continue

                existing = (
                    db.query(Alert)
                    .filter(
                        Alert.type == "fire",
                        Alert.latitude == lat,
                        Alert.longitude == lon,
                        Alert.timestamp == detected_at,
                        Alert.country_id == country.id
                    )
                    .first()
                )

                if existing:
                    continue

                try:
                    scan_val = float(row.get("scan", 1.0))
                    track_val = float(row.get("track", 1.0))
                    estimated_hectares = (scan_val * track_val) * 100
                    affected_area = f"{estimated_hectares:.2f} hectares"
                except ValueError:
                    affected_area = "Unknown"

                loc_name = get_location_name(lat, lon)
                province_name = identify_province(lat, lon, country.iso_code)
                time.sleep(1)

                new_alert = Alert(
                    type="fire",
                    severity=severity,
                    confidence=confidence,
                    latitude=lat,
                    longitude=lon,
                    location_name={"en": loc_name, "fr": loc_name},
                    region={"en": province_name, "fr": province_name} if province_name else None,
                    timestamp=detected_at,
                    description=f"Fire detected by NASA FIRMS (Sat: {row.get('satellite', 'Unknown')}, FRP: {row.get('frp', 'N/A')} MW)",
                    status="active",
                    source="NASA FIRMS",
                    affected_area=affected_area,
                    country_id=country.id,
                )

                db.add(new_alert)

                try:
                    db.commit()
                    country_alerts += 1
                    
                except IntegrityError:
                    db.rollback()

            logger.info(f"✅ Created {country_alerts} fire alerts for {country_name_en}")

        except Exception as e:
            logger.error(f"Failed to process country {country_name_en}: {e}")
            db.rollback()

    db.close()


# This allows the file to be run directly as a management command
if __name__ == "__main__":
    load_dotenv()

    # Check for Map Key
    api_key = os.getenv("NASA_FIRMS_API_KEY")

    parser = argparse.ArgumentParser(description="Fetch fire data from NASA FIRMS API")
    parser.add_argument("--key", type=str, help="NASA FIRMS API Key", default=api_key)
    parser.add_argument(
        "--min-confidence",
        type=int,
        default=50,
        help="Minimum confidence threshold (0-100)",
    )
    args = parser.parse_args()

    if not args.key:
        logger.error(
            "NASA FIRMS API Key missing. Set NASA_FIRMS_API_KEY in .env or pass --key"
        )
        print(
            "\nGet a free NASA FIRMS API key at: https://firms.modaps.eosdis.nasa.gov/api/map_key\n"
        )
        sys.exit(1)

    fetch_and_process_fires(map_key=args.key, min_confidence=args.min_confidence)
