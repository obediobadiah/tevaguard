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

# DRC Major Inland Water Systems (Coarse polygons/lines for validation)
# Focus: Lake Tanganyika, Lake Kivu, Congo River main stem, Kasai River
WATER_SYSTEMS = {
    # Major Lakes
    "Lake_Tanganyika": Polygon(
        [(29.0, -3.3), (31.2, -3.3), (31.2, -8.8), (29.0, -8.8), (29.0, -3.3)]
    ),
    "Lake_Kivu": Polygon(
        [(28.8, -1.0), (29.3, -1.0), (29.3, -2.5), (28.8, -2.5), (28.8, -1.0)]
    ),
    "Lake_Albert": Polygon(
        [(30.2, 1.0), (31.5, 1.0), (31.5, 2.3), (30.2, 2.3), (30.2, 1.0)]
    ),
    "Lake_Edouard": Polygon(
        [(29.3, -0.6), (29.9, -0.6), (29.9, 0.1), (29.3, 0.1), (29.3, -0.6)]
    ),
    "Lake_Moero": Polygon(
        [(28.3, -9.5), (29.4, -9.5), (29.4, -8.5), (28.3, -8.5), (28.3, -9.5)]
    ),
    "Lake_Mai_Ndombe": Polygon(
        [(18.0, -2.0), (18.6, -2.0), (18.6, -3.2), (18.0, -3.2), (18.0, -2.0)]
    ),
    "Lake_Tumba": Polygon(
        [(17.7, -1.0), (18.3, -1.0), (18.3, -0.5), (17.7, -0.5), (17.7, -1.0)]
    ),
    # Major & Regional Rivers
    "Fleuve_Congo": LineString(
        [
            (12.8, -5.8),
            (15.3, -4.3),
            (17.5, -3.2),
            (21.5, -4.2),
            (25.2, 0.5),
            (19.0, 3.5),
        ]
    ),
    "River_Kasai": LineString([(17.5, -3.2), (20.5, -4.3), (21.5, -4.2), (26.1, -3.2)]),
    "River_Ubangi": LineString([(17.8, -0.5), (18.5, 2.0), (21.0, 4.0)]),
    "River_Lukuga": LineString([(29.2, -5.9), (27.0, -6.1)]),
    "River_Mongala": LineString([(19.0, 2.0), (21.5, 3.5)]),
    "River_Ituri": LineString([(28.0, 1.0), (30.0, 2.0)]),
    "River_Tshopo": LineString([(25.2, 0.5), (27.0, 1.0)]),
    "River_Tshuapa": LineString([(20.0, -1.0), (22.0, -2.0)]),
    "River_Sankuru": LineString([(22.0, -4.5), (25.0, -5.0)]),
    "River_Kwilu": LineString([(18.5, -3.5), (20.5, -6.0)]),
    "River_Kwango": LineString([(17.5, -4.5), (19.0, -7.5)]),
}


# ==============================================================================
# 1. PROTECTED AREA UTILITIES
# ==============================================================================


def load_protected_areas() -> List[Dict]:
    """
    Load protected area boundaries from database or GeoJSON.
    These are critical no-fish zones.
    """
    # For now, return major DRC protected areas as polygons
    protected_areas = [
        {
            "name": "Salonga National Park",
            "geometry": {
                "type": "Polygon",
                "coordinates": [
                    [
                        [20.5, -1.5],
                        [22.0, -1.5],
                        [22.0, -3.0],
                        [20.5, -3.0],
                        [20.5, -1.5],
                    ]
                ],
            },
            "buffer_km": 5,
        },
        {
            "name": "Garamba National Park",
            "geometry": {
                "type": "Polygon",
                "coordinates": [
                    [[26.5, 2.0], [27.5, 2.0], [27.5, 3.5], [26.5, 3.5], [26.5, 2.0]]
                ],
            },
            "buffer_km": 5,
        },
        {
            "name": "Upemba National Park",
            "geometry": {
                "type": "Polygon",
                "coordinates": [
                    [
                        [25.5, -7.5],
                        [27.5, -7.5],
                        [27.5, -9.5],
                        [25.5, -9.5],
                        [25.5, -7.5],
                    ]
                ],
            },
            "buffer_km": 5,
        },
    ]
    return protected_areas


def distance_to_protected_area(lat: float, lon: float) -> float:
    """
    Calculate minimum distance (km) to nearest protected area.

    Returns:
        float: Distance in km (0-1000). Closer to 0 = in protected zone.
    """
    point = Point(lon, lat)
    protected_areas = load_protected_areas()

    min_distance = float("inf")

    for area in protected_areas:
        try:
            polygon = shape(area["geometry"])
            distance_m = point.distance(polygon) * 111000  # rough conversion to meters
            distance_km = distance_m / 1000

            min_distance = min(min_distance, distance_km)
        except Exception:
            continue

    return min(min_distance, 100.0) if min_distance != float("inf") else 100.0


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

    # Normalize: assume max ~10 boats in 5km radius (lowered from 50 for sensitivity)
    density = min(nearby_boats / 10.0, 1.0)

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

    if not is_near_water:
        logger.debug(
            f"⚠️ Point ({lat}, {lon}) is not near confirmed water system. Penalizing."
        )
        risk_score *= 0.2  # Drastic reduction for alerts in forest/land

    return min(risk_score, 1.0)


def classify_risk_severity(risk_score: float) -> str:
    """Convert risk score to severity level."""
    if risk_score < 0.3:
        return "low"
    elif risk_score < 0.6:
        return "medium"
    elif risk_score < 0.8:
        return "high"
    else:
        return "critical"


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
