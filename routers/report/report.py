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
from models.report.report import Report as ReportModel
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
    alert_ids: Optional[List[int]] = None
    format: str = "pdf"  # pdf, csv, json
    visibility: str = "public"  # public, organization, private
    include_charts: bool = True


class ReportUpdate(BaseModel):
    title: Optional[str] = None
    visibility: Optional[str] = None  # public, organization, private
    status: Optional[str] = None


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
                "format": ["pdf", "csv"],
            },
        },
        {
            "id": "area_analysis",
            "name": "Protected Area Analysis",
            "description": "Detailed analysis of a specific protected area",
            "parameters": {
                "area_id": "required",
                "time_period": ["last_week", "last_month", "last_year", "custom"],
                "format": ["pdf", "json"],
            },
        },
        {
            "id": "alert_trends",
            "name": "Environmental Alert Trends",
            "description": "Trend analysis of environmental alerts over time",
            "parameters": {
                "alert_type": ["fire", "deforestation", "pollution", "poaching", "all"],
                "time_period": ["last_month", "last_year", "custom"],
                "format": ["pdf", "csv", "json"],
            },
        },
        {
            "id": "ecosystem_health",
            "name": "Ecosystem Health Assessment",
            "description": "Comprehensive assessment of ecosystem health based on alerts and other data",
            "parameters": {
                "ecosystem_type": ["forest", "wetland", "grassland", "marine", "all"],
                "time_period": ["current", "last_year"],
                "format": ["pdf"],
            },
        },
    ]


