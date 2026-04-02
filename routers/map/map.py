from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import Optional
from datetime import datetime, timedelta
import json

from db.database import get_db
from models.ecosystem.protected_area import ProtectedArea as ProtectedAreaModel
from models.alert.alert import Alert as AlertModel
from models.user.user import User as UserModel
from services.auth import get_current_active_user

try:
    from fastapi_cache.decorator import cache
    CACHE_AVAILABLE = True
except ImportError:
    CACHE_AVAILABLE = False
    # Noop fallback decorator when Redis cache isn't configured
    def cache(expire=0):
        def decorator(func):
            return func
        return decorator

router = APIRouter(
    prefix="/api/map",
    tags=["map"],
    responses={404: {"description": "Not found"}},
)

@router.get("/layers")
@cache(expire=3600)  # Cache map layer config for 1 hour — it never changes
async def get_map_layers():
    """Get available map layers."""
    return {
        "baseLayers": [
            {
                "id": "streets",
                "name": "Streets",
                "url": "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
                "attribution": '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                "default": True
            },
            {
                "id": "satellite",
                "name": "Satellite",
                "url": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
                "attribution": '&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
            },
            {
                "id": "terrain",
                "name": "Terrain",
                "url": "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
                "attribution": 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
            }
        ],
        "overlayLayers": [
            {
                "id": "protected_areas",
                "name": "Protected Areas",
                "type": "geojson",
                "url": "/api/map/protected-areas",
                "enabled": True
            },
            {
                "id": "alerts",
                "name": "Environmental Alerts",
                "type": "geojson",
                "url": "/api/map/alerts",
                "enabled": True
            },
            {
                "id": "ecosystems",
                "name": "Ecosystems",
                "type": "geojson",
                "enabled": False,
                "children": [
                    {"id": "forest", "name": "Forests", "enabled": True},
                    {"id": "wetland", "name": "Wetlands", "enabled": True},
                    {"id": "grassland", "name": "Grasslands", "enabled": True},
                    {"id": "marine", "name": "Marine", "enabled": True}
                ]
            }
        ]
    }

@router.get("/protected-areas")
@cache(expire=1800)  # Cache protected areas for 30 minutes — rarely changes
async def get_protected_areas_geojson(db: Session = Depends(get_db)):
    """Get protected areas as GeoJSON for map display."""
    protected_areas = db.query(ProtectedAreaModel).all()
    
    features = []
    for area in protected_areas:
        if area.boundaries:
            try:
                boundaries = json.loads(area.boundaries)
                feature = {
                    "type": "Feature",
                    "geometry": boundaries,
                    "properties": {
                        "id": area.id,
                        "name": area.name,
                        "status": area.status,
                        "biodiversity_level": area.biodiversity_level,
                        "ecosystem_types": area.ecosystem_types,
                        "established_year": area.established_year,
                        "area_size": area.area_size,
                        "area_unit": area.area_unit,
                        "description": area.description
                    }
                }
                features.append(feature)
            except json.JSONDecodeError:
                continue
    
    return {"type": "FeatureCollection", "features": features}


@router.get("/alerts")
async def get_alerts_geojson(
    # --- Bounding Box Query params ---
    # When the map moves, the frontend sends the visible area bounds.
    # We only query alerts inside that box — avoids loading all Africa every time.
    min_lat: Optional[float] = Query(None, description="South bound of the map viewport"),
    max_lat: Optional[float] = Query(None, description="North bound of the map viewport"),
    min_lon: Optional[float] = Query(None, description="West bound of the map viewport"),
    max_lon: Optional[float] = Query(None, description="East bound of the map viewport"),

    # --- Time-based filter (Data Retention Strategy) ---
    # Users mostly care about recent alerts; default to last 7 days.
    days: int = Query(7, ge=1, le=180, description="Show alerts from last N days (1-180)"),

    # --- Standard filters ---
    alert_type: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    country_id: Optional[int] = None, # Admin filter
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    """
    Get alerts as GeoJSON for map display.

    Optimised with two strategies:
    1. Bounding Box: Only return alerts visible in the current map viewport.
    2. Time Filter: Only return recent alerts (default: last 7 days).
    """
    cutoff = datetime.utcnow() - timedelta(days=days)

    filters = [AlertModel.timestamp >= cutoff]

    # Bounding box filter — avoids scanning Africa-wide on every request
    if all(v is not None for v in [min_lat, max_lat, min_lon, max_lon]):
        filters.extend([
            AlertModel.latitude >= min_lat,
            AlertModel.latitude <= max_lat,
            AlertModel.longitude >= min_lon,
            AlertModel.longitude <= max_lon,
        ])

    if alert_type:
        filters.append(AlertModel.type == alert_type)
    if severity:
        filters.append(AlertModel.severity == severity)
    if status:
        filters.append(AlertModel.status == status)

    # Theater Scoping
    if current_user.role != "admin":
        # Non-admins locked to theater
        target_country = current_user.country_id if current_user.country_id is not None else -1
        filters.append(AlertModel.country_id == target_country)
    elif country_id:
        # Admins can opt-in to theater filter
        filters.append(AlertModel.country_id == country_id)

    alerts = db.query(AlertModel).filter(and_(*filters)).all()

    features = []
    for alert in alerts:
        feature = {
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [alert.longitude, alert.latitude]
            },
            "properties": {
                "id": alert.id,
                "type": alert.type,
                "severity": alert.severity,
                "status": alert.status,
                "description": alert.description,
                "location_name": alert.location_name,
                "region": alert.region,
                "timestamp": alert.timestamp.isoformat() if alert.timestamp else None,
                "source": alert.source,
                "affected_area": alert.affected_area
            }
        }
        features.append(feature)

    return {
        "type": "FeatureCollection",
        "features": features,
        "meta": {
            "count": len(features),
            "days_queried": days,
            "bbox_filtered": all(v is not None for v in [min_lat, max_lat, min_lon, max_lon]),
        }
    }