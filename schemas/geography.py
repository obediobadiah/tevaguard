from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class CountryBase(BaseModel):
    name: str
    iso_code: Optional[str] = None
    latitude: float
    longitude: float
    radius_km: Optional[float] = None
    is_active: bool = False

class CountryUpdate(BaseModel):
    name: Optional[str] = None
    iso_code: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    radius_km: Optional[float] = None
    is_active: Optional[bool] = None

class ProvinceBase(BaseModel):
    name: str
    country_id: int
    latitude: float
    longitude: float
    radius_km: Optional[float] = None

class ZoneBase(BaseModel):
    name: str
    country_id: int
    province_id: Optional[int] = None
    latitude: float
    longitude: float
    radius_km: Optional[float] = None

class Country(CountryBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True

class Province(ProvinceBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    # We can include the country if needed
    # country: Country

    class Config:
        orm_mode = True

class FishingZone(ZoneBase):
    id: int
    water_body: Optional[str] = None
    species_present: Optional[str] = None
    created_at: datetime
    
    class Config:
        orm_mode = True

class MiningZone(ZoneBase):
    id: int
    mineral_type: Optional[str] = None
    status: Optional[str] = None
    created_at: datetime
    
    class Config:
        orm_mode = True

class PollutionZone(ZoneBase):
    id: int
    pollution_type: Optional[str] = None
    severity_level: Optional[str] = None
    created_at: datetime
    
    class Config:
        orm_mode = True

# Extended versions with relationships
class ProvinceWithCountry(Province):
    country: Country

class CountryWithProvinces(Country):
    provinces: List[Province] = []
