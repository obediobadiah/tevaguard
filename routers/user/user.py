from fastapi import APIRouter, Depends, HTTPException, status, Security
from sqlalchemy.orm import Session
from typing import List

from db.database import get_db
from schemas.user.user import User, UserStatusUpdate, UserUpdate, BroadcastRequest
from models.user.user import User as UserModel
from services.auth import (
    get_current_active_user,
    send_email_to_user_approved,
    get_password_hash,
    verify_password,
)
from utils.smtp_dispatcher import send_smtp_email, render_local_template, get_smtp_config

router = APIRouter(prefix="/api/users", tags=["users"])


@router.post("/broadcast")
async def send_broadcast(
    request: BroadcastRequest,
    db: Session = Depends(get_db),
    current_user: UserModel = Security(get_current_active_user, scopes=["admin"]),
):
    """Broadcast an email to filtered users (Admin Restricted)"""
    query = db.query(UserModel).filter(UserModel.is_approved == True)
    
    if not request.all_users:
        filters = []
        if request.recipient_ids:
            filters.append(UserModel.id.in_(request.recipient_ids))
        if request.countries:
            filters.append(UserModel.country_id.in_(request.countries))
        if request.organizations:
            filters.append(UserModel.organization.in_(request.organizations))
        
        if filters:
            from sqlalchemy import or_
            query = query.filter(or_(*filters))
        else:
            return {"message": "No filters provided, no one to send to."}
    
    recipients = query.all()
    
    if not recipients:
        return {"message": "No matching recipients found."}

    # Use a generic broadcast template or specific one based on subject_type
    template_name = "broadcast_update.html" if request.subject_type.lower() == "updates" else "broadcast_article.html"
    
    count = 0
    for user in recipients:
        params = {
            "to_name": user.full_name or user.username,
            "subject": request.subject,
            "message": request.message,
            "type": request.subject_type,
            "frontend_url": get_smtp_config()["frontend_url"]
        }
        
        html_content = render_local_template(template_name, params)
        if not html_content:
            # Fallback to simple layout if template fails
            html_content = f"<h1>{request.subject}</h1><p>{request.message}</p>"

        send_smtp_email(user.email, request.subject, html_content)
        count += 1
        
    return {"message": f"Broadcast sent successfully to {count} users."}


