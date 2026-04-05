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

router = APIRouter(
    prefix="/api/alerts",
    tags=["alerts"],
    responses={404: {"description": "Not found"}},
)


# Get all alerts with optional filtering
@router.get("/", response_model=List[Alert])
async def get_alerts(
    skip: int = 0,
    limit: int = 100000,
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
    # Build the query with filters
    query = db.query(AlertModel)

    # ── COUNTRY SCOPING ─────────────────────────────────────────────────
    # We now enforce current_user.country_id as the default theater for everyone.
    # Admins can bypass by explicitly passing country_id=0 or another ID.
    effective_country = country_id
    
    if current_user.role != "admin":
        # Non-admins are strictly limited to their own country
        effective_country = current_user.country_id
    
    if effective_country is not None and effective_country != 0:
        query = query.filter(AlertModel.country_id == effective_country)
    elif current_user.role != "admin" and effective_country is None:
        # Mandatory Scoping: No country = No data access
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
        # Build org-visibility clause only when the current user has an org set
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
        query = query.filter(AlertModel.type == type)

    if severity:
        query = query.filter(AlertModel.severity == severity)

    if status:
        query = query.filter(AlertModel.status == status)

    if search:
        search_term = f"%{search}%"
        # For JSONB fields, ilike on cast to text might be needed, or standard jsonb extraction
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

    query = query.order_by(AlertModel.timestamp.desc())

    # Apply pagination
    alerts = query.offset(skip).limit(limit).all()

    return alerts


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

    db.add(db_alert)
    db.commit()
    db.refresh(db_alert)

    # Trigger Broadcast for high-impact public alerts
    if db_alert.visibility == "public" and db_alert.severity in [
        "medium",
        "high",
        "critical",
    ]:
        broadcast_alert_notification(
            db,
            {
                "type": db_alert.type,
                "severity": db_alert.severity,
                "location_name": db_alert.location_name,
                "description": db_alert.description,
                "timestamp": db_alert.timestamp.isoformat()
                if db_alert.timestamp
                else "Just now",
            },
        )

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

    return db_alert


# Delete an alert
@router.delete("/{alert_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    # Only admins can delete alerts
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete alerts")

    db_alert = db.query(AlertModel).filter(AlertModel.id == alert_id).first()
    if db_alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")

    db.delete(db_alert)
    db.commit()

    return None
