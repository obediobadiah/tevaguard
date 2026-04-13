"""
TevaGuard AI Environmental Assistant
=====================================
Real data, zero fiction. All data comes from the database — no hardcoded lists.

Operating Modes (auto-detected):
  1. Query Mode      — "Show fire alerts today"
  2. Investigation   — "Investigate illegal mining last 30 days"
  3. Report Mode     — "Generate environmental situation report this week"
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_, func, distinct
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta, timezone
import json

from db.database import get_db
from models.alert.alert import Alert as AlertModel
from models.geography import Country, Province
from models.user.user import User as UserModel
from services.auth import get_current_active_user

router = APIRouter(
    prefix="/api/assistant",
    tags=["assistant"],
    responses={404: {"description": "Not found"}},
)

# ─────────────────────────────────────────────
# Schemas
# ─────────────────────────────────────────────

class AssistantQuery(BaseModel):
    message: str
    lang: Optional[str] = "en"


class AlertSummary(BaseModel):
    id: int
    type: str
    severity: Optional[str]
    latitude: Optional[float]
    longitude: Optional[float]
    timestamp: Optional[str]
    country: Optional[str]
    source: Optional[str]
    status: Optional[str]
    location_name: Optional[str]


class AssistantResponse(BaseModel):
    mode: str
    message: str
    alert_count: int
    alerts: List[AlertSummary]
    map_hints: Optional[Dict]
    data_sources: List[str]
    error: Optional[str] = None


# ─────────────────────────────────────────────
# DB-backed lookup helpers — no hardcoded lists
# ─────────────────────────────────────────────

def get_all_alert_types(db: Session) -> List[str]:
    """Fetch the distinct alert types that actually exist in the alerts table."""
    rows = db.query(distinct(AlertModel.type)).filter(AlertModel.type.isnot(None)).all()
    return [r[0] for r in rows if r[0]]


def detect_alert_type_from_db(text: str, db: Session) -> Optional[str]:
    """
    Match the query text against real alert_type values from the DB.
    Also handles common word variants (e.g. 'fires' -> 'fire').
    """
    text_lower = text.lower()
    types = get_all_alert_types(db)

    # Direct match first
    for t in types:
        # e.g. "fire", "deforestation", "mining", "pollution", "inland_fishing_risk", "coastal_fishing"
        readable = t.replace("_", " ")
        if readable in text_lower or t in text_lower:
            return t

    # Plural / variant match
    for t in types:
        readable = t.replace("_", " ")
        # simple plural: add s
        if (readable + "s") in text_lower:
            return t
        # stem match: first word of multi-word type
        first_word = readable.split()[0]
        if len(first_word) >= 4 and first_word in text_lower:
            return t

    return None


def detect_country_from_db(text: str, db: Session, lang: str = "en") -> Optional[Dict]:
    """
    Look up country names from the countries table (JSONB name field).
    Returns {id, name (str)} for the longest match found.
    """
    text_lower = text.lower()
    countries = db.query(Country).all()
    best = None
    best_len = 0

    for c in countries:
        # country.name is a JSONB dict {"en": "...", "fr": "..."}
        name_val = c.name
        if isinstance(name_val, str):
            try:
                name_val = json.loads(name_val)
            except Exception:
                name_val = {"en": name_val}

        if not isinstance(name_val, dict):
            continue

        # Check both language variants
        for lng in ("en", "fr"):
            name_str = name_val.get(lng, "")
            if not name_str:
                continue
            name_lower = name_str.lower()
            if name_lower in text_lower and len(name_lower) > best_len:
                best_len = len(name_lower)
                # Resolve display name in user's preferred language
                display = name_val.get(lang) or name_val.get("en") or name_str
                best = {"id": c.id, "name": display}

    return best


def detect_province_from_db(text: str, db: Session, country_id: Optional[int], lang: str = "en") -> Optional[Dict]:
    """
    Look up province/region names from the provinces table.
    If country_id provided, scoped to that country.
    """
    text_lower = text.lower()
    q = db.query(Province)
    if country_id:
        q = q.filter(Province.country_id == country_id)
    provinces = q.all()

    best = None
    best_len = 0

    for p in provinces:
        name_val = p.name
        if isinstance(name_val, str):
            try:
                name_val = json.loads(name_val)
            except Exception:
                name_val = {"en": name_val}
        if not isinstance(name_val, dict):
            continue

        for lng in ("en", "fr"):
            name_str = name_val.get(lng, "")
            if not name_str:
                continue
            name_lower = name_str.lower()
            if name_lower in text_lower and len(name_lower) > best_len:
                best_len = len(name_lower)
                display = name_val.get(lang) or name_val.get("en") or name_str
                best = {"id": p.id, "country_id": p.country_id, "name": display}

    return best


def get_country_display_name(country: Country, lang: str = "en") -> str:
    """Safely extract the display name from a Country's JSONB name field."""
    if not country:
        return ""
    name_val = country.name
    if isinstance(name_val, str):
        try:
            name_val = json.loads(name_val)
        except Exception:
            return name_val
    if isinstance(name_val, dict):
        return name_val.get(lang) or name_val.get("en") or list(name_val.values())[0] or ""
    return str(name_val)


