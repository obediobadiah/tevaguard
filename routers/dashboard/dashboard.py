from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, or_, and_
from typing import List, Dict, Any, Optional
import json
from datetime import datetime, timedelta

from db.database import get_db
from models.ecosystem.protected_area import ProtectedArea as ProtectedAreaModel
from models.alert.alert import Alert as AlertModel
from models.report.report import Report as ReportModel
from models.user.user import User as UserModel
from models.education.story import EducationStory as EducationModel
from services.auth import get_current_active_user

def get_translated_text(text_field, alert_type="", title=""):
    """Helper function to create properly translated activity descriptions"""
    try:
        # Check if the field is already JSON
        if isinstance(text_field, str) and text_field.startswith('{'):
            parsed = json.loads(text_field)
            if isinstance(parsed, dict):
                en_text = parsed.get('en', '')
                fr_text = parsed.get('fr', en_text)
            else:
                en_text = fr_text = str(text_field)
        else:
            en_text = fr_text = str(text_field)
        
        # Translate alert types
        alert_type_translations = {
            'fire': {'en': 'fire', 'fr': 'feu'},
            'deforestation': {'en': 'deforestation', 'fr': 'déforestation'},
            'pollution': {'en': 'pollution', 'fr': 'pollution'},
            'mining': {'en': 'mining', 'fr': 'exploitation minière'},
            'fishing': {'en': 'fishing', 'fr': 'pêche'},
            'inland_fishing_risk': {'en': 'inland fishing risk', 'fr': 'risque de pêche intérieure'},
            'coastal_fishing': {'en': 'coastal fishing', 'fr': 'pêche côtière'},
            'poaching': {'en': 'poaching', 'fr': 'braconnage'},
        }
        
        # Translate report types
        title_translations = {
            'area_analysis': {'en': 'area analysis', 'fr': 'analyse des zones'},
            'risk_analysis': {'en': 'risk analysis', 'fr': 'analyse des risques'},
            'incident_report': {'en': 'incident report', 'fr': 'rapport d\'incident'},
            'wildlife_sighting': {'en': 'wildlife sighting', 'fr': 'observation de faune'},
        }
        
        # Get translated alert type
        translated_alert_type = alert_type_translations.get(alert_type, {}).get('fr', alert_type) if alert_type else ""
        translated_title = title_translations.get(title, {}).get('fr', title) if title else ""
        
        # Build the complete message
        if alert_type:
            en_alert = alert_type_translations.get(alert_type, {}).get('en', alert_type)
            en_msg = f"New {en_alert} alert detected in {en_text}"
            fr_msg = f"Nouvelle alerte de {translated_alert_type} détectée dans {fr_text}"
        elif title:
            en_title = title_translations.get(title, {}).get('en', title)
            en_msg = f"Submitted a new {en_title}: {en_text}"
            fr_msg = f"Soumis un nouveau {translated_title}: {fr_text}"
        else:
            en_title = title_translations.get(title, {}).get('en', title) if title else title
            en_msg = f"New {en_title} report generated: {en_text}"
            fr_msg = f"Nouveau {translated_title} rapport généré: {fr_text}"
            
        return json.dumps({"en": en_msg, "fr": fr_msg})
    except Exception:
        # Fallback to simple string
        return json.dumps({
            "en": f"New {alert_type or title} alert detected in {text_field}",
            "fr": f"Nouvelle alerte de {alert_type or title} détectée dans {text_field}"
        })

router = APIRouter(
    prefix="/api/dashboard",
    tags=["dashboard"],
    responses={404: {"description": "Not found"}},
)


