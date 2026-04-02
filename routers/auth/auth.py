from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta

from db.database import get_db
from schemas.user.user import User, UserCreate, Token
from models.user.user import User as UserModel
from services.auth import (
    authenticate_user, 
    create_access_token, 
    get_password_hash, 
    get_user_by_email, 
    get_user_by_username,
    ACCESS_TOKEN_EXPIRE_MINUTES,
    send_email_to_admin_new_registration
)

router = APIRouter(
    prefix="/api/auth",
    tags=["auth"],
    responses={401: {"description": "Unauthorized"}},
)

@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = authenticate_user(db, form_data.username, form_data.password)
    # Generic security error
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect credentials")
    
    # Crucial security blocks
    if not user.is_approved:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Your account is pending Administrator approval. You will receive an email once approved."
        )
    
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Your account has been deactivated.")
    
    # Establish Role Cascading
    scopes = [user.role]
    if user.role == "admin":
        scopes.extend(["investigator", "observer"])
    elif user.role == "investigator":
        scopes.append("observer")
    
    access_token = create_access_token(
        data={"sub": user.username, "scopes": scopes},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/register", response_model=User, status_code=status.HTTP_201_CREATED)
async def register(user: UserCreate, db: Session = Depends(get_db)):
    if get_user_by_username(db, username=user.username):
        raise HTTPException(status_code=400, detail="Username already registered")
    if get_user_by_email(db, email=user.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_user = UserModel(
        username=user.username,
        email=user.email,
        hashed_password=get_password_hash(user.password),
        full_name=user.full_name,
        organization=user.organization.strip().upper() if user.organization else None,
        reason=user.reason,
        first_name=user.first_name,
        last_name=user.last_name,
        receive_updates=user.receive_updates,
        sector=user.sector,
        job_title=user.job_title,
        city=user.city,
        state_province=user.state_province,
        topics_interested=",".join(user.topics_interested) if user.topics_interested else None,
        preferred_language=user.preferred_language,
        usage_type=user.usage_type,
        test_features=user.test_features,
        country_id=user.country_id,
        role="observer", # Safest default assignment
        is_approved=False,
        is_active=True
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    # Trigger Admin Notification
    send_email_to_admin_new_registration(db_user)
    
    return db_user