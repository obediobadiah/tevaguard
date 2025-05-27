from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import json
from sqlalchemy import func, and_

from db.database import get_db
from models.ecosystem.protected_area import ProtectedArea as ProtectedAreaModel
from models.alert.alert import Alert as AlertModel
from models.user.user import User as UserModel
from services.auth import get_current_active_user
from pydantic import BaseModel

router = APIRouter(
    prefix="/api/reports",
    tags=["reports"],
    responses={404: {"description": "Not found"}},
)

# Pydantic models for report requests
class ReportRequest(BaseModel):
    report_type: str
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    area_id: Optional[int] = None
    alert_types: Optional[List[str]] = None
    format: str = "pdf"  # pdf, csv, json
    include_charts: bool = True

# Define report templates
@router.get("/")
async def get_report_templates():
    """Get available report templates."""
    return [
        {
            "id": "monthly_summary",
            "name": "Monthly Summary Report",
            "description": "Overview of all environmental alerts for the month",
            "parameters": {
                "month": "current",
                "year": "current",
                "alert_types": ["all"],
                "format": ["pdf", "csv"]
            }
        },
        {
            "id": "area_analysis",
            "name": "Protected Area Analysis",
            "description": "Detailed analysis of a specific protected area",
            "parameters": {
                "area_id": "required",
                "time_period": ["last_week", "last_month", "last_year", "custom"],
                "format": ["pdf", "json"]
            }
        },
        {
            "id": "alert_trends",
            "name": "Environmental Alert Trends",
            "description": "Trend analysis of environmental alerts over time",
            "parameters": {
                "alert_type": ["fire", "deforestation", "pollution", "poaching", "all"],
                "time_period": ["last_month", "last_year", "custom"],
                "format": ["pdf", "csv", "json"]
            }
        },
        {
            "id": "ecosystem_health",
            "name": "Ecosystem Health Assessment",
            "description": "Comprehensive assessment of ecosystem health based on alerts and other data",
            "parameters": {
                "ecosystem_type": ["forest", "wetland", "grassland", "marine", "all"],
                "time_period": ["current", "last_year"],
                "format": ["pdf"]
            }
        }
    ]

@router.post("/")
async def generate_report(
    report_request: ReportRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    """Generate a new report based on the specified template and parameters."""
    # Validate report type
    valid_report_types = ["monthly_summary", "area_analysis", "alert_trends", "ecosystem_health"]
    if report_request.report_type not in valid_report_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid report type. Must be one of: {', '.join(valid_report_types)}"
        )
    
    # Parse dates
    now = datetime.utcnow()
    start_date = now - timedelta(days=30)  # Default to last 30 days
    end_date = now
    
    if report_request.start_date:
        try:
            start_date = datetime.fromisoformat(report_request.start_date.replace("Z", "+00:00"))
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid start_date format. Use ISO format (YYYY-MM-DDTHH:MM:SS.mmmZ)"
            )
    
    if report_request.end_date:
        try:
            end_date = datetime.fromisoformat(report_request.end_date.replace("Z", "+00:00"))
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid end_date format. Use ISO format (YYYY-MM-DDTHH:MM:SS.mmmZ)"
            )
    
    # In a real implementation, we would queue the report generation as a background task
    # For now, we'll simulate by returning a mock response
    
    # background_tasks.add_task(generate_report_task, report_request, current_user.id)
    
    return {
        "status": "processing",
        "report_id": f"report_{now.strftime('%Y%m%d%H%M%S')}_{current_user.id}",
        "report_type": report_request.report_type,
        "requested_at": now.isoformat(),
        "estimated_completion": (now + timedelta(minutes=2)).isoformat(),
        "download_url": f"/api/reports/download/{now.strftime('%Y%m%d%H%M%S')}_{current_user.id}"
    }

@router.get("/statistics")
async def get_statistics(
    time_period: str = "last_month",
    area_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Get environmental statistics for reporting."""
    now = datetime.utcnow()
    
    # Calculate time period
    if time_period == "last_week":
        start_date = now - timedelta(days=7)
    elif time_period == "last_month":
        start_date = now - timedelta(days=30)
    elif time_period == "last_year":
        start_date = now - timedelta(days=365)
    else:
        start_date = now - timedelta(days=30)  # Default to last month
    
    # Build base query
    alert_query = db.query(AlertModel).filter(AlertModel.timestamp >= start_date)
    
    # Filter by area if specified
    if area_id:
        # In a real implementation, we would filter by alerts within the area's boundaries
        # For now, we'll just simulate this
        protected_area = db.query(ProtectedAreaModel).filter(ProtectedAreaModel.id == area_id).first()
        if not protected_area:
            raise HTTPException(status_code=404, detail="Protected area not found")
        
        # For demonstration, filter alerts with location_name containing the area name
        alert_query = alert_query.filter(AlertModel.location_name.ilike(f"%{protected_area.name}%"))
    
    # Count alerts by type
    alerts_by_type = {}
    for alert_type in ["fire", "deforestation", "pollution", "poaching"]:
        count = alert_query.filter(AlertModel.type == alert_type).count()
        alerts_by_type[alert_type] = count
    
    # Count alerts by severity
    alerts_by_severity = {}
    for severity in ["low", "medium", "high"]:
        count = alert_query.filter(AlertModel.severity == severity).count()
        alerts_by_severity[severity] = count
    
    # Count alerts by status
    alerts_by_status = {}
    for status in ["active", "investigating", "verified", "resolved"]:
        count = alert_query.filter(AlertModel.status == status).count()
        alerts_by_status[status] = count
    
    # Calculate trend (percentage change from previous period)
    previous_start = start_date - (now - start_date)
    previous_alerts = db.query(AlertModel).filter(
        AlertModel.timestamp >= previous_start,
        AlertModel.timestamp < start_date
    ).count()
    
    current_alerts = alert_query.count()
    
    if previous_alerts > 0:
        trend_percentage = ((current_alerts - previous_alerts) / previous_alerts) * 100
    else:
        trend_percentage = 100 if current_alerts > 0 else 0
    
    return {
        "time_period": time_period,
        "total_alerts": current_alerts,
        "alerts_by_type": alerts_by_type,
        "alerts_by_severity": alerts_by_severity,
        "alerts_by_status": alerts_by_status,
        "trend": {
            "previous_period_alerts": previous_alerts,
            "percentage_change": round(trend_percentage, 2),
            "direction": "increase" if trend_percentage > 0 else "decrease" if trend_percentage < 0 else "stable"
        },
        "generated_at": now.isoformat(),
        "area_id": area_id
    } 