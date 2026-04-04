from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Text, JSON, and_, Table, ForeignKeyConstraint
from sqlalchemy.orm import relationship
from datetime import datetime
import json

from sqlalchemy.dialects.postgresql import JSONB
from db.database import Base

# Association table for reports and alerts
report_alerts = Table(
    "report_alerts",
    Base.metadata,
    Column("report_id", Integer, ForeignKey("reports.id"), primary_key=True),
    Column("alert_id", Integer, primary_key=True),
    Column("alert_type", String, primary_key=True),
    Column("alert_timestamp", DateTime(timezone=True), primary_key=True),
    ForeignKeyConstraint(
        ["alert_id", "alert_type", "alert_timestamp"],
        ["alerts.id", "alerts.type", "alerts.timestamp"],
        ondelete="CASCADE"
    )
)

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    report_type = Column(String, index=True)  # monthly_summary, area_analysis, alert_trends, ecosystem_health
    title = Column(JSONB) # {"en": "...", "fr": "..."}
    description = Column(JSONB, nullable=True) # {"en": "...", "fr": "..."}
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
    alerts = relationship(
        "Alert",
        secondary=report_alerts,
        backref="reports",
        lazy="joined"
    )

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
            } if getattr(self, "created_by", None) else None,
            "alerts": [a.to_dict() for a in self.alerts] if self.alerts else []
        }

from sqlalchemy import event
from services.translation import translation_service

def auto_translate_report_jsonb(mapper, connection, target):
    """Automatically converts string inputs on JSONB fields to multilang dicts"""
    for field in ["title", "description"]:
        val = getattr(target, field, None)
        if val is not None and val != "" and val != "{}":
            # Only translate if it's not already a non-empty multilang-like dict string
            setattr(target, field, translation_service.create_multilang_field(val))
        elif val == "":
            setattr(target, field, None)

event.listen(Report, "before_insert", auto_translate_report_jsonb)
event.listen(Report, "before_update", auto_translate_report_jsonb)