@router.post("/")
async def generate_report(
    report_request: ReportRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Generate a new report based on the specified template and parameters."""
    # Observers cannot generate reports
    if current_user.role == "observer":
        raise HTTPException(status_code=403, detail="Observers cannot generate reports")

    # Validate report type
    valid_report_types = [
        "monthly_summary",
        "area_analysis",
        "alert_trends",
        "ecosystem_health",
    ]
    if report_request.report_type not in valid_report_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid report type. Must be one of: {', '.join(valid_report_types)}",
        )

    # Parse dates
    now = datetime.utcnow()
    start_date = now - timedelta(days=30)  # Default to last 30 days
    end_date = now

    if report_request.start_date:
        try:
            start_date = datetime.fromisoformat(
                report_request.start_date.replace("Z", "+00:00")
            )
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid start_date format. Use ISO format (YYYY-MM-DDTHH:MM:SS.mmmZ)",
            )

    if report_request.end_date:
        try:
            end_date = datetime.fromisoformat(
                report_request.end_date.replace("Z", "+00:00")
            )
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid end_date format. Use ISO format (YYYY-MM-DDTHH:MM:SS.mmmZ)",
            )

    # Create a new report record in the database
    # Get title based on report type
    title_map = {
        "monthly_summary": "Monthly Summary Report",
        "area_analysis": "Protected Area Analysis",
        "alert_trends": "Environmental Alert Trends",
        "ecosystem_health": "Ecosystem Health Assessment",
    }

    # Create parameters JSON
    parameters = {
        "start_date": start_date.isoformat(),
        "end_date": end_date.isoformat(),
        "area_id": report_request.area_id,
        "alert_types": report_request.alert_types,
        "alert_ids": report_request.alert_ids,
        "include_charts": report_request.include_charts,
    }

    # Create report record
    new_report = ReportModel(
        report_type=report_request.report_type,
        title=title_map.get(report_request.report_type, "Custom Report"),
        parameters=json.dumps(parameters),
        start_date=start_date,
        end_date=end_date,
        created_by_id=current_user.id,
        status="processing",
        file_format=report_request.format,
        visibility=report_request.visibility,
    )

    db.add(new_report)
    db.commit()
    db.refresh(new_report)

    return {
        "status": "processing",
        "report_id": new_report.id,
        "report_type": new_report.report_type,
        "requested_at": new_report.created_at.isoformat(),
        "estimated_completion": (now + timedelta(minutes=2)).isoformat(),
        "download_url": f"/api/reports/download/{new_report.id}",
    }


@router.get("/list")
async def list_reports(
    country_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Get a list of reports based on RBAC visibility and country scope."""
    query = db.query(ReportModel)

    # ── COUNTRY SCOPING ─────────────────────────────────────────────────
    # All users are now scoped to their theater by default.
    effective_country = country_id
    
    if current_user.role != "admin":
        effective_country = current_user.country_id
    
    if effective_country is not None and effective_country != 0:
        query = query.filter(ReportModel.country_id == effective_country)
    elif current_user.role != "admin" and effective_country is None:
        # Mandatory Scoping: No country = No data access
        query = query.filter(ReportModel.country_id == -1)
    # ────────────────────────────────────────────────────────────────────

    # 1. RBAC Visibility Layer
    if current_user.role == "observer":
        query = query.filter(ReportModel.visibility == "public")
    elif current_user.role != "admin":
        from sqlalchemy import or_

        org_clause = (
            and_(
                ReportModel.visibility == "organization",
                ReportModel.created_by_id.in_(
                    db.query(UserModel.id).filter(
                        UserModel.organization.isnot(None),
                        UserModel.organization != "",
                        func.lower(UserModel.organization)
                        == func.lower(current_user.organization),
                    )
                ),
            )
            if current_user.organization
            else False
        )

        query = query.filter(
            or_(
                ReportModel.visibility == "public",
                org_clause,
                ReportModel.created_by_id == current_user.id,
            )
        )

    reports = query.order_by(ReportModel.created_at.desc()).all()
    return [report.to_dict() for report in reports]


@router.get("/statistics")
async def get_statistics(
    time_period: str = "last_month",
    area_id: Optional[int] = None,
    country_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Get environmental statistics for reporting, optionally scoped by country."""
    now = datetime.utcnow()
    
    # ── COUNTRY SCOPING ─────────────────────────────────────────────────
    # All users are now scoped to their theater by default.
    if current_user.role != "admin":
        country_id = current_user.country_id
    elif country_id is None:
        country_id = current_user.country_id
    # ────────────────────────────────────────────────────────────────────

    # Calculate time period
    if time_period == "last_week":
        start_date = now - timedelta(days=7)
    elif time_period == "last_month":
        start_date = now - timedelta(days=30)
    elif time_period == "last_year":
        start_date = now - timedelta(days=365)
    else:
        start_date = now - timedelta(days=30)  # Default to last month

    # 1. Archive Strength (Total Reports Accessible)
    report_query = db.query(ReportModel)
    if country_id:
        report_query = report_query.filter(ReportModel.country_id == country_id)
        
    if current_user.role != "admin":
        from sqlalchemy import or_
        org_clause = (
            and_(
                ReportModel.visibility == "organization",
                ReportModel.created_by_id.in_(
                    db.query(UserModel.id).filter(
                        UserModel.organization.isnot(None),
                        UserModel.organization != "",
                        func.lower(UserModel.organization)
                        == func.lower(current_user.organization),
                    )
                ),
            )
            if current_user.organization
            else False
        )
        report_query = report_query.filter(
            or_(
                ReportModel.visibility == "public",
                org_clause,
                ReportModel.created_by_id == current_user.id,
            )
        )
    total_reports = report_query.count()

    # 2. Security Coverage (Unique Sectors/Regions with Alerts)
    alert_query = db.query(AlertModel).filter(AlertModel.timestamp >= start_date)
    if country_id:
        alert_query = alert_query.filter(AlertModel.country_id == country_id)
        
    if current_user.role != "admin":
        from sqlalchemy import or_
        a_org_clause = (
            and_(
                AlertModel.visibility == "organization",
                AlertModel.owner_id.in_(
                    db.query(UserModel.id).filter(
                        UserModel.organization.isnot(None),
                        UserModel.organization != "",
                        func.lower(UserModel.organization)
                        == func.lower(current_user.organization),
                    )
                ),
            )
            if current_user.organization
            else False
        )
        alert_query = alert_query.filter(
            or_(
                AlertModel.visibility == "public",
                a_org_clause,
                AlertModel.owner_id == current_user.id,
            )
        )
    
    # Coverage by region
    coverage_count = alert_query.filter(AlertModel.region.isnot(None)).distinct(AlertModel.region).count()

    # 3. Actionable Intelligence (Resolved Alerts in Period)
    actionable_intel = alert_query.filter(AlertModel.status == "resolved").count()

    # 4. Global Trust (Public Reports)
    public_reports = report_query.filter(ReportModel.visibility == "public").count()

    return {
        "time_period": time_period,
        "archiveStrength": total_reports,
        "securityCoverage": coverage_count,
        "actionableIntel": actionable_intel,
        "publicTrust": public_reports,
        "generated_at": now.isoformat(),
    }


@router.get("/{report_id}")
async def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Get a specific report by ID with RBAC check."""
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    # RBAC Visibility Check
    is_admin = current_user.role == "admin"
    if not is_admin:
        is_visible = False
        if report.visibility == "public":
            is_visible = True
        elif (
            report.visibility == "organization"
            and report.created_by
            and (report.created_by.organization or "").lower()
            == (current_user.organization or "").lower()
        ):
            is_visible = True
        elif report.created_by_id == current_user.id:
            is_visible = True

        if not is_visible:
            raise HTTPException(
                status_code=403, detail="Not authorized to access this report"
            )

    # Convert to dict and handle metadata redaction
    report_data = report.to_dict()

    # Redact analytical officer if not admin or same org
    creator_org = (report.created_by.organization or "").lower() if report.created_by else ""
    my_org = (current_user.organization or "").lower()
    
    if not (is_admin or creator_org == my_org or report.created_by_id == current_user.id):
        report_data["created_by"] = None

    return report_data


@router.put("/{report_id}")
async def update_report(
    report_id: int,
    report_update: ReportUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Update a report's metadata (Admins can edit any, Investigators only theirs)."""
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    # Permission Check: Admin or Owner
    if current_user.role != "admin" and report.created_by_id != current_user.id:
        raise HTTPException(
            status_code=403, detail="Not authorized to update this report"
        )

    update_data = report_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(report, key, value)

    db.commit()
    db.refresh(report)
    return report.to_dict()


@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """Delete a report (Admins only)."""
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete reports")

    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    db.delete(report)
    db.commit()
    return None
