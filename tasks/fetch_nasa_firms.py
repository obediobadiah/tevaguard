import os
import sys
import argparse
import logging
import csv
import io
import time
import requests
from datetime import datetime, timezone
from sqlalchemy.exc import IntegrityError
from dotenv import load_dotenv
from shapely.geometry import shape, Point

# Add parent directory to path so we can import our modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db.database import SessionLocal
from models.alert.alert import Alert
from services.geospatial import identify_province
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

    return f"Remote Uncharted Coordinates (Lat: {lat:.4f}, Lon: {lon:.4f}), DRC"


# NASA FIRMS API Endpoints for MODIS (which provides 0-100% confidence)
# To get a MAP_KEY, register at: https://firms.modaps.eosdis.nasa.gov/api/map_key
DEFAULT_FIRMS_URL = (
    "https://firms.modaps.eosdis.nasa.gov/api/area/csv/{map_key}/{source}/{area}/{days}"
)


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


def fetch_and_process_fires(map_key: str, min_confidence: int = 50):
    """
    Fetch fire data from NASA FIRMS API and save new high-confidence alerts to the database.
    This function is designed to run periodically (e.g., every 15 minutes).
    """
    logger.info("Initializing NASA FIRMS data fetch...")

    # We use MODIS_NRT source because it provides confidence as a percentage (0-100)
    # VIIRS provides confidence as string categorical values (low, nominal, high)
    # Democratic Republic of the Congo (DRC) Bounding Box (West, South, East, North)
    # Roughly around user coordinate: 4°00′ S (lat), 21°00′ E (lon)
    drc_bbox = "12.0,-13.5,31.5,5.5"

    url = DEFAULT_FIRMS_URL.format(
        map_key=map_key,
        source="MODIS_NRT",
        area=drc_bbox,
        days="1",  # fetch past 1 days data (we only need latest, but 1 day is min unit)
    )

    try:
        response = requests.get(url, timeout=30)
        # Check if response is valid (FIRMS might return "Invalid MAP_KEY" as text with 200 OK)
        if response.status_code != 200:
            logger.error(
                f"Failed to fetch from NASA FIRMS. HTTP {response.status_code}"
            )
            return

        text_data = response.text
        if "Invalid MAP_KEY" in text_data or "Error" in text_data:
            logger.error(f"NASA FIRMS API Error: {text_data.strip()}")
            return

        logger.info(
            "Successfully fetched DRC region data from NASA FIRMS. Parsing CSV..."
        )

        # Parse CSV
        reader = csv.DictReader(io.StringIO(text_data))
        alerts_created: int = 0
        alerts_skipped_dup: int = 0
        alerts_skipped_conf: int = 0

        # Open Database Session
        db = SessionLocal()

        # Load the strict geographic perimeter
        drc_polygon = get_drc_polygon()
        alerts_skipped_bounds: int = 0

        try:
            for row in reader:
                # MODIS CSV columns: latitude,longitude,brightness,scan,track,acq_date,acq_time,satellite,instrument,confidence,version,bright_t31,frp,daynight
                confidence_str = row.get("confidence", "0")
                try:
                    confidence = float(confidence_str)
                except ValueError:
                    continue

                # Filter for confidence > 50% (or min_confidence)
                if confidence <= min_confidence:
                    alerts_skipped_conf += 1
                    continue

                # Assign severity based on confidence
                if confidence >= 80:
                    severity = "high"
                elif confidence >= 65:
                    severity = "medium"
                else:
                    severity = "low"

                # Determine detected_at timestamp combining acq_date (YYYY-MM-DD) and acq_time (HHMM in UTC)
                acq_date = row.get("acq_date")
                acq_time = row.get("acq_time") or ""  # e.g. "0425"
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

                # Filter points mathematically outside the strict DRC boundary
                if drc_polygon and not drc_polygon.contains(Point(lon, lat)):
                    alerts_skipped_bounds += 1
                    continue

                # Check for existing duplicate to avoid spam
                # The _alert_location_time_uc UniqueConstraint in SQLAlchemy will also prevent this,
                # but explicit check saves us from transaction rollbacks.
                existing = (
                    db.query(Alert)
                    .filter(
                        Alert.type == "fire",
                        Alert.latitude == lat,
                        Alert.longitude == lon,
                        Alert.timestamp == detected_at,
                    )
                    .first()
                )

                if existing:
                    alerts_skipped_dup += 1
                    continue

                # Calculate affected area roughly in hectares based on MODIS scan and track pixel footprints
                # 1 km² = 100 hectares
                try:
                    scan_val = float(row.get("scan", 1.0))
                    track_val = float(row.get("track", 1.0))
                    estimated_hectares = (scan_val * track_val) * 100
                    affected_area = f"{estimated_hectares:.2f} hectares"
                except ValueError:
                    affected_area = "Unknown"

                # Perform reverse geocoding via OpenStreetMap Nominatim and identify province
                loc_name = get_location_name(lat, lon)
                province_name = identify_province(lat, lon)
                
                # Sleep briefly to respect Nominatim strictly free usage policy (1 request/sec max)
                time.sleep(1)

                # Create the new alert
                new_alert = Alert(
                    type="fire",
                    severity=severity,
                    confidence=confidence,
                    latitude=lat,
                    longitude=lon,
                    location_name=loc_name,
                    region=province_name,
                    timestamp=detected_at,
                    description=f"Fire detected by NASA FIRMS (Sat: {row.get('satellite', 'Unknown')}, FRP: {row.get('frp', 'N/A')} MW)",
                    status="New",  # User requested "New" explicitly vs our default "active"
                    source="NASA FIRMS",
                    affected_area=affected_area,
                )

                db.add(new_alert)

                # We can commit individually or batch. For simplicity and unique constraints,
                # committing individually is safer.
                try:
                    db.commit()
                    
                    # Post-commit Broadcast
                    if severity in ["medium", "high", "critical"]:
                        broadcast_alert_notification(db, {
                            "type": "fire",
                            "severity": severity,
                            "location_name": loc_name,
                            "description": f"Fire detected by NASA FIRMS (Sat: {row.get('satellite', 'Unknown')}, FRP: {row.get('frp', 'N/A')} MW)",
                            "timestamp": detected_at.isoformat()
                        })
                        
                    alerts_created += 1
                except IntegrityError:
                    db.rollback()
                    alerts_skipped_dup += 1

        except Exception as e:
            logger.error(f"Database operation failed: {str(e)}")
            db.rollback()
        finally:
            db.close()

        logger.info(
            f"NASA FIRMS processing complete. High-Confidence Alerts Created: {alerts_created}"
        )
        logger.info(
            f"Skipped (Low Confidence): {alerts_skipped_conf} | Skipped (Out of Bounds): {alerts_skipped_bounds} | Skipped (Duplicates): {alerts_skipped_dup}"
        )

    except requests.exceptions.RequestException as e:
        logger.error(f"Network error while fetching NASA FIRMS data: {str(e)}")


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