# ─────────────────────────────────────────────
# Date / Intent Detection (no external LLM)
# ─────────────────────────────────────────────

DATE_PATTERNS = {
    # English
    "today": 0,
    "yesterday": 1,
    "last 24h": 1,
    "last 24 hours": 1,
    "last 7 days": 7,
    "last week": 7,
    "this week": 7,
    "last 30 days": 30,
    "last month": 30,
    "this month": 30,
    # French
    "aujourd'hui": 0,
    "hier": 1,
    "dernières 24h": 1,
    "7 derniers jours": 7,
    "semaine dernière": 7,
    "cette semaine": 7,
    "30 derniers jours": 30,
    "mois dernier": 30,
    "ce mois": 30,
}


def detect_date_range(text: str):
    text_lower = text.lower()
    for pattern, days_back in DATE_PATTERNS.items():
        if pattern in text_lower:
            if days_back == 0:
                start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
                end = datetime.now(timezone.utc)
            else:
                end = datetime.now(timezone.utc)
                start = end - timedelta(days=days_back)
            return start, end
    return None, None


def detect_intent(text: str) -> str:
    """Return 'query', 'investigation', or 'report'."""
    text_lower = text.lower()
    investigation_kw = [
        "investigate", "analyse", "analyze", "deep dive", "cluster",
        "pattern", "assess", "enquête", "analyser", "enquêter",
    ]
    report_kw = [
        "report", "summary", "situation", "overview", "generate",
        "briefing", "recap", "bilan", "rapport", "résumé", "situational",
    ]
    if any(kw in text_lower for kw in investigation_kw):
        return "investigation"
    if any(kw in text_lower for kw in report_kw):
        return "report"
    return "query"


# ─────────────────────────────────────────────
# Shared helpers
# ─────────────────────────────────────────────

def extract_jsonb_text(field_val, lang: str = "en") -> str:
    if not field_val:
        return ""
    if isinstance(field_val, str):
        try:
            data = json.loads(field_val)
        except Exception:
            return field_val
    elif isinstance(field_val, dict):
        data = field_val
    else:
        return str(field_val)
    return data.get(lang) or data.get("en") or (list(data.values())[0] if data else "")


def extract_data_sources(alerts) -> List[str]:
    sources = set()
    for a in alerts:
        src = extract_jsonb_text(a.source)
        if src:
            sources.add(src)
    if not sources:
        sources.add("TevaGuard Database")
    return list(sources)


def compute_map_hints(alerts) -> Optional[Dict]:
    lats = [a.latitude for a in alerts if a.latitude]
    lons = [a.longitude for a in alerts if a.longitude]
    if not lats:
        return None
    center_lat = sum(lats) / len(lats)
    center_lon = sum(lons) / len(lons)
    lat_spread = max(lats) - min(lats) if len(lats) > 1 else 0
    lon_spread = max(lons) - min(lons) if len(lons) > 1 else 0
    spread = max(lat_spread, lon_spread)
    zoom = 10 if spread < 1 else (7 if spread < 5 else (5 if spread < 15 else 4))
    return {"center_lat": round(center_lat, 4), "center_lon": round(center_lon, 4), "zoom": zoom}


def alert_to_summary(alert, lang: str = "en") -> AlertSummary:
    country_name = ""
    if alert.country:
        country_name = get_country_display_name(alert.country, lang)
    return AlertSummary(
        id=alert.id,
        type=alert.type,
        severity=alert.severity,
        latitude=alert.latitude,
        longitude=alert.longitude,
        timestamp=alert.timestamp.isoformat() if alert.timestamp else None,
        country=country_name,
        source=extract_jsonb_text(alert.source, lang),
        status=alert.status,
        location_name=extract_jsonb_text(alert.location_name, lang),
    )


