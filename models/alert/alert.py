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
    description = Column(Text)
    timestamp = Column(DateTime(timezone=True), primary_key=True, index=True, server_default=func.now())

    # Location details
    location_name = Column(String)
    region = Column(String, index=True)  # Province or state name
    latitude = Column(Float)
    longitude = Column(Float)

    # Status information
    status = Column(
        String, index=True, default="active"
    )  # active, investigating, verified, resolved
    source = Column(String)  # NASA FIRMS, Global Forest Watch, Community Report, etc.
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
