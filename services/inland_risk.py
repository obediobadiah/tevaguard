"""
INLAND RISK CALCULATION UTILITIES

Computes multi-factor risk scores for inland fishing activities:
- Boat density (from Sentinel-1)
- Activity patterns (from Sentinel-2)
- Proximity to protected areas
- Temporal patterns (night activity)
"""

import json
import math
from datetime import datetime, timezone
from typing import Tuple, Dict, List, Optional
from shapely.geometry import Point, shape, Polygon, LineString
import logging

logger = logging.getLogger(__name__)
from db.database import SessionLocal
from models.ecosystem.protected_area import ProtectedArea as ProtectedAreaModel

WATER_SYSTEMS = {} # Generalizing to use database or external sensing in future


# ==============================================================================
# 1. PROTECTED AREA UTILITIES
# ==============================================================================


def distance_to_protected_area(lat: float, lon: float) -> float:
    """
    Calculate minimum distance (km) to nearest protected area from database.
    """
    point = Point(lon, lat)
    db = SessionLocal()
    try:
        # Fetch all protected areas (ideally we'd use a spatial query here)
        areas = db.query(ProtectedAreaModel).all()
        min_distance = float("inf")

        for area in areas:
            try:
                # We assume geometry is stored in a way shape() can handle, 
                # or we use the lat/lon if it's a point
                if hasattr(area, 'geom') and area.geom is not None:
                    # For PostGIS/GeoAlchemy2, we might need a different way to convert to shapely
                    # but if it was saved via shape(), it should be compatible
                    from geoalchemy2.shape import to_shape
                    polygon = to_shape(area.geom)
                    distance_m = point.distance(polygon) * 111000 
                    min_distance = min(min_distance, distance_m / 1000)
                else:
                    # Fallback to point distance
                    dist = math.sqrt((lat - area.latitude)**2 + (lon - area.longitude)**2) * 111
                    min_distance = min(min_distance, dist)
            except Exception:
                continue
        
        return min(min_distance, 100.0) if min_distance != float("inf") else 100.0
    finally:
        db.close()


# ==============================================================================
# 2. BOAT DENSITY ESTIMATION
# ==============================================================================


def get_boat_density(lat: float, lon: float, geojson_features: List[Dict]) -> float:
    """
    Calculate boat density score from Sentinel-1 detections.

    Args:
        lat, lon: Query point
        geojson_features: List of boat detection features from GEE

    Returns:
        float: Normalized boat density (0-1)
    """
    # Define a search radius (km)
    search_radius_km = 5.0
    search_radius_degrees = search_radius_km / 111.0

    # Count boat detections within radius
    nearby_boats = 0
    for feature in geojson_features:
        try:
            coords = feature["geometry"]["coordinates"]
            if feature["geometry"]["type"] == "Point":
                boat_lon, boat_lat = coords
            elif feature["geometry"]["type"] == "Polygon":
                # Use centroid
                boat_lon = sum(c[0] for poly in coords for c in poly) / len(
                    [c for poly in coords for c in poly]
                )
                boat_lat = sum(c[1] for poly in coords for c in poly) / len(
                    [c for poly in coords for c in poly]
                )
            else:
                continue

            # Check if within radius
            if (
                abs(boat_lon - lon) < search_radius_degrees
                and abs(boat_lat - lat) < search_radius_degrees
            ):
                nearby_boats += 1
        except (KeyError, IndexError, TypeError):
            continue

    # Normalize: assume max ~4 boats in 5km radius (lowered for higher sensitivity)
    density = min(nearby_boats / 4.0, 1.0)

    return density


# ==============================================================================
# 3. ACTIVITY PATTERN DETECTION
# ==============================================================================


def get_ndvi_change(lat: float, lon: float, activity_features: List[Dict]) -> float:
    """
    Estimate vegetation/activity change from Sentinel-2 NDVI.

    Higher change = more human activity (camps, equipment, etc.)

    Args:
        lat, lon: Query point
        activity_features: List of activity zone features from GEE

    Returns:
        float: Normalized activity score (0-1)
    """
    search_radius_degrees = 5.0 / 111.0

    # Check if point is in activity zone
    for feature in activity_features:
        try:
            geometry = feature["geometry"]
            polygon = shape(geometry)
            point = Point(lon, lat)

            if polygon.contains(point) or polygon.distance(point) < 0.05:  # ~5km buffer
                # High activity detected nearby
                return min(float(feature.get("Activity_Change", 0.1)) + 0.1, 1.0)
        except Exception:
            continue

    return 0.0


# ==============================================================================
# 4. NIGHT ACTIVITY DETECTION
# ==============================================================================


def get_night_activity_score(feature: Dict) -> float:
    """
    Estimate likelihood of night fishing based on:
    - Thermal anomalies (nighttime camps/fires)
    - Radar-only detections (boats active at night)

    Returns:
        float: Night activity score (0-1)
    """
    # Check if detection comes from nighttime Sentinel-1 (radar always works)
    # This is a heuristic — radar is day/night, so S1-only detections = likely night

    has_thermal = feature.get("thermal_anomaly", False)
    s1_only = feature.get("source", "").startswith("S1")

    score = 0.0
    if has_thermal:
        score += 0.5
    if s1_only:
        score += 0.5

    return min(score, 1.0)


# ==============================================================================
# 5. MAIN RISK CALCULATION ENGINE
# ==============================================================================


