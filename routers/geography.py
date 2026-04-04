from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from db.database import get_db
from models.geography import Country as CountryModel, Province as ProvinceModel
from schemas.geography import Country, CountryWithProvinces, ProvinceWithCountry, CountryUpdate
from models.user.user import User as UserModel
from services.auth import get_current_active_user

try:
    from fastapi_cache.decorator import cache
    CACHE_AVAILABLE = True
except ImportError:
    CACHE_AVAILABLE = False
    def cache(expire=0):
        def decorator(func):
            return func
        return decorator

router = APIRouter(
    prefix="/api/geography",
    tags=["geography"],
)

@router.get("/countries", response_model=List[Country])
async def list_countries(active_only: bool = True, db: Session = Depends(get_db)):
    """
    List African countries. By default only returns is_active=True countries
    so new users only see countries the platform is live in.
    """
    query = db.query(CountryModel)
    if active_only:
        query = query.filter(CountryModel.is_active.is_(True))
    return query.all()

@router.get("/countries/{country_id}", response_model=CountryWithProvinces)
async def get_country(country_id: int, db: Session = Depends(get_db)):
    country = db.query(CountryModel).filter(CountryModel.id == country_id).first()
    if not country:
        raise HTTPException(status_code=404, detail="Country not found")
    return country

@router.get("/provinces", response_model=List[ProvinceWithCountry])
async def list_provinces(country_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(ProvinceModel)
    if country_id:
        query = query.filter(ProvinceModel.country_id == country_id)
    return query.all()

@router.get("/provinces/{province_id}", response_model=ProvinceWithCountry)
async def get_province(province_id: int, db: Session = Depends(get_db)):
    province = db.query(ProvinceModel).filter(ProvinceModel.id == province_id).first()
    if not province:
        raise HTTPException(status_code=404, detail="Province not found")
    return province

@router.put("/countries/{country_id}", response_model=Country)
async def update_country(
    country_id: int, 
    country_update: CountryUpdate, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can manage countries")
        
    country = db.query(CountryModel).filter(CountryModel.id == country_id).first()
    if not country:
        raise HTTPException(status_code=404, detail="Country not found")
        
    update_data = country_update.dict(exclude_unset=True)
    
    from services.translation import translation_service
    if isinstance(update_data.get("name"), str):
        update_data["name"] = translation_service.create_multilang_field(update_data["name"])

    for key, value in update_data.items():
        setattr(country, key, value)
        
    db.commit()
    db.refresh(country)
    return country
