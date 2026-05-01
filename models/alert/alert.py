from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    Float,
    Text,
    UniqueConstraint,
    ForeignKey,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import JSONB
from db.database import Base
import json


class Alert(Base):
    __tablename__ = "alerts"

    __table_args__ = (
        UniqueConstraint(
            "type", "latitude", "longitude", "timestamp", name="_alert_location_time_uc"
        ),
        {"postgresql_partition_by": "RANGE (timestamp)"},
    )

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    type = Column(
        String, primary_key=True, index=True
    )  # fire, deforestation, pollution, poaching
    severity = Column(String, index=True)  # Low, Medium, High, Critical
    confidence = Column(Float, nullable=True)  # e.g., NASA FIRMS confidence
    description = Column(JSONB) # {"en": "...", "fr": "..."}
    timestamp = Column(DateTime(timezone=True), primary_key=True, index=True, server_default=func.now())

    # Location details
    location_name = Column(JSONB) # {"en": "...", "fr": "..."}
    region = Column(JSONB, index=True)  # {"en": "...", "fr": "..."}
    latitude = Column(Float)
    longitude = Column(Float)

    # Status information
    status = Column(
        String, index=True, default="active"
    )  # active, investigating, verified, resolved
    source = Column(JSONB)  # {"en": "...", "fr": "..."}
    affected_area = Column(
        String, nullable=True
    )  # Size of affected area with unit (e.g., "12.5 hectares")

    # Optional JSON fields for additional data
    images = Column(JSONB, nullable=True)  # Array of image URLs
    verification_details = Column(JSONB, nullable=True)  # Verification metadata
    resolution_details = Column(JSONB, nullable=True)  # Resolution metadata

    # Ownership and Visibility Policies
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    visibility = Column(String, default="public") # public, organization, private

    # Country scoping — which African country this alert belongs to
    country_id = Column(Integer, ForeignKey("countries.id"), nullable=True, index=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    owner = relationship("User", foreign_keys=[owner_id])
    country = relationship("Country", foreign_keys=[country_id])

    def get_translated(self, field_name: str, lang: str = "en") -> str:
        """Helper to get translated content for a JSONB multilang field"""
        val = getattr(self, field_name, None)
        if not val:
            return ""
        
        # Ensure we are dealing with a dict (JSONB fields often auto-convert but double check)
        data = val
        if isinstance(val, str):
            try:
                data = json.loads(val)
            except:
                return val
        
        if not isinstance(data, dict):
            return str(data)
        # Map "French" -> "fr", "English" -> "en"
        lang_code = "fr" if lang.lower().startswith("f") else "en"
        res = data.get(lang_code) or data.get("en") or list(data.values())[0] or ""

        # NUCLEAR OPTION: Scrub any nested JSON string from the result
        if isinstance(res, str) and '{' in res:
            import re
            res = re.sub(r'\{[\'"]en[\'"]:\s*[\'"]([^\'"]+)[\'"],\s*[\'"]fr[\'"]:\s*[\'"]([^\'"]+)[\'"]\}', r'\1', res)
            res = res.replace('\\"', '')
        
        return res

    def to_dict(self):
        return {
            "id": self.id,
            "type": self.type,
            "severity": self.severity,
            "confidence": self.confidence,
            "description": self.description,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None,
            "location_name": self.location_name,
            "region": self.region,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "status": self.status,
            "source": self.source,
            "affected_area": self.affected_area,
            "owner_id": self.owner_id,
            "visibility": self.visibility,
            "country_id": self.country_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


from sqlalchemy import event
from services.translation import translation_service

def auto_translate_jsonb_fields(mapper, connection, target):
    """Automatically converts string inputs on JSONB fields to multilang dicts"""
    fields_to_translate = ["description", "location_name", "region", "source"]
    
    for field in fields_to_translate:
        val = getattr(target, field, None)
        if val is not None:
            # We always pass it through the service to ensure consistent multilang format
            # and to catch cases where en == fr (which triggers real translation)
            setattr(target, field, translation_service.create_multilang_field(val))

event.listen(Alert, "before_insert", auto_translate_jsonb_fields)
event.listen(Alert, "before_update", auto_translate_jsonb_fields)

