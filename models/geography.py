from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    ForeignKey,
    DateTime,
)
from sqlalchemy.orm import relationship, deferred
from sqlalchemy.sql import func
from geoalchemy2 import Geometry
from db.database import Base

class Country(Base):
    __tablename__ = "countries"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    iso_code = Column(String, unique=True, index=True, nullable=True) # e.g. COD, KEN
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    # Using Geography to support distance queries accurately
    geom = deferred(Column(Geometry('POINT', srid=4326, spatial_index=True)))
    radius_km = Column(Float, nullable=True)
    is_active = Column(Boolean, default=False)  # Only allow active countries

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    provinces = relationship("Province", back_populates="country")
    fishing_zones = relationship("FishingZone", back_populates="country")
    mining_zones = relationship("MiningZone", back_populates="country")
    pollution_zones = relationship("PollutionZone", back_populates="country")


class Province(Base):
    __tablename__ = "provinces"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    country_id = Column(Integer, ForeignKey("countries.id"), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    geom = deferred(Column(Geometry('POINT', srid=4326, spatial_index=True)))
    radius_km = Column(Float, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    country = relationship("Country", back_populates="provinces")
    fishing_zones = relationship("FishingZone", back_populates="province")
    mining_zones = relationship("MiningZone", back_populates="province")
    pollution_zones = relationship("PollutionZone", back_populates="province")


class FishingZone(Base):
    __tablename__ = "fishing_zones"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    country_id = Column(Integer, ForeignKey("countries.id"), nullable=False)
    province_id = Column(Integer, ForeignKey("provinces.id"), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    geom = deferred(Column(Geometry('POINT', srid=4326, spatial_index=True)))
    radius_km = Column(Float, nullable=True)
    
    water_body = Column(String, nullable=True)
    species_present = Column(String, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    country = relationship("Country", back_populates="fishing_zones")
    province = relationship("Province", back_populates="fishing_zones")


class MiningZone(Base):
    __tablename__ = "mining_zones"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    country_id = Column(Integer, ForeignKey("countries.id"), nullable=False)
    province_id = Column(Integer, ForeignKey("provinces.id"), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    geom = deferred(Column(Geometry('POINT', srid=4326, spatial_index=True)))
    radius_km = Column(Float, nullable=True)
    
    mineral_type = Column(String, nullable=True)
    status = Column(String, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    country = relationship("Country", back_populates="mining_zones")
    province = relationship("Province", back_populates="mining_zones")


class PollutionZone(Base):
    __tablename__ = "pollution_zones"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    country_id = Column(Integer, ForeignKey("countries.id"), nullable=False)
    province_id = Column(Integer, ForeignKey("provinces.id"), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    geom = deferred(Column(Geometry('POINT', srid=4326, spatial_index=True)))
    radius_km = Column(Float, nullable=True)

    pollution_type = Column(String, nullable=True)
    severity_level = Column(String, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    country = relationship("Country", back_populates="pollution_zones")
    province = relationship("Province", back_populates="pollution_zones")