# ─────────────────────────────────────────────
# Core Query Builder
# ─────────────────────────────────────────────

def build_alert_query(
    db: Session,
    current_user: UserModel,
    alert_type: Optional[str] = None,
    country_id: Optional[int] = None,
    province_id: Optional[int] = None,
    start_date=None,
    end_date=None,
    limit: int = 200,
):
    query = db.query(AlertModel).outerjoin(Country, AlertModel.country_id == Country.id)

    # ── Country / Role Scoping ───────────────────────
    if current_user.role != "admin":
        query = query.filter(AlertModel.country_id == current_user.country_id)
    elif country_id is not None:
        query = query.filter(AlertModel.country_id == country_id)

    # Province scoping (if detected from DB)
    if province_id is not None:
        province = db.query(Province).filter(Province.id == province_id).first()
        if province and province.latitude and province.longitude:
            # Bounding box ~50km around province center
            lat_delta = 0.5
            lon_delta = 0.5
            query = query.filter(
                AlertModel.latitude.between(province.latitude - lat_delta, province.latitude + lat_delta),
                AlertModel.longitude.between(province.longitude - lon_delta, province.longitude + lon_delta),
            )

    # ── Visibility ───────────────────────────────────
    if current_user.role != "admin":
        query = query.filter(AlertModel.visibility == "public")

    # ── Alert type ────────────────────────────────────
    if alert_type:
        query = query.filter(AlertModel.type == alert_type)

    # ── Date range ────────────────────────────────────
    if start_date:
        query = query.filter(AlertModel.timestamp >= start_date)
    if end_date:
        query = query.filter(AlertModel.timestamp <= end_date)

    return query.order_by(AlertModel.timestamp.desc()).limit(limit).all()


# ─────────────────────────────────────────────
# Mode Processors
# ─────────────────────────────────────────────

def process_query_mode(text, current_user, db, lang="en") -> AssistantResponse:
    alert_type = detect_alert_type_from_db(text, db)
    start_date, end_date = detect_date_range(text)
    country_info = detect_country_from_db(text, db, lang) if current_user.role == "admin" else None
    province_info = None
    if country_info:
        province_info = detect_province_from_db(text, db, country_info["id"], lang)

    alerts = build_alert_query(
        db, current_user,
        alert_type=alert_type,
        country_id=country_info["id"] if country_info else None,
        province_id=province_info["id"] if province_info else None,
        start_date=start_date,
        end_date=end_date,
    )

    summaries = [alert_to_summary(a, lang) for a in alerts]
    sources = extract_data_sources(alerts)
    map_hints = compute_map_hints(alerts)

    type_label = alert_type.replace("_", " ").title() if alert_type else "Environmental"

    period_label = ""
    if start_date and end_date:
        days = (end_date - start_date).days
        if days == 0:
            period_label = "today"
        elif days <= 1:
            period_label = "in the last 24 hours"
        elif days <= 7:
            period_label = "in the last 7 days"
        else:
            period_label = f"in the last {days} days"

    country_label = ""
    if current_user.role != "admin":
        user_country = db.query(Country).filter(Country.id == current_user.country_id).first()
        if user_country:
            country_label = f"in {get_country_display_name(user_country, lang)}"
    elif province_info:
        country_label = f"near {province_info['name']}"
    elif country_info:
        country_label = f"in {country_info['name']}"

    count = len(alerts)
    if count == 0:
        msg = f"No {type_label} alerts found {country_label} {period_label}. The area appears stable based on current data."
    else:
        src_text = f"using {sources[0]}" if len(sources) == 1 else f"from multiple sources including {sources[0]}"
        msg = f"**{count} {type_label} alert{'s' if count != 1 else ''} detected** {country_label} {period_label} {src_text}."
        high_sev = [a for a in alerts if a.severity in ("high", "critical")]
        if high_sev:
            msg += f" ⚠️ {len(high_sev)} with high/critical severity."

    return AssistantResponse(
        mode="query",
        message=msg,
        alert_count=count,
        alerts=summaries[:50],
        map_hints=map_hints,
        data_sources=sources,
    )


