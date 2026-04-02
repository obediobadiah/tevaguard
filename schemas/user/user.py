from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: Optional[str] = None
    organization: Optional[str] = None
    reason: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    receive_updates: Optional[bool] = False
    sector: Optional[str] = None
    job_title: Optional[str] = None
    city: Optional[str] = None
    state_province: Optional[str] = None
    topics_interested: Optional[List[str]] = None
    preferred_language: Optional[str] = "English"
    usage_type: Optional[str] = None
    test_features: Optional[bool] = False
    country_id: Optional[int] = None

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    full_name: Optional[str] = None
    organization: Optional[str] = None
    is_active: Optional[bool] = None
    password: Optional[str] = Field(None, min_length=8)
    country_id: Optional[int] = None

class User(UserBase):
    id: int
    role: str
    is_approved: bool
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    alert_count: Optional[int] = 0
    report_count: Optional[int] = 0
    country_name: Optional[str] = None  # Resolved from relationship

    class Config:
        orm_mode = True

class UserStatusUpdate(BaseModel):
    is_approved: Optional[bool] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    full_name: Optional[str] = None
    organization: Optional[str] = None
    reason: Optional[str] = None
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = Field(None, min_length=8)
    current_password: Optional[str] = None
    country_id: Optional[int] = None

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    scopes: List[str] = []