from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Text, JSON, and_
from sqlalchemy.orm import relationship
from datetime import datetime
import json

from db.database import Base

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    report_type = Column(String, index=True)  # monthly_summary, area_analysis, alert_trends, ecosystem_health
    title = Column(String)
    description = Column(Text, nullable=True)
    parameters = Column(JSON, nullable=True)  # Store report parameters as JSON
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    created_by_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String, index=True)  # processing, completed, failed
    visibility = Column(String, default="public") # public, organization, private
    file_format = Column(String)  # pdf, csv, json
    file_path = Column(String, nullable=True)  # Path to the generated report file
    
    # Country scoping
    country_id = Column(Integer, ForeignKey("countries.id"), nullable=True, index=True)

    # Relationships
    created_by = relationship("User", back_populates="reports")
    country = relationship("Country")

    def to_dict(self):
        params = self.parameters
        if params and isinstance(params, str):
            try:
                params = json.loads(params)
            except:
                params = {}
        elif not params:
            params = {}
            
        return {
            "id": self.id,
            "report_type": self.report_type,
            "title": self.title,
            "description": self.description,
            "parameters": params,
            "start_date": self.start_date.isoformat() if self.start_date else None,
            "end_date": self.end_date.isoformat() if self.end_date else None,
            "created_by_id": self.created_by_id,
            "created_at": self.created_at.isoformat(),
            "status": self.status,
            "visibility": self.visibility,
            "file_format": self.file_format,
            "file_path": self.file_path,
            "country_id": self.country_id,
            "country_name": self.country.name if self.country else None,
            "created_by": {
                "id": self.created_by.id,
                "username": self.created_by.username,
                "full_name": self.created_by.full_name
            } if getattr(self, "created_by", None) else None
        }