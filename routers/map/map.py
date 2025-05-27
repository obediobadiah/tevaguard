from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
import json

from db.database import get_db
from models.ecosystem.protected_area import ProtectedArea as ProtectedAreaModel
from models.alert.alert import Alert as AlertModel
from models.user.user import User as UserModel
from services.auth import get_current_active_user

router = APIRouter(
    prefix="/api/map",
    tags=["map"],
    responses={404: {"description": "Not found"}},
)

@router.get("/layers")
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
async def get_protected_areas_geojson(db: Session = Depends(get_db)):
    """Get protected areas as GeoJSON for map display."""
    protected_areas = db.query(ProtectedAreaModel).all()
    
    # Create a GeoJSON FeatureCollection
    features = []
    
    for area in protected_areas:
        if area.boundaries:
            # Parse the JSON string to dictionary
            try:
                boundaries = json.loads(area.boundaries)
                
                # Create a GeoJSON Feature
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
                # Skip areas with invalid JSON
                continue
    
    feature_collection = {
        "type": "FeatureCollection",
        "features": features
    }
    
    return feature_collection

@router.get("/alerts")
async def get_alerts_geojson(
    alert_type: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get alerts as GeoJSON for map display."""
    # Build the query with filters
    query = db.query(AlertModel)
    
    if alert_type:
        query = query.filter(AlertModel.type == alert_type)
    
    if severity:
        query = query.filter(AlertModel.severity == severity)
    
    if status:
        query = query.filter(AlertModel.status == status)
    
    alerts = query.all()
    
    # Create a GeoJSON FeatureCollection
    features = []
    
    for alert in alerts:
        # Create a GeoJSON Feature with Point geometry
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
                "timestamp": alert.timestamp.isoformat() if alert.timestamp else None,
                "source": alert.source,
                "affected_area": alert.affected_area
            }
        }
        
        features.append(feature)
    
    feature_collection = {
        "type": "FeatureCollection",
        "features": features
    }
    
    return feature_collection 