def process_investigation_mode(text, current_user, db, lang="en") -> AssistantResponse:
    alert_type = detect_alert_type_from_db(text, db)
    start_date, end_date = detect_date_range(text)

    if not start_date:
        end_date = datetime.now(timezone.utc)
        start_date = end_date - timedelta(days=30)

    country_info = detect_country_from_db(text, db, lang) if current_user.role == "admin" else None
    province_info = None
    if country_info:
        province_info = detect_province_from_db(text, db, country_info["id"], lang)
    elif current_user.role == "admin":
        province_info = detect_province_from_db(text, db, None, lang)

    alerts = build_alert_query(
        db, current_user,
        alert_type=alert_type,
        country_id=country_info["id"] if country_info else (province_info["country_id"] if province_info else None),
        province_id=province_info["id"] if province_info else None,
        start_date=start_date,
        end_date=end_date,
        limit=500,
    )

    summaries = [alert_to_summary(a, lang) for a in alerts]
    sources = extract_data_sources(alerts)
    map_hints = compute_map_hints(alerts)

    type_counts: Dict[str, int] = {}
    sev_counts: Dict[str, int] = {}
    countries_affected = set()
    for a in alerts:
        type_counts[a.type] = type_counts.get(a.type, 0) + 1
        if a.severity:
            sev_counts[a.severity] = sev_counts.get(a.severity, 0) + 1
        if a.country:
            countries_affected.add(get_country_display_name(a.country, lang))

    count = len(alerts)
    type_label = alert_type.replace("_", " ").title() if alert_type else "Environmental"
    days_back = (end_date - start_date).days

    if count == 0:
        area = province_info["name"] if province_info else (country_info["name"] if country_info else "this region")
        msg = f"No {type_label} activity detected near {area} in the last {days_back} days. No patterns to report."
    else:
        dominant_type = max(type_counts, key=type_counts.get) if type_counts else "unknown"
        critical_count = sev_counts.get("high", 0) + sev_counts.get("critical", 0)
        country_list = ", ".join(list(countries_affected)[:5])

        msg = (
            f"**Investigation Report — {type_label} ({days_back}-day window)**\n\n"
            f"📊 **{count} alerts** analyzed across: {country_list or 'your region'}.\n\n"
            f"🔍 **Dominant activity:** {dominant_type.replace('_', ' ').title()} ({type_counts.get(dominant_type, 0)} incidents)\n\n"
        )
        if critical_count > 0:
            msg += f"⚠️ **High/Critical:** {critical_count} incidents require immediate attention.\n\n"
        if len(type_counts) > 1:
            breakdown = ", ".join([f"{v} {k.replace('_', ' ')}" for k, v in type_counts.items()])
            msg += f"📋 **Breakdown:** {breakdown}\n\n"
        msg += f"📡 **Sources:** {', '.join(sources)}"

    return AssistantResponse(
        mode="investigation",
        message=msg,
        alert_count=count,
        alerts=summaries[:100],
        map_hints=map_hints,
        data_sources=sources,
    )


