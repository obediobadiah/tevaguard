from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# Base Alert schema with common attributes
class AlertBase(BaseModel):
    type: str = Field(..., description="Type of alert: fire, deforestation, pollution, poaching")
    severity: str = Field(..., description="Severity level: low, medium, high")
    description: str = Field(..., description="Detailed description of the alert")
    
    location_name: str = Field(..., description="Name of the location")
    latitude: float = Field(..., description="Latitude coordinate")
    longitude: float = Field(..., description="Longitude coordinate")
    
    status: str = Field("active", description="Status: active, investigating, verified, resolved")
    source: str = Field(..., description="Source of the alert: NASA FIRMS, Global Forest Watch, etc.")
    affected_area: Optional[str] = Field(None, description="Size of affected area with unit")
    visibility: str = Field("public", description="public, organization, private")
    
    images: Optional[List[str]] = Field(None, description="List of image URLs")

# Schema for creating a new alert
class AlertCreate(AlertBase):
    pass

# Schema for updating an alert
class AlertUpdate(BaseModel):
    type: Optional[str] = None
    severity: Optional[str] = None
    description: Optional[str] = None
    
    location_name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    
    status: Optional[str] = None
    source: Optional[str] = None
    affected_area: Optional[str] = None
    
    images: Optional[List[str]] = None
    assigned_to_id: Optional[int] = None
    
    verification_details: Optional[Dict[str, Any]] = None
    resolution_details: Optional[Dict[str, Any]] = None
    visibility: Optional[str] = None

# Schema for updating just the alert status
class AlertStatusUpdate(BaseModel):
    status: str = Field(..., description="New status: active, investigating, verified, resolved")
    notes: Optional[str] = Field(None, description="Optional notes about the status change")

# Schema for alert in responses
class Alert(AlertBase):
    id: int
    owner_id: Optional[int] = None
    created_by_id: Optional[int] = None
    assigned_to_id: Optional[int] = None
    confidence: Optional[float] = None
    
    verification_details: Optional[Dict[str, Any]] = None
    resolution_details: Optional[Dict[str, Any]] = None

    
    created_at: datetime
    updated_at: Optional[datetime] = None
    timestamp: datetime
    
    class Config:
        orm_mode = True

# Schema for a more detailed alert response including user information
class AlertDetail(Alert):
    created_by: Optional[Dict[str, Any]] = None
    assigned_to: Optional[Dict[str, Any]] = None 