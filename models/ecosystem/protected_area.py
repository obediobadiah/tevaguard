from sqlalchemy import Column, Integer, String, Float, Text, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import JSONB
from db.database import Base

class ProtectedArea(Base):
    __tablename__ = "protected_areas"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(JSONB, index=True) # {"en": "...", "fr": "..."}
    description = Column(JSONB, nullable=True) # {"en": "...", "fr": "..."}
    established_year = Column(Integer, nullable=True)
    area_size = Column(Float, nullable=True)  # Size in square kilometers
    area_unit = Column(String, default="km²")
    biodiversity_level = Column(String, nullable=True)  # High, Medium, Low
    status = Column(String, nullable=True)  # Endangered, Stable, Recovering
    
    # GeoJSON boundary as a JSON field
    boundaries = Column(JSON, nullable=True)
    
    # Comma-separated ecosystem types (forest, wetland, grassland, marine)
    ecosystem_types = Column(String, nullable=True)
    
    # Country scoping
    country_id = Column(Integer, ForeignKey("countries.id"), nullable=True, index=True)
    country = relationship("Country")
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now()) 

from sqlalchemy import event
from services.translation import translation_service

def auto_translate_protected_area(mapper, connection, target):
    fields_to_translate = ["name", "description"]
    for field in fields_to_translate:
        val = getattr(target, field, None)
        if val is not None and isinstance(val, str):
            setattr(target, field, translation_service.create_multilang_field(val))

event.listen(ProtectedArea, "before_insert", auto_translate_protected_area)
event.listen(ProtectedArea, "before_update", auto_translate_protected_area)