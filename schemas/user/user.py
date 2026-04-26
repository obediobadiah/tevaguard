from pydantic import BaseModel, EmailStr, Field, validator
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
    country_mod_count: Optional[int] = 0
    country_history_ids: Optional[str] = None
    country_name: Optional[str] = None  # Resolved from relationship
    country_lat: Optional[float] = None # For frontend initialization
    country_lng: Optional[float] = None # For frontend initialization

    @validator("topics_interested", pre=True)
    def split_topics(cls, v):
        if isinstance(v, str):
            return v.split(",") if v else []
        return v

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
    sector: Optional[str] = None
    job_title: Optional[str] = None
    state_province: Optional[str] = None
    preferred_language: Optional[str] = None
    usage_type: Optional[str] = None
    receive_updates: Optional[bool] = None
    test_features: Optional[bool] = None

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    scopes: List[str] = []

class BroadcastRequest(BaseModel):
    subject_type: str  # e.g., 'Updates', 'Articles', 'News'
    subject: str
    message: str
    recipient_ids: Optional[List[int]] = None # If empty, use other filters
    countries: Optional[List[int]] = None # Country IDs
    organizations: Optional[List[str]] = None # Org names
    all_users: bool = False