def process_report_mode(text, current_user, db, lang="en") -> AssistantResponse:
    start_date, end_date = detect_date_range(text)
    if not start_date:
        end_date = datetime.now(timezone.utc)
        start_date = end_date - timedelta(days=7)

    country_info = detect_country_from_db(text, db, lang) if current_user.role == "admin" else None

    alerts = build_alert_query(
        db, current_user,
        country_id=country_info["id"] if country_info else None,
        start_date=start_date,
        end_date=end_date,
        limit=1000,
    )

    summaries = [alert_to_summary(a, lang) for a in alerts]
    sources = extract_data_sources(alerts)
    map_hints = compute_map_hints(alerts)

    type_counts: Dict[str, int] = {}
    country_counts: Dict[str, int] = {}
    sev_counts: Dict[str, int] = {}

    for a in alerts:
        type_counts[a.type] = type_counts.get(a.type, 0) + 1
        if a.country:
            cn = get_country_display_name(a.country, lang)
            country_counts[cn] = country_counts.get(cn, 0) + 1
        if a.severity:
            sev_counts[a.severity] = sev_counts.get(a.severity, 0) + 1

    count = len(alerts)
    days = (end_date - start_date).days

    if current_user.role != "admin":
        user_country = db.query(Country).filter(Country.id == current_user.country_id).first()
        region_label = get_country_display_name(user_country, lang) if user_country else "Your Region"
    elif country_info:
        region_label = country_info["name"]
    else:
        region_label = "All Regions"

    if count == 0:
        msg = f"**Environmental Situation Report — {region_label}**\n\nNo alerts recorded in the last {days} days. The region appears environmentally stable."
    else:
        top_types = sorted(type_counts.items(), key=lambda x: x[1], reverse=True)
        top_countries = sorted(country_counts.items(), key=lambda x: x[1], reverse=True)
        type_breakdown = "\n".join([f"  • {t.replace('_', ' ').title()}: {c} alert{'s' if c > 1 else ''}" for t, c in top_types[:6]])
        country_breakdown = "\n".join([f"  • {cn}: {c}" for cn, c in top_countries[:5]]) if len(top_countries) > 1 else ""
        critical = sev_counts.get("critical", 0) + sev_counts.get("high", 0)
        risk_level = "CRITICAL" if critical > count * 0.3 else ("HIGH" if critical > 5 else ("MODERATE" if count > 10 else "LOW"))

        msg = (
            f"## 🌍 Environmental Report — {region_label}\n"
            f"**Period:** {start_date.strftime('%b %d')} – {end_date.strftime('%b %d, %Y')} ({days} days)\n\n"
            f"### Summary\n**{count} total alerts** across {len(country_counts)} area(s).\n\n"
            f"### Breakdown by Type\n{type_breakdown}\n\n"
        )
        if country_breakdown:
            msg += f"### Most Affected Areas\n{country_breakdown}\n\n"
        msg += (
            f"### Risk Assessment\n"
            f"Overall risk level: **{risk_level}**\n"
            f"High/Critical alerts: {critical}\n\n"
            f"### Data Sources\n{', '.join(sources)}"
        )

    return AssistantResponse(
        mode="report",
        message=msg,
        alert_count=count,
        alerts=summaries[:50],
        map_hints=map_hints,
        data_sources=sources,
    )


# ─────────────────────────────────────────────
# Main Endpoint
# ─────────────────────────────────────────────

@router.post("/query", response_model=AssistantResponse)
async def query_assistant(
    query: AssistantQuery,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user),
):
    """
    AI Environmental Assistant — grounded in real DB data only, no hallucinations.
    Auto-detects intent and dispatches to query / investigation / report mode.
    """
    text = query.message.strip()
    lang = query.lang or "en"

    if not text:
        raise HTTPException(status_code=400, detail="Empty message")
    if len(text) > 2000:
        raise HTTPException(status_code=400, detail="Message too long (max 2000 chars)")

    intent = detect_intent(text)

    try:
        if intent == "investigation":
            return process_investigation_mode(text, current_user, db, lang)
        elif intent == "report":
            return process_report_mode(text, current_user, db, lang)
        else:
            return process_query_mode(text, current_user, db, lang)
    except Exception as e:
        return AssistantResponse(
            mode=intent,
            message="I encountered an error while retrieving data. Please try again.",
            alert_count=0,
            alerts=[],
            map_hints=None,
            data_sources=["TevaGuard Database"],
            error=str(e),
        )


@router.get("/suggestions")
async def get_suggestions(
    current_user: UserModel = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    """Return context-aware suggestions built from real DB data (alert types + user's country)."""
    # Get user's country name from DB
    country_name = "your country"
    if current_user.country_id:
        country = db.query(Country).filter(Country.id == current_user.country_id).first()
        if country:
            lang = "en"
            country_name = get_country_display_name(country, lang)

    # Get real alert types from DB
    alert_types = get_all_alert_types(db)
    # Build readable labels
    type_labels = [t.replace("_", " ") for t in alert_types[:4]]

    suggestions = []
    for label in type_labels:
        suggestions.append(f"Show {label} alerts in {country_name} today")

    suggestions.append(f"Generate environmental situation report for {country_name} this week")

    if current_user.role in ("investigator", "admin"):
        for label in type_labels[:2]:
            suggestions.append(f"Investigate {label} in {country_name} last 30 days")

    if current_user.role == "admin":
        # Add a few cross-country suggestions using real country names
        random_countries = (
            db.query(Country)
            .filter(Country.is_active == True)
            .limit(3)
            .all()
        )
        for c in random_countries:
            cname = get_country_display_name(c, "en")
            if type_labels:
                suggestions.append(f"Show {type_labels[0]} alerts in {cname} this month")

    return {"suggestions": list(dict.fromkeys(suggestions))[:8]}  # deduplicate, max 8
