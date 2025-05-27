from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import json

from db.database import get_db
from schemas.alert.alert import Alert, AlertCreate, AlertUpdate, AlertStatusUpdate, AlertDetail
from models.alert.alert import Alert as AlertModel
from models.user.user import User as UserModel
from services.auth import get_current_active_user

router = APIRouter(
    prefix="/api/alerts",
    tags=["alerts"],
    responses={404: {"description": "Not found"}},
)

# Get all alerts with optional filtering
@router.get("/", response_model=List[Alert])
async def get_alerts(
    skip: int = 0,
    limit: int = 100,
    type: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    # Build the query with filters
    query = db.query(AlertModel)
    
    if type:
        query = query.filter(AlertModel.type == type)
    
    if severity:
        query = query.filter(AlertModel.severity == severity)
    
    if status:
        query = query.filter(AlertModel.status == status)
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (AlertModel.description.ilike(search_term)) | 
            (AlertModel.location_name.ilike(search_term))
        )
    
    if start_date:
        try:
            start_datetime = datetime.fromisoformat(start_date.replace("Z", "+00:00"))
            query = query.filter(AlertModel.timestamp >= start_datetime)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid start_date format. Use ISO format (YYYY-MM-DDTHH:MM:SS.mmmZ)"
            )
    
    if end_date:
        try:
            end_datetime = datetime.fromisoformat(end_date.replace("Z", "+00:00"))
            query = query.filter(AlertModel.timestamp <= end_datetime)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid end_date format. Use ISO format (YYYY-MM-DDTHH:MM:SS.mmmZ)"
            )
    
    # Sort by most recent first
    query = query.order_by(AlertModel.timestamp.desc())
    
    # Apply pagination
    alerts = query.offset(skip).limit(limit).all()
    
    return alerts

# Get a specific alert by ID
@router.get("/{alert_id}", response_model=AlertDetail)
async def get_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    alert = db.query(AlertModel).filter(AlertModel.id == alert_id).first()
    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    # Add user details to response
    alert_dict = {**alert.__dict__}
    
    if alert.created_by:
        alert_dict["created_by"] = {
            "id": alert.created_by.id,
            "username": alert.created_by.username,
            "full_name": alert.created_by.full_name
        }
    
    if alert.assigned_to:
        alert_dict["assigned_to"] = {
            "id": alert.assigned_to.id,
            "username": alert.assigned_to.username,
            "full_name": alert.assigned_to.full_name
        }
    
    return alert_dict

# Create a new alert
@router.post("/", response_model=Alert, status_code=status.HTTP_201_CREATED)
async def create_alert(
    alert: AlertCreate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    # Convert the Pydantic model to dict and remove None values
    alert_data = alert.dict(exclude_unset=True)
    
    # Handle the images list by converting to JSON
    if "images" in alert_data and alert_data["images"] is not None:
        alert_data["images"] = json.dumps(alert_data["images"])
    
    # Create DB model
    db_alert = AlertModel(
        **alert_data,
        created_by_id=current_user.id
    )
    
    db.add(db_alert)
    db.commit()
    db.refresh(db_alert)
    
    return db_alert

# Update an existing alert
@router.put("/{alert_id}", response_model=Alert)
async def update_alert(
    alert_id: int,
    alert_update: AlertUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    db_alert = db.query(AlertModel).filter(AlertModel.id == alert_id).first()
    if db_alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    # Check if user has permission to update
    if not current_user.is_superuser and db_alert.created_by_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this alert")
    
    # Update fields from request
    update_data = alert_update.dict(exclude_unset=True)
    
    # Handle the images list by converting to JSON
    if "images" in update_data and update_data["images"] is not None:
        update_data["images"] = json.dumps(update_data["images"])
    
    # Handle verification and resolution details
    if "verification_details" in update_data and update_data["verification_details"] is not None:
        update_data["verification_details"] = json.dumps(update_data["verification_details"])
    
    if "resolution_details" in update_data and update_data["resolution_details"] is not None:
        update_data["resolution_details"] = json.dumps(update_data["resolution_details"])
    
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
    current_user: UserModel = Depends(get_current_active_user)
):
    db_alert = db.query(AlertModel).filter(AlertModel.id == alert_id).first()
    if db_alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    # Update status
    db_alert.status = status_update.status
    
    # Update verification or resolution details if needed
    if status_update.status == "verified":
        verification_details = {
            "verifiedBy": current_user.id,
            "verificationDate": datetime.utcnow().isoformat(),
            "notes": status_update.notes
        }
        db_alert.verification_details = json.dumps(verification_details)
    
    elif status_update.status == "resolved":
        resolution_details = {
            "resolvedBy": current_user.id,
            "resolutionDate": datetime.utcnow().isoformat(),
            "notes": status_update.notes
        }
        db_alert.resolution_details = json.dumps(resolution_details)
    
    db.commit()
    db.refresh(db_alert)
    
    return db_alert

# Delete an alert
@router.delete("/{alert_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    # Only superusers can delete alerts
    if not current_user.is_superuser:
        raise HTTPException(status_code=403, detail="Not authorized to delete alerts")
    
    db_alert = db.query(AlertModel).filter(AlertModel.id == alert_id).first()
    if db_alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    db.delete(db_alert)
    db.commit()
    
    return None 