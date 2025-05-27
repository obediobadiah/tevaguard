from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float, Text, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from db.database import Base

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    type = Column(String, index=True)  # fire, deforestation, pollution, poaching
    severity = Column(String, index=True)  # low, medium, high
    description = Column(Text)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    
    # Location details
    location_name = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    
    # Status information
    status = Column(String, index=True, default="active")  # active, investigating, verified, resolved
    source = Column(String)  # NASA FIRMS, Global Forest Watch, Community Report, etc.
    affected_area = Column(String, nullable=True)  # Size of affected area with unit (e.g., "12.5 hectares")
    
    # Relationships
    created_by_id = Column(Integer, ForeignKey("users.id"))
    created_by = relationship("User", back_populates="alerts", foreign_keys=[created_by_id])
    
    assigned_to_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    assigned_to = relationship("User", back_populates="assigned_alerts", foreign_keys=[assigned_to_id])
    
    # Optional JSON fields for additional data
    images = Column(JSON, nullable=True)  # Array of image URLs
    verification_details = Column(JSON, nullable=True)  # Verification metadata
    resolution_details = Column(JSON, nullable=True)  # Resolution metadata
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now()) 