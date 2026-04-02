from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import json

from db.database import get_db
from schemas.ecosystem.protected_area import ProtectedArea, ProtectedAreaCreate, ProtectedAreaUpdate, ProtectedAreaList
from models.ecosystem.protected_area import ProtectedArea as ProtectedAreaModel
from models.user.user import User as UserModel
from services.auth import get_current_active_user

router = APIRouter(
    prefix="/api/protected-areas",
    tags=["ecosystem"],
    responses={404: {"description": "Not found"}},
)

# Get all protected areas (simplified list)
@router.get("/", response_model=List[ProtectedAreaList])
async def get_protected_areas(
    skip: int = 0,
    limit: int = 100,
    country_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(ProtectedAreaModel)
    if country_id:
        query = query.filter(ProtectedAreaModel.country_id == country_id)
    protected_areas = query.offset(skip).limit(limit).all()
    return protected_areas

# Get a specific protected area by ID
@router.get("/{area_id}", response_model=ProtectedArea)
async def get_protected_area(
    area_id: int,
    db: Session = Depends(get_db)
):
    protected_area = db.query(ProtectedAreaModel).filter(ProtectedAreaModel.id == area_id).first()
    if protected_area is None:
        raise HTTPException(status_code=404, detail="Protected area not found")
    return protected_area

# Create a new protected area (admin only)
@router.post("/", response_model=ProtectedArea, status_code=status.HTTP_201_CREATED)
async def create_protected_area(
    protected_area: ProtectedAreaCreate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    # Check if user is admin
    if not current_user.is_superuser:
        raise HTTPException(status_code=403, detail="Not authorized to create protected areas")
    
    # Convert Pydantic model to dict
    area_data = protected_area.dict()
    
    # Convert boundaries to JSON string if provided
    if area_data["boundaries"] is not None:
        area_data["boundaries"] = json.dumps(area_data["boundaries"])
    
    # Create DB model
    db_protected_area = ProtectedAreaModel(**area_data)
    
    db.add(db_protected_area)
    db.commit()
    db.refresh(db_protected_area)
    
    return db_protected_area

# Update an existing protected area (admin only)
@router.put("/{area_id}", response_model=ProtectedArea)
async def update_protected_area(
    area_id: int,
    protected_area_update: ProtectedAreaUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    # Check if user is admin
    if not current_user.is_superuser:
        raise HTTPException(status_code=403, detail="Not authorized to update protected areas")
    
    db_protected_area = db.query(ProtectedAreaModel).filter(ProtectedAreaModel.id == area_id).first()
    if db_protected_area is None:
        raise HTTPException(status_code=404, detail="Protected area not found")
    
    # Update fields from request
    update_data = protected_area_update.dict(exclude_unset=True)
    
    # Convert boundaries to JSON string if provided
    if "boundaries" in update_data and update_data["boundaries"] is not None:
        update_data["boundaries"] = json.dumps(update_data["boundaries"])
    
    for key, value in update_data.items():
        setattr(db_protected_area, key, value)
    
    db.commit()
    db.refresh(db_protected_area)
    
    return db_protected_area

# Delete a protected area (admin only)
@router.delete("/{area_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_protected_area(
    area_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    # Check if user is admin
    if not current_user.is_superuser:
        raise HTTPException(status_code=403, detail="Not authorized to delete protected areas")
    
    db_protected_area = db.query(ProtectedAreaModel).filter(ProtectedAreaModel.id == area_id).first()
    if db_protected_area is None:
        raise HTTPException(status_code=404, detail="Protected area not found")
    
    db.delete(db_protected_area)
    db.commit()
    
    return None

# Get all protected area boundaries as GeoJSON for map display
@router.get("/geojson/all")
async def get_protected_areas_geojson(
    country_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(ProtectedAreaModel)
    if country_id:
        query = query.filter(ProtectedAreaModel.country_id == country_id)
    protected_areas = query.all()
    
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
                        "ecosystem_types": area.ecosystem_types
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