def identify_water_zone(lat: float, lon: float) -> str:
    """Identify the specific water system for a given coordinate."""
    point = Point(lon, lat)
    for name, geometry in WATER_SYSTEMS.items():
        if isinstance(geometry, Polygon) and geometry.contains(point):
            return name.replace("_", " ")
        elif isinstance(geometry, LineString) and geometry.distance(point) < 0.15:
            return name.replace("_Main", "").replace("_", " ")
    return "Inland Waterway"


def calculate_inland_fishing_risk(
    lat: float,
    lon: float,
    boat_features: List[Dict],
    activity_features: List[Dict],
    feature_data: Optional[Dict] = None,
) -> float:
    """
    CORE RISK FORMULA:

    risk_score = (
        boat_density * 0.4 +
        activity_change * 0.3 +
        (1 - normalized_distance) * 0.3 +
        night_activity * 0.1
    )

    Args:
        lat, lon: Alert coordinates
        boat_features: Sentinel-1 detection features
        activity_features: Sentinel-2 activity features
        feature_data: Optional metadata from GEE feature

    Returns:
        float: Risk score (0-1), where 0.6+ = HIGH RISK
    """

    # Component 1: Boat Density (0.4 weight)
    boat_density = get_boat_density(lat, lon, boat_features)

    # Component 2: Activity Change (0.3 weight)
    activity_change = get_ndvi_change(lat, lon, activity_features)

    # Component 3: Protected Area Proximity (0.3 weight)
    distance_km = distance_to_protected_area(lat, lon)
    # Closer to protected area = higher risk (illegal encroachment)
    proximity_risk = 1.0 - min(distance_km / 100.0, 1.0)

    # Component 4: Night Activity (0.1 weight) — bonus indicator
    night_activity = get_night_activity_score(feature_data or {})

    # Calculate weighted risk
    risk_score = boat_density * 0.7 + activity_change * 0.15 + proximity_risk * 0.15

    # NEW: Water Verification Penalty
    # If the point is NOT within a reasonable distance of known water systems, reduce score
    is_near_water = False
    point = Point(lon, lat)
    for name, geometry in WATER_SYSTEMS.items():
        # Check if in lake polygon or within 10km of river line
        if isinstance(geometry, Polygon) and geometry.contains(point):
            is_near_water = True
            break
        elif (
            isinstance(geometry, LineString) and geometry.distance(point) < 0.1
        ):  # ~11km
            is_near_water = True
            break

    # Also check location_name if provided
    if feature_data and feature_data.get("location_name"):
        name = feature_data["location_name"].lower()
        if any(
            w in name
            for w in [
                "lac",
                "lake",
                "river",
                "fleuve",
                "bassin",
                "water",
                "tanganyika",
                "kivu",
            ]
        ):
            is_near_water = True

    if not is_near_water and WATER_SYSTEMS:
        logger.debug(
            f"⚠️ Point ({lat}, {lon}) is not near confirmed water system. Penalizing."
        )
        risk_score *= 0.2  # Drastic reduction for alerts in forest/land

    return min(risk_score, 1.0)


def classify_risk_severity(risk_score: float) -> Optional[str]:
    """
    Standardized 3-tier Platform Severity (Matches Frontend Legend).
    - high: >= 80%
    - medium: 65-79%
    - low: 50-64%
    """
    if risk_score >= 0.80:
        return "high"
    elif risk_score >= 0.65:
        return "medium"
    elif risk_score >= 0.50:
        return "low"
    
    return None # Skip extremely low severity threats


# ==============================================================================
# 6. BATCH PROCESSING
# ==============================================================================


def process_inland_detections(
    boat_geojson: Dict,
    activity_geojson: Dict,
    risk_threshold: float = 0.6,
) -> List[Dict]:
    """
    Process all detections and generate risk-scored alerts.

    Args:
        boat_geojson: GeoJSON from Sentinel-1 boat detection
        activity_geojson: GeoJSON from Sentinel-2 activity zones
        risk_threshold: Only return alerts above this threshold

    Returns:
        List of alert dicts with risk scores
    """

    alerts = []

    # Extract features
    boat_features = boat_geojson.get("features", [])
    activity_features = activity_geojson.get("features", [])

    # Process each boat detection
    for boat_feature in boat_features:
        try:
            # Extract coordinates
            coords = boat_feature["geometry"]["coordinates"]
            if boat_feature["geometry"]["type"] == "Point":
                lon, lat = coords
            elif boat_feature["geometry"]["type"] == "Polygon":
                # Use centroid for polygon
                polygon = shape(boat_feature["geometry"])
                lat, lon = polygon.centroid.y, polygon.centroid.x
            else:
                continue

            # Calculate risk
            risk_score = calculate_inland_fishing_risk(
                lat,
                lon,
                boat_features,
                activity_features,
                boat_feature.get("properties", {}),
            )

            # Filter by threshold
            if risk_score >= risk_threshold:
                alerts.append(
                    {
                        "latitude": lat,
                        "longitude": lon,
                        "risk_score": round(risk_score, 3),
                        "severity": classify_risk_severity(risk_score),
                        "boat_density": round(
                            get_boat_density(lat, lon, boat_features), 3
                        ),
                        "activity_change": round(
                            get_ndvi_change(lat, lon, activity_features), 3
                        ),
                        "distance_to_protected_area_km": round(
                            distance_to_protected_area(lat, lon), 1
                        ),
                        "detection_type": "inland_fishing_risk",
                        "source": "Sentinel-1/2 (GEE)",
                    }
                )
        except Exception as e:
            continue

    return alerts
