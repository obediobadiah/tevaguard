from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime

# Base ProtectedArea schema with common attributes
class ProtectedAreaBase(BaseModel):
    name: Any = Field(..., description="Name of the protected area")
    description: Optional[Any] = Field(None, description="Description of the protected area")
    established_year: Optional[int] = Field(None, description="Year when the area was established")
    area_size: Optional[float] = Field(None, description="Size of the area")
    area_unit: str = Field("km²", description="Unit of area measurement")
    biodiversity_level: Optional[str] = Field(None, description="Biodiversity level: High, Medium, Low")
    status: Optional[str] = Field(None, description="Conservation status: Endangered, Stable, Recovering")
    
    # GeoJSON boundary as a dictionary
    boundaries: Optional[Dict[str, Any]] = Field(None, description="GeoJSON representation of the area boundaries")
    
    # Ecosystem types as a comma-separated string
    ecosystem_types: Optional[str] = Field(None, description="Comma-separated list of ecosystem types")
    
    # Country scoping
    country_id: Optional[int] = Field(None, description="The ID of the country this area belongs to")

# Schema for creating a new protected area
class ProtectedAreaCreate(ProtectedAreaBase):
    pass

# Schema for updating a protected area
class ProtectedAreaUpdate(BaseModel):
    name: Optional[Any] = None
    description: Optional[Any] = None
    established_year: Optional[int] = None
    area_size: Optional[float] = None
    area_unit: Optional[str] = None
    biodiversity_level: Optional[str] = None
    status: Optional[str] = None
    boundaries: Optional[Dict[str, Any]] = None
    ecosystem_types: Optional[str] = None
    country_id: Optional[int] = None

# Schema for protected area in responses
class ProtectedArea(ProtectedAreaBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        orm_mode = True

# Schema for returning all protected areas with simplified information
class ProtectedAreaList(BaseModel):
    id: int
    name: Any
    status: Optional[str] = None
    ecosystem_types: Optional[str] = None
    
    class Config:
        orm_mode = True 