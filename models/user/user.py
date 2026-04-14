from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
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
    organization = Column(String, nullable=True)
    reason = Column(Text, nullable=True)
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    receive_updates = Column(Boolean, default=False)
    sector = Column(String, nullable=True)
    job_title = Column(String, nullable=True)
    city = Column(String, nullable=True)
    state_province = Column(String, nullable=True)
    topics_interested = Column(Text, nullable=True)
    preferred_language = Column(String, default="English")
    usage_type = Column(Text, nullable=True)
    test_features = Column(Boolean, default=False)
    country_id = Column(Integer, ForeignKey("countries.id"), nullable=True)
    role = Column(String, default="observer") # admin, investigator, observer
    is_approved = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    country_mod_count = Column(Integer, default=0)
    country_history_ids = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    reports = relationship("Report", back_populates="created_by")
    country = relationship("Country", foreign_keys=[country_id])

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