@router.patch("/me/country", response_model=User)
async def update_my_country(
    country_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Let a user change their base country (affects which alerts/reports they see by default)."""
    history = []
    if current_user.country_history_ids:
        history = [int(x) for x in current_user.country_history_ids.split(",") if x]

    is_historical = country_id in history

    if current_user.role != "admin" and not is_historical and current_user.country_mod_count >= 3:
        raise HTTPException(
            status_code=403,
            detail=f"Country modification limit reached (3/3). You can only switch back to previously selected countries."
        )

    from models.geography import Country
    country = db.query(Country).filter(Country.id == country_id).first()
    if not country:
        raise HTTPException(status_code=404, detail="Country not found")
    
    # Only increment if it's actually a different country
    if current_user.country_id != country_id:
        if current_user.role != "admin" and not is_historical:
            current_user.country_mod_count += 1
        current_user.country_id = country_id
        if not is_historical:
            history.append(country_id)
            current_user.country_history_ids = ",".join(str(x) for x in history)
        db.commit()
    
    db.refresh(current_user)
    return current_user


@router.get("/me", response_model=User)
async def get_my_profile(current_user: UserModel = Depends(get_current_active_user)):
    """Return the profile of the currently logged-in user, including their country name."""
    if current_user.country:
        if not hasattr(current_user, '_country_name_set'):
            setattr(current_user, 'country_name', current_user.country.name)
        # Add spatial center for frontend map initialization
        current_user.country_lat = current_user.country.latitude
        current_user.country_lng = current_user.country.longitude
    return current_user


@router.put("/me", response_model=User)
async def update_my_profile(
    profile_update: UserStatusUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """
    Allow users to calibrate their own personnel records.
    Explicitly restricted to self-entered registration fields (Identity, Bio, Mission Context).
    Role elevation and Approval status stay gated.
    """
    if profile_update.full_name is not None:
        current_user.full_name = profile_update.full_name
    if profile_update.username is not None:
        current_user.username = profile_update.username
    if profile_update.email is not None:
        current_user.email = profile_update.email
    if profile_update.organization is not None:
        current_user.organization = (
            profile_update.organization.strip().upper()
            if profile_update.organization
            else None
        )
    if profile_update.reason is not None:
        current_user.reason = profile_update.reason
    
    update_data = profile_update.dict(exclude_unset=True)
    if "country_id" in update_data:
        new_country_id = update_data["country_id"]
        # Only process if different
        if current_user.country_id != new_country_id:
            history = []
            if current_user.country_history_ids:
                history = [int(x) for x in current_user.country_history_ids.split(",") if x]
            
            is_historical = new_country_id in history

            if current_user.role != "admin" and not is_historical:
                if current_user.country_mod_count >= 3:
                    raise HTTPException(
                        status_code=403,
                        detail="Country modification limit reached (3/3). You can only switch back to previously selected countries."
                    )
                current_user.country_mod_count += 1
            
            current_user.country_id = new_country_id
            if not is_historical:
                history.append(new_country_id)
                current_user.country_history_ids = ",".join(str(x) for x in history)

    # Password calibration requires verification of current credentials
    # If the user provides a current password OR is trying to change their password, we perform security verification
    if (
        profile_update.password is not None
        or profile_update.current_password is not None
    ):
        if not profile_update.current_password or not verify_password(
            profile_update.current_password, current_user.hashed_password
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Security Verification Failed: Current credential mismatch.",
            )

        # Only proceed with rotation if a new password was provided
        if profile_update.password is not None:
            # Prevent re-using the current password as the new password
            if verify_password(profile_update.password, current_user.hashed_password):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Credential Policy Violation: New password must not match the existing one in the database.",
                )

            current_user.hashed_password = get_password_hash(profile_update.password)
            print(f"DEBUG: USER {current_user.username} PASSWORD ROTATED SUCCESS")

    db.add(current_user)  # Ensure instance is attached
    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/", response_model=List[User])
async def list_all_users(
    db: Session = Depends(get_db),
    current_user: UserModel = Security(get_current_active_user, scopes=["admin"]),
):
    """List all users (Admin Restricted)"""
    from models.alert.alert import Alert as AlertModel
    from models.report.report import Report as ReportModel
    
    users = db.query(UserModel).all()
    
    # Map the counts per user ID
    from sqlalchemy import func
    alert_counts = dict(db.query(AlertModel.owner_id, func.count(AlertModel.id)).group_by(AlertModel.owner_id).all())
    report_counts = dict(db.query(ReportModel.created_by_id, func.count(ReportModel.id)).group_by(ReportModel.created_by_id).all())
    
    for user in users:
        setattr(user, "alert_count", alert_counts.get(user.id, 0))
        setattr(user, "report_count", report_counts.get(user.id, 0))
        
    return users


@router.put("/{user_id}/status", response_model=User)
async def update_user_status(
    user_id: int,
    status_update: UserStatusUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Security(get_current_active_user, scopes=["admin"]),
):
    """Approve a user or dynamically change their role (Admin Restricted)"""
    target = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")

    was_pending = not target.is_approved

    if status_update.is_approved is not None:
        target.is_approved = status_update.is_approved
    if status_update.role is not None:
        target.role = status_update.role
    if status_update.is_active is not None:
        target.is_active = status_update.is_active
    if status_update.full_name is not None:
        target.full_name = status_update.full_name
    if status_update.organization is not None:
        target.organization = (
            status_update.organization.strip().upper()
            if status_update.organization
            else None
        )
    if status_update.reason is not None:
        target.reason = status_update.reason
    if status_update.username is not None:
        target.username = status_update.username
    if status_update.email is not None:
        target.email = status_update.email
    if status_update.password is not None:
        target.hashed_password = get_password_hash(status_update.password)

    if status_update.sector is not None:
        target.sector = status_update.sector
    if status_update.job_title is not None:
        target.job_title = status_update.job_title
    if status_update.state_province is not None:
        target.state_province = status_update.state_province
    if status_update.preferred_language is not None:
        target.preferred_language = status_update.preferred_language
    if status_update.usage_type is not None:
        target.usage_type = status_update.usage_type
    if status_update.receive_updates is not None:
        target.receive_updates = status_update.receive_updates
    if status_update.test_features is not None:
        target.test_features = status_update.test_features

    update_data = status_update.dict(exclude_unset=True)
    if "country_id" in update_data:
        target.country_id = update_data["country_id"]

    db.commit()
    db.refresh(target)

    # Disptach Approval email if this change flipped their status from False to True
    if was_pending and target.is_approved:
        send_email_to_user_approved(target)

    return target


@router.get("/{user_id}", response_model=User)
async def get_user_detail(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Security(get_current_active_user, scopes=["admin"]),
):
    """Retrieve detailed personnel dossier for a specific user (Admin Restricted)"""
    target = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Resolve country name if exists
    if target.country:
        setattr(target, 'country_name', target.country.name)
        
    return target


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Security(get_current_active_user, scopes=["admin"]),
):
    """Remove a user from the platform (Admin Restricted)"""
    target = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")

    db.delete(target)
    db.commit()
    return
