import fastapi
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import json
from sqlalchemy import and_, or_, func

from db.database import get_db
from schemas.alert.alert import (
    Alert,
    AlertCreate,
    AlertUpdate,
    AlertStatusUpdate,
    AlertDetail,
)
from models.alert.alert import Alert as AlertModel
from models.user.user import User as UserModel
from services.auth import get_current_active_user
from utils.smtp_dispatcher import broadcast_alert_notification
import logging

logger = logging.getLogger(__name__)

async def get_redis_client():
    try:
        from fastapi_cache import FastAPICache
        backend = FastAPICache.get_backend()
        if backend and hasattr(backend, "redis"):
            return backend.redis
    except Exception:
        pass
    return None

def make_alerts_cache_key(current_user, country_id, skip, limit, **filters):
    import hashlib
    import json
    org_id = str(current_user.organization).lower() if current_user.organization else "none"
    role = current_user.role
    effective_country = country_id if country_id is not None else (current_user.country_id if role != "admin" else "all")
    
    filter_data = {k: v for k, v in filters.items() if v is not None}
    filter_data.update({"skip": skip, "limit": limit})
    filter_hash = hashlib.md5(json.dumps(filter_data, sort_keys=True).encode()).hexdigest()
    
    return f"alerts:country:{effective_country}:org:{org_id}:role:{role}:filters:{filter_hash}"

async def invalidate_alerts_cache(country_id: int):
    redis = await get_redis_client()
    if not redis:
        return
    try:
        if country_id is not None:
            pattern = f"alerts:country:{country_id}:*"
            cursor = 0
            while True:
                cursor, keys = await redis.scan(cursor, match=pattern, count=100)
                if keys:
                    await redis.delete(*keys)
                if cursor == 0:
                    break
        
        pattern_all = "alerts:country:all:*"
        cursor_all = 0
        while True:
            cursor_all, keys_all = await redis.scan(cursor_all, match=pattern_all, count=100)
            if keys_all:
                await redis.delete(*keys_all)
            if cursor_all == 0:
                break
    except Exception as e:
        logger.warning(f"Cache invalidation failed: {e}")

router = APIRouter(
    prefix="/api/alerts",
    tags=["alerts"],
    responses={404: {"description": "Not found"}},
)