@router.get("/summary")
async def get_dashboard_summary(
    country_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """
    Get consolidated dashboard summary including stats, recent activities,
    recent intels (reports), and network updates — all scoped to what the
    requesting user is authorised to see.
    """
    try:
        # ─── Build reusable RBAC-scoped base queries ──────────────────────────
        is_admin = current_user.role == "admin"

        # Org subquery: IDs of users in the same organisation as current_user
        if current_user.organization:
            org_member_ids = db.query(UserModel.id).filter(
                UserModel.organization.isnot(None),
                UserModel.organization != "",
                func.lower(UserModel.organization)
                == func.lower(current_user.organization),
            )
        else:
            org_member_ids = db.query(UserModel.id).filter(False)  # empty set

        def alert_visibility_clause():
            return or_(
                AlertModel.visibility == "public",
                and_(
                    AlertModel.visibility == "organization",
                    AlertModel.owner_id.in_(org_member_ids),
                ),
                AlertModel.owner_id == current_user.id,
            )

        def report_visibility_clause():
            return or_(
                ReportModel.visibility == "public",
                and_(
                    ReportModel.visibility == "organization",
                    ReportModel.created_by_id.in_(org_member_ids),
                ),
                ReportModel.created_by_id == current_user.id,
            )

        # ─── 1. Scoped Stats ──────────────────────────────────────────────────
        alert_base = db.query(AlertModel)
        report_base = db.query(ReportModel)

        # Apply Country Scoping
        if not is_admin:
            effective_country = current_user.country_id
            if effective_country is not None:
                alert_base = alert_base.filter(AlertModel.country_id == effective_country)
                report_base = report_base.filter(ReportModel.country_id == effective_country)
            else:
                # Mandated Scoping: No country = No metrics access
                alert_base = alert_base.filter(AlertModel.country_id == -1)
                report_base = report_base.filter(ReportModel.country_id == -1)
        # Admins see everything unless they explicitly filter

        if not is_admin:
            alert_base = alert_base.filter(alert_visibility_clause())
            report_base = report_base.filter(report_visibility_clause())

        active_alerts_count = alert_base.filter(AlertModel.status != "resolved").count()
        reports_count = report_base.count()
        education_count = db.query(EducationModel).filter(EducationModel.is_published == True).count()
        total_activities = active_alerts_count + reports_count

        # Stats bundle customized by role
        if is_admin:
            investigators_count = db.query(UserModel).filter(UserModel.role == "investigator").count()
            organizations_count = db.query(func.count(func.distinct(UserModel.organization))).filter(
                UserModel.organization.isnot(None),
                UserModel.organization != ""
            ).scalar() or 0
            
            stats = {
                "activeAlerts": active_alerts_count,
                "investigators": investigators_count,
                "reportsSubmitted": reports_count,
                "organizations": organizations_count,
                "modules": education_count,
                "totalActivities": total_activities,
                "trends": {
                    "activeAlerts": 8.5,
                    "investigators": 4.2,
                    "reportsSubmitted": 15.3,
                    "organizations": 2.1,
                    "modules": 1.5,
                    "totalActivities": 10.0
                },
            }
        else:
            # Normal users see nature-focused stats only
            stats = {
                "activeAlerts": active_alerts_count,
                "investigators": 0,
                "reportsSubmitted": reports_count,
                "organizations": 0,
                "modules": education_count,
                "totalActivities": total_activities,
                "trends": {
                    "activeAlerts": 8.5,
                    "investigators": 0.0,
                    "reportsSubmitted": 15.3,
                    "organizations": 0.0,
                    "modules": 1.5,
                    "totalActivities": 10.0
                },
            }

        # ─── 2. Scoped Recent Intel (Reports) ────────────────────────────────
        recent_reports_q = db.query(ReportModel).order_by(ReportModel.created_at.desc())
        
        if not is_admin:
            # Strictly theater-scoped
            theater_id = current_user.country_id if current_user.country_id is not None else -1
            recent_reports_q = recent_reports_q.filter(ReportModel.country_id == theater_id)
            recent_reports_q = recent_reports_q.filter(report_visibility_clause())
        elif country_id:
            # Admins can filter by theater if they choose
            recent_reports_q = recent_reports_q.filter(ReportModel.country_id == country_id)

        recent_reports = recent_reports_q.limit(5).all()
        intel = [report.to_dict() for report in recent_reports]

        # ─── 3. Scoped Recent Alerts ─────────────────────────────────────────
        recent_alerts_q = db.query(AlertModel).order_by(AlertModel.created_at.desc())

        if not is_admin:
            # Strictly theater-scoped
            theater_id = current_user.country_id if current_user.country_id is not None else -1
            recent_alerts_q = recent_alerts_q.filter(AlertModel.country_id == theater_id)
            recent_alerts_q = recent_alerts_q.filter(alert_visibility_clause())
        elif country_id:
            # Admins can filter by theater if they choose
            recent_alerts_q = recent_alerts_q.filter(AlertModel.country_id == country_id)

        recent_alerts = recent_alerts_q.limit(5).all()

        alerts = []
        for alert in recent_alerts:
            alerts.append(
                {
                    "id": alert.id,
                    "type": alert.type,
                    "severity": alert.severity,
                    "description": alert.description,
                    "location_name": alert.location_name,
                    "timestamp": alert.timestamp.isoformat()
                    if alert.timestamp
                    else None,
                    "status": alert.status,
                }
            )

        # ─── 4. Scoped Activity Feed ─────────────────────────────────────────
        activities = []

        for alert in recent_alerts:
            user_name = "System"
            if getattr(alert, "owner", None):
                creator_org = (alert.owner.organization or "").lower()
                my_org = (current_user.organization or "").lower()
                if (
                    is_admin
                    or creator_org == my_org
                    or alert.owner_id == current_user.id
                ):
                    user_name = alert.owner.full_name or alert.owner.username
                else:
                    user_name = "External Agent"

            activities.append(
                {
                    "id": f"alert_{alert.id}",
                    "type": "alert",
                    "object_type": "alert",
                    "description": get_translated_text(alert.location_name, alert_type=alert.type),
                    "timestamp": alert.created_at.isoformat()
                    if alert.created_at
                    else None,
                    "severity": alert.severity,
                    "user": user_name,
                }
            )

        for report in recent_reports:
            user_name = "System"
            if getattr(report, "created_by", None):
                creator_org = (report.created_by.organization or "").lower()
                my_org = (current_user.organization or "").lower()
                if (
                    is_admin
                    or creator_org == my_org
                    or report.created_by_id == current_user.id
                ):
                    user_name = (
                        report.created_by.full_name or report.created_by.username
                    )
                else:
                    user_name = "External Agent"

            activities.append(
                {
                    "id": f"report_{report.id}",
                    "type": "user",
                    "object_type": "report",
                    "user": user_name,
                    "description": get_translated_text(report.title, title=report.report_type.replace('_', ' ')),
                    "timestamp": report.created_at.isoformat()
                    if report.created_at
                    else None,
                }
            )

        activities.sort(
            key=lambda x: x["timestamp"] if x["timestamp"] else "", reverse=True
        )
        activities = activities[:10]

        return {
            "stats": stats,
            "intel": intel,
            "alerts": alerts,
            "activities": activities,
            "timestamp": datetime.utcnow().isoformat(),
        }
    except Exception as e:
        print(f"Error generating dashboard summary: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/activities")
async def get_all_activities(
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """
    Get all activities (reports and alerts) interleaved, properly scoped by RBAC.
    Used for the All Activity Page and topbar notifications.
    """
    try:
        is_admin = current_user.role == "admin"

        if current_user.organization:
            org_member_ids = db.query(UserModel.id).filter(
                UserModel.organization.isnot(None),
                UserModel.organization != "",
                func.lower(UserModel.organization)
                == func.lower(current_user.organization),
            )
        else:
            org_member_ids = db.query(UserModel.id).filter(False)

        def alert_visibility_clause():
            return or_(
                AlertModel.visibility == "public",
                and_(
                    AlertModel.visibility == "organization",
                    AlertModel.owner_id.in_(org_member_ids),
                ),
                AlertModel.owner_id == current_user.id,
            )

        def report_visibility_clause():
            return or_(
                ReportModel.visibility == "public",
                and_(
                    ReportModel.visibility == "organization",
                    ReportModel.created_by_id.in_(org_member_ids),
                ),
                ReportModel.created_by_id == current_user.id,
            )

        # Alerts
        recent_alerts_q = db.query(AlertModel).order_by(AlertModel.created_at.desc())
        if current_user.country_id:
            recent_alerts_q = recent_alerts_q.filter(AlertModel.country_id == current_user.country_id)
        if not is_admin:
            recent_alerts_q = recent_alerts_q.filter(alert_visibility_clause())
        all_alerts = recent_alerts_q.limit(200).all()

        # Reports
        recent_reports_q = db.query(ReportModel).order_by(ReportModel.created_at.desc())
        if current_user.country_id:
            recent_reports_q = recent_reports_q.filter(ReportModel.country_id == current_user.country_id)
        if not is_admin:
            recent_reports_q = recent_reports_q.filter(report_visibility_clause())
        all_reports = recent_reports_q.limit(200).all()

        activities = []

        for alert in all_alerts:
            user_name = "System"
            if getattr(alert, "owner", None):
                creator_org = (alert.owner.organization or "").lower()
                my_org = (current_user.organization or "").lower()
                if (
                    is_admin
                    or creator_org == my_org
                    or alert.owner_id == current_user.id
                ):
                    user_name = alert.owner.full_name or alert.owner.username
                else:
                    user_name = "External Agent"

            activities.append(
                {
                    "id": f"alert_{alert.id}",
                    "type": "alert",
                    "object_type": "alert",
                    "description": get_translated_text(alert.location_name, alert_type=alert.type),
                    "timestamp": alert.created_at.isoformat()
                    if alert.created_at
                    else None,
                    "severity": alert.severity,
                    "user": user_name,
                }
            )

        for report in all_reports:
            user_name = "System"
            if getattr(report, "created_by", None):
                creator_org = (report.created_by.organization or "").lower()
                my_org = (current_user.organization or "").lower()
                if (
                    is_admin
                    or creator_org == my_org
                    or report.created_by_id == current_user.id
                ):
                    user_name = (
                        report.created_by.full_name or report.created_by.username
                    )
                else:
                    user_name = "External Agent"

            activities.append(
                {
                    "id": f"report_{report.id}",
                    "type": "report",
                    "object_type": "report",
                    "description": get_translated_text(report.title, title=report.report_type),
                    "timestamp": report.created_at.isoformat()
                    if report.created_at
                    else None,
                    "severity": "info",
                    "user": user_name,
                }
            )

        # Sort combined timeline by timestamp descending
        activities.sort(key=lambda x: x["timestamp"] or "", reverse=True)
        
        total_count = len(activities) 
        
        return {"items": activities, "total_count": total_count}

    except Exception as e:
        print(f"Error fetching activities: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
