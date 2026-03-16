from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from sqlalchemy import func

from db.database import get_db
from models.ecosystem.protected_area import ProtectedArea as ProtectedAreaModel
from models.alert.alert import Alert as AlertModel
from models.report.report import Report as ReportModel
from models.user.user import User as UserModel
from services.auth import get_current_active_user

router = APIRouter(
    prefix="/api/dashboard",
    tags=["dashboard"],
    responses={404: {"description": "Not found"}},
)

@router.get("/summary")
async def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    """
    Get consolidated dashboard summary including stats, recent activities, 
    recent intels (reports), and network updates.
    """
    try:
        # 1. Stats
        active_alerts_count = db.query(AlertModel).filter(AlertModel.status != "resolved").count()
        protected_areas_count = db.query(ProtectedAreaModel).count()
        reports_count = db.query(ReportModel).count()
        
        # Calculate unique ecosystem types
        all_areas = db.query(ProtectedAreaModel).all()
        ecosystem_types = set()
        for area in all_areas:
            if area.ecosystem_types:
                types = [t.strip() for t in area.ecosystem_types.split(',')]
                ecosystem_types.update(types)
        
        # Calculate trends (mocked for now, but could be calculated by comparing periods)
        # In a real app, we'd compare current month vs last month
        stats = {
            "activeAlerts": active_alerts_count,
            "monitoredAreas": protected_areas_count,
            "reportsSubmitted": reports_count,
            "ecosystemsProtected": len(ecosystem_types),
            "trends": {
                "activeAlerts": 8.5,
                "monitoredAreas": 2.1,
                "reportsSubmitted": 15.3,
                "ecosystemsProtected": 4.2
            }
        }

        # 2. Recent Intel (Reports)
        recent_reports = db.query(ReportModel).order_by(ReportModel.created_at.desc()).limit(5).all()
        intel = [report.to_dict() for report in recent_reports]

        # 3. Recent Alerts
        recent_alerts = db.query(AlertModel).order_by(AlertModel.created_at.desc()).limit(5).all()
        alerts = []
        for alert in recent_alerts:
            alerts.append({
                "id": alert.id,
                "type": alert.type,
                "severity": alert.severity,
                "description": alert.description,
                "location_name": alert.location_name,
                "timestamp": alert.timestamp.isoformat() if alert.timestamp else None,
                "status": alert.status
            })

        # 4. Activities (Network)
        # Combine recent alerts and reports into an activity feed
        activities = []
        
        # Add alerts to activities
        for alert in recent_alerts:
            activities.append({
                "id": f"alert_{alert.id}",
                "type": "alert",
                "object_type": "alert",
                "description": f"New {alert.type} alert detected in {alert.location_name}",
                "timestamp": alert.created_at.isoformat() if alert.created_at else None,
                "severity": alert.severity,
                "user": "System"
            })
            
        # Add reports to activities
        for report in recent_reports:
            user_name = "Unknown User"
            if report.created_by:
                user_name = report.created_by.full_name or report.created_by.username
                
            activities.append({
                "id": f"report_{report.id}",
                "type": "user",
                "object_type": "report",
                "user": user_name,
                "description": f"Submitted a new {report.report_type.replace('_', ' ')}: {report.title}",
                "timestamp": report.created_at.isoformat() if report.created_at else None,
            })
            
        # Sort activities by timestamp desc
        activities.sort(key=lambda x: x["timestamp"] if x["timestamp"] else "", reverse=True)
        activities = activities[:10]  # Limit to 10 activities

        return {
            "stats": stats,
            "intel": intel,
            "alerts": alerts,
            "activities": activities,
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        print(f"Error generating dashboard summary: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate dashboard summary: {str(e)}"
        )