# Get all alerts with optional filtering
@router.get("/")
async def get_alerts(
    skip: int = 0,
    limit: int = 1000,
    type: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    min_lat: Optional[float] = None,
    max_lat: Optional[float] = None,
    min_lon: Optional[float] = None,
    max_lon: Optional[float] = None,
    # Country scoping — defaults to user's own country; pass 0 to bypass (admin only)
    country_id: Optional[int] = Query(None, description="Filter by country. Defaults to user's home country."),
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    # Asynchronous DB query execution helper
    async def db_fetch():
        query = db.query(AlertModel)

        # ── COUNTRY SCOPING ─────────────────────────────────────────────────
        effective_country = country_id
        if current_user.role != "admin":
            effective_country = current_user.country_id
        
        if effective_country is not None and effective_country != 0:
            query = query.filter(AlertModel.country_id == effective_country)
        elif current_user.role != "admin" and effective_country is None:
            query = query.filter(AlertModel.country_id == -1)
        # ────────────────────────────────────────────────────────────────────

        # Spatial Bounding Box Filter
        if all(v is not None for v in [min_lat, max_lat, min_lon, max_lon]):
            query = query.filter(
                AlertModel.latitude >= min_lat,
                AlertModel.latitude <= max_lat,
                AlertModel.longitude >= min_lon,
                AlertModel.longitude <= max_lon
            )

        if current_user.role != "admin":
            org_clause = (
                and_(
                    AlertModel.visibility == "organization",
                    AlertModel.owner_id.in_(
                        db.query(UserModel.id).filter(
                            UserModel.organization.isnot(None),
                            UserModel.organization != "",
                            func.lower(UserModel.organization)
                            == func.lower(current_user.organization),
                        )
                    ),
                )
                if current_user.organization
                else False
            )

            query = query.filter(
                or_(
                    AlertModel.visibility == "public",
                    org_clause,
                    AlertModel.owner_id == current_user.id,
                )
            )

        if type:
            if "," in type:
                types_list = [t.strip().lower() for t in type.split(",")]
                query = query.filter(AlertModel.type.in_(types_list))
            else:
                query = query.filter(AlertModel.type == type)

        if severity:
            query = query.filter(AlertModel.severity == severity)

        if status:
            query = query.filter(AlertModel.status == status)

        if search:
            search_term = f"%{search}%"
            query = query.filter(
                (AlertModel.description.cast(fastapi.Text).ilike(search_term))
                | (AlertModel.location_name.cast(fastapi.Text).ilike(search_term))
                | (AlertModel.region.cast(fastapi.Text).ilike(search_term))
            )

        if start_date:
            try:
                start_datetime = datetime.fromisoformat(start_date.replace("Z", "+00:00"))
                query = query.filter(AlertModel.timestamp >= start_datetime)
            except ValueError:
                raise HTTPException(
                    status_code=fastapi.status.HTTP_400_BAD_REQUEST,
                    detail="Invalid start_date format. Use ISO format.",
                )

        if end_date:
            try:
                end_datetime = datetime.fromisoformat(end_date.replace("Z", "+00:00"))
                query = query.filter(AlertModel.timestamp <= end_datetime)
            except ValueError:
                raise HTTPException(
                    status_code=fastapi.status.HTTP_400_BAD_REQUEST,
                    detail="Invalid end_date format. Use ISO format.",
                )

        # Global total for badge counters
        total_count = query.count()

        # Type-specific counts for the sidebar
        counts_query = query.with_entities(
            AlertModel.type, 
            func.count(AlertModel.id)
        ).group_by(AlertModel.type).all()
        
        type_counts = {str(row[0]).lower() if row[0] else "unknown": row[1] for row in counts_query}

        # Apply sorting and pagination
        if limit > 2000:
            # ULTRA-FAST MAP FETCHING: Bypass ORM object creation for 10k+ rows
            raw_alerts = query.with_entities(
                AlertModel.id, AlertModel.latitude, AlertModel.longitude,
                AlertModel.type, AlertModel.severity, AlertModel.location_name,
                AlertModel.region, AlertModel.description, AlertModel.timestamp, 
                AlertModel.status, AlertModel.created_at
            ).order_by(AlertModel.timestamp.desc()).offset(skip).limit(limit).all()
            
            alerts = [
                {
                    "id": r[0], "latitude": r[1], "longitude": r[2],
                    "type": r[3], "severity": r[4], "location_name": r[5],
                    "region": r[6], "description": r[7], 
                    "timestamp": r[8].isoformat() if r[8] else None, 
                    "status": r[9],
                    "created_at": r[10].isoformat() if r[10] else None
                } for r in raw_alerts
            ]
        else:
            query = query.order_by(AlertModel.timestamp.desc())
            raw_alerts = query.offset(skip).limit(limit).all()
            alerts = [a.to_dict() for a in raw_alerts]

        return {
            "items": alerts, 
            "total_count": total_count,
            "type_counts": type_counts
        }

    redis = await get_redis_client()
    if not redis:
        return await db_fetch()
        
    cache_key = make_alerts_cache_key(
        current_user, country_id, skip, limit,
        type=type, severity=severity, status=status, search=search,
        start_date=start_date, end_date=end_date,
        min_lat=min_lat, max_lat=max_lat, min_lon=min_lon, max_lon=max_lon
    )
    
    # 1. Try to read from cache optimistically
    try:
        cached = await redis.get(cache_key)
        if cached:
            return json.loads(cached)
    except Exception as e:
        logger.warning(f"Cache get failed: {e}")
        
    # 2. Prevent Thundering Herd / Cache Stampede via Redis Locks
    lock_key = f"lock:{cache_key}"
    try:
        async with redis.lock(lock_key, timeout=10):
            # Double-check inside the lock
            cached = await redis.get(cache_key)
            if cached:
                return json.loads(cached)
                
            # DB execution
            result = await db_fetch()
            
            # Set in Redis with 5-minute (300 seconds) expiration
            await redis.set(cache_key, json.dumps(result), ex=300)
            return result
    except Exception as e:
        logger.warning(f"Caching/Locking failed, falling back to direct DB fetch: {e}")
        return await db_fetch()


# Get a specific alert by ID
@router.get("/{alert_id}", response_model=AlertDetail)
async def get_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    alert = db.query(AlertModel).filter(AlertModel.id == alert_id).first()
    if not alert:
        raise HTTPException(
            status_code=fastapi.status.HTTP_404_NOT_FOUND, detail="Alert not found"
        )

    # Permission Check
    is_admin = current_user.role == "admin"
    if not is_admin:
        is_visible = False
        if alert.visibility == "public":
            is_visible = True
        elif (
            alert.visibility == "organization"
            and alert.owner
            and (alert.owner.organization or "").lower()
            == (current_user.organization or "").lower()
        ):
            is_visible = True
        elif alert.owner_id == current_user.id:
            is_visible = True

        if not is_visible:
            raise HTTPException(
                status_code=403, detail="Not authorized to view this alert"
            )

    # Add user details to response only if admin or same org
    alert_dict = {**alert.__dict__}

    if alert.owner:
        creator_org = (alert.owner.organization or "").lower()
        my_org = (current_user.organization or "").lower()
        if is_admin or creator_org == my_org or alert.owner_id == current_user.id:
            alert_dict["created_by"] = {
                "id": alert.owner.id,
                "username": alert.owner.username,
                "full_name": alert.owner.full_name,
            }
        else:
            alert_dict["created_by"] = None

    return alert_dict


# Create a new alert
@router.post("/", response_model=Alert, status_code=status.HTTP_201_CREATED)
async def create_alert(
    alert: AlertCreate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    # Observers cannot create alerts
    if current_user.role == "observer":
        raise HTTPException(status_code=403, detail="Observers cannot create alerts")

    # Convert the Pydantic model to dict and remove None values
    alert_data = alert.dict(exclude_unset=True)

    from services.translation import translation_service

    # Auto-translate text fields to JSONB (EN and FR)
    if isinstance(alert_data.get("description"), str):
        alert_data["description"] = translation_service.create_multilang_field(alert_data["description"])
    if isinstance(alert_data.get("location_name"), str):
        alert_data["location_name"] = translation_service.create_multilang_field(alert_data["location_name"])
    if isinstance(alert_data.get("region"), str):
        alert_data["region"] = translation_service.create_multilang_field(alert_data["region"])
    if isinstance(alert_data.get("source"), str):
        alert_data["source"] = translation_service.create_multilang_field(alert_data["source"])

    # Create DB model
    db_alert = AlertModel(**alert_data, owner_id=current_user.id)

    # --- Intelligent Theater Scoping & Enforcement ---
    try:
        from models.geography import Country
        from geoalchemy2 import functions as geo_func
        from geoalchemy2.types import Geography
        from sqlalchemy import cast
        
        # 1. Detect which theater the coordinates fall into
        # We must cast Geometry to Geography for ST_DWithin to use meters correctly in 4326
        alert_point = f"POINT({db_alert.longitude} {db_alert.latitude})"
        detected_country = db.query(Country).filter(
            Country.is_active == True,
            geo_func.ST_DWithin(
                cast(Country.geom, Geography),
                geo_func.ST_GeographyFromText(alert_point),
                Country.radius_km * 1000 
            )
        ).first()

        # 2. Enforcement Logic
        is_admin = current_user.role == "admin"
        
        if not is_admin:
            if not detected_country or detected_country.id != current_user.country_id:
                user_country_name = "your home theater"
                if current_user.country_id:
                    user_c = db.query(Country).filter(Country.id == current_user.country_id).first()
                    if user_c:
                        name_dict = user_c.name if isinstance(user_c.name, dict) else json.loads(user_c.name)
                        user_country_name = name_dict.get('en', 'your country')

                raise HTTPException(
                    status_code=400,
                    detail=f"The coordinates entered ({db_alert.latitude}, {db_alert.longitude}) do not fall within {user_country_name}. You are only authorized to declare alerts in your assigned territory."
                )
            
            db_alert.country_id = current_user.country_id
        else:
            db_alert.country_id = detected_country.id if detected_country else None

    except HTTPException as he:
        # Re-raise HTTP exceptions (like the 400 validation error)
        raise he
    except Exception as e:
        # Catch unexpected spatial/database errors for debugging
        import traceback
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Theater scoping error: {str(e)}")

    db.add(db_alert)
    db.commit()
    db.refresh(db_alert)
    await invalidate_alerts_cache(db_alert.country_id)


    return db_alert


# Update an existing alert
@router.put("/{alert_id}", response_model=Alert)
async def update_alert(
    alert_id: int,
    alert_update: AlertUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    db_alert = db.query(AlertModel).filter(AlertModel.id == alert_id).first()
    if db_alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")

    # Check if user has permission to update
    if current_user.role != "admin" and db_alert.owner_id != current_user.id:
        raise HTTPException(
            status_code=403, detail="Not authorized to update this alert"
        )

    # Update fields from request
    update_data = alert_update.dict(exclude_unset=True)

    from services.translation import translation_service

    # Auto-translate text fields to JSONB (EN and FR)
    if isinstance(update_data.get("description"), str):
        update_data["description"] = translation_service.create_multilang_field(update_data["description"])
    if isinstance(update_data.get("location_name"), str):
        update_data["location_name"] = translation_service.create_multilang_field(update_data["location_name"])
    if isinstance(update_data.get("region"), str):
        update_data["region"] = translation_service.create_multilang_field(update_data["region"])
    if isinstance(update_data.get("source"), str):
        update_data["source"] = translation_service.create_multilang_field(update_data["source"])

    for key, value in update_data.items():
        setattr(db_alert, key, value)

    db.commit()
    db.refresh(db_alert)
    await invalidate_alerts_cache(db_alert.country_id)

    return db_alert


# Update alert status
@router.patch("/{alert_id}/status", response_model=Alert)
async def update_alert_status(
    alert_id: int,
    status_update: AlertStatusUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    db_alert = db.query(AlertModel).filter(AlertModel.id == alert_id).first()
    if db_alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")

    # Update status logic (Anyone authorized can update status if it's their alert or they are admin)
    if current_user.role != "admin" and db_alert.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to change status")

    db_alert.status = status_update.status

    # Update verification or resolution details if needed
    if status_update.status == "verified":
        verification_details = {
            "verifiedBy": current_user.id,
            "verificationDate": datetime.utcnow().isoformat(),
            "notes": status_update.notes,
        }
        db_alert.verification_details = verification_details

    elif status_update.status == "resolved":
        resolution_details = {
            "resolvedBy": current_user.id,
            "resolutionDate": datetime.utcnow().isoformat(),
            "notes": status_update.notes,
        }
        db_alert.resolution_details = resolution_details

    db.commit()
    db.refresh(db_alert)
    await invalidate_alerts_cache(db_alert.country_id)

    return db_alert


# Delete an alert
@router.delete("/{alert_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    db_alert = db.query(AlertModel).filter(AlertModel.id == alert_id).first()
    if db_alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")

    # Only admins or the owner of the alert can delete
    if current_user.role != "admin" and db_alert.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this alert")

    country_id = db_alert.country_id
    db.delete(db_alert)
    db.commit()
    await invalidate_alerts_cache(country_id)

    return None
