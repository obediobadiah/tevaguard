from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from db.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    alerts = relationship("Alert", back_populates="created_by", foreign_keys="Alert.created_by_id")
    assigned_alerts = relationship("Alert", back_populates="assigned_to", foreign_keys="Alert.assigned_to_id")
    reports = relationship("Report", back_populates="created_by")

class UserPreference(Base):
    __tablename__ = "user_preferences"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    notification_email = Column(Boolean, default=True)
    notification_sms = Column(Boolean, default=False)
    phone_number = Column(String, nullable=True)
    alert_types = Column(String, default="fire,deforestation,pollution,poaching")  # Comma-separated values
    regions_of_interest = Column(String, nullable=True)  # JSON string of coordinates or region IDs
    
    # Relationship
    user = relationship("User") 