import smtplib
from datetime import datetime
from typing import Any
import logging
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pathlib import Path

logger = logging.getLogger(__name__)

# Base Template Directory
BASE_DIR = Path(__file__).parent.parent
TEMPLATE_DIR = BASE_DIR / "templates"

TEMPLATE_TRANSLATIONS = {
    "en": {
        "lbl_status_alert": "Status: {severity} Alert",
        "lbl_details": "Details",
        "lbl_coordinates": "Coordinates",
        "lbl_target_area": "Target Area",
        "lbl_intel_source": "Intel Source",
        "lbl_affected": "Affected",
        "lbl_view_alerts": "View Alerts →",
        "lbl_monitoring_update": "Monitoring Update",
        "lbl_footer_text": "Tactical Grade Environmental Alert. Priority Broadcast.",
        "high_severity_subject": "🚨 HIGH SEVERITY ALERT: {alert_type} detected in {location}",
        "types": {
            "MINING": "Mining",
            "POLLUTION": "Pollution",
            "DEFORESTATION": "Deforestation",
            "FISHING": "Fishing",
            "FIRE": "Fire",
            "INLAND_FISHING_RISK": "Inland Fishing",
            "COASTAL_FISHING": "Coastal Fishing"
        }
    },
    "fr": {
        "lbl_status_alert": "Statut: Alerte {severity}",
        "lbl_details": "Détails",
        "lbl_coordinates": "Coordonnées",
        "lbl_target_area": "Zone cible",
        "lbl_intel_source": "Source Intel",
        "lbl_affected": "Affecté",
        "lbl_view_alerts": "Voir les alertes →",
        "lbl_monitoring_update": "Mise à jour de surveillance",
        "lbl_footer_text": "Alerte environnementale de niveau tactique. Diffusion prioritaire.",
        "high_severity_subject": "🚨 ALERTE DE SÉVÉRITÉ ÉLEVÉE: {alert_type} détecté(e) à {location}",
        "types": {
            "MINING": "Minière",
            "POLLUTION": "Pollution",
            "DEFORESTATION": "Déforestation",
            "FISHING": "Pêche",
            "FIRE": "Incendie",
            "INLAND_FISHING_RISK": "Pêche Intérieure",
            "COASTAL_FISHING": "Pêche Côtière"
        }
    }
}

def get_smtp_config():
    """Dynamically pull SMTP configuration from environment to ensure freshness."""
    return {
        "host": os.getenv("SMTP_HOST", "smtp.hostinger.com"),
        "port": int(os.getenv("SMTP_PORT", 465)),
        "user": os.getenv("EMAIL_USER"),
        "pass": os.getenv("EMAIL_PASS"),
        "admin": os.getenv("ADMIN_EMAIL", "info@tevaguard.org"),
        "frontend_url": os.getenv("FRONTEND_URL", "http://localhost:3001")
    }

def render_local_template(filename: str, params: dict) -> str:
    """Read a local HTML template and inject parameters into double curly braces."""
    template_path = TEMPLATE_DIR / filename
    if not template_path.exists():
        logger.error(f"Template file not found: {template_path}")
        return ""
    
    with open(template_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Simple replacement for {{parameter}}
    for key, value in params.items():
        placeholder = f"{{{{{key}}}}}"
        content = content.replace(placeholder, str(value or ""))
    
    return content

def send_smtp_email(to_email: str, subject: str, html_content: str):
    """Sends a tactical email briefing via direct SMTP with robust connection handling."""
    config = get_smtp_config()
    
    if not config["user"] or not config["pass"]:
        logger.warning("SMTP credentials not configured. Falling back to log-only mock.")
        logger.info(f"MOCKED SMTP DISPATCH to {to_email} | SUBJECT: {subject}")
        return

    msg = MIMEMultipart()
    msg['From'] = f"TEVAGUARD Platform <{config['user']}>"
    msg['To'] = to_email
    msg['Subject'] = subject

    msg.attach(MIMEText(html_content, 'html'))

    try:
        # Determine connection strategy based on port
        if config["port"] == 465:
            logger.debug(f"Initiating SMTP_SSL connection to {config['host']}:{config['port']}")
            server = smtplib.SMTP_SSL(config["host"], config["port"], timeout=15)
        else:
            logger.debug(f"Initiating SMTP connection to {config['host']}:{config['port']}")
            server = smtplib.SMTP(config["host"], config["port"], timeout=15)
            server.ehlo()  # Identify ourselves to the server
            server.starttls()  # Secure connection
            server.ehlo()  # Re-identify over secure channel

        with server:
            server.login(config["user"], config["pass"])
            server.send_message(msg)
            logger.info(f"✅ SMTP Briefing Successful: {to_email}")
            
    except smtplib.SMTPException as sle:
        logger.error(f"❌ SMTP Protocol Error to {to_email}: {sle}")
    except Exception as e:
        logger.error(f"❌ SMTP Dispatch Failure to {to_email}: {e}")

def broadcast_alert_notification(db, alert_source: Any):
    """
    Broadcasts a new high-severity alert to the Admin and relevant Investigators for that country.
    alert_source can be an Alert model instance or a dictionary.
    """
    from models.user.user import User
    from models.alert.alert import Alert
    
    config = get_smtp_config()
    # SECURITY: Only admins and investigators receive alert notifications. Observers are explicitly excluded.
    recipients = db.query(User).filter(
        User.role.in_(["admin", "investigator"]),
        User.is_approved == True
    ).all()
    
    if not recipients:
        return

    alert_country_id = alert_source.country_id if isinstance(alert_source, Alert) else alert_source.get("country_id")

    import re
    def scrub_json(text: Any) -> str:
        if not text: return ""
        s = str(text)
        if '{' in s:
            s = re.sub(r'\{[\'"]en[\'"]:\s*[\'"]([^\'"]+)[\'"],\s*[\'"]fr[\'"]:\s*[\'"]([^\'"]+)[\'"]\}', r'\1', s)
            s = s.replace('\\"', '')
        return s

    for user in recipients:
        # SECURITY: Double-check observer exclusion at per-user level.
        if user.role == "observer":
            logger.debug(f"Skipping notification for {user.email}: Observer role cannot receive alert emails.")
            continue

        # Country scoping: Investigators only get alerts from their own country.
        # Admins receive all alerts regardless of country.
        if user.role == "investigator":
            if not alert_country_id:
                logger.debug(f"Skipping notification for {user.email}: Alert has no country_id, cannot scope to investigator.")
                continue
            if user.country_id != alert_country_id:
                logger.debug(f"Skipping notification for {user.email}: Alert country {alert_country_id} != user country {user.country_id}.")
                continue

        if isinstance(alert_source, Alert):
            loc = scrub_json(alert_source.get_translated("location_name", user.preferred_language) or alert_source.get_translated("region", user.preferred_language))
            desc = scrub_json(alert_source.get_translated("description", user.preferred_language))
            src = scrub_json(alert_source.get_translated("source", user.preferred_language) or "Satellite Intelligence")
            a_type = alert_source.type.upper()
            sev = alert_source.severity.upper()
            ts = alert_source.timestamp.isoformat() if alert_source.timestamp else "Just now"
            lat = round(alert_source.latitude, 6) if alert_source.latitude else "Unknown"
            lon = round(alert_source.longitude, 6) if alert_source.longitude else "Unknown"
            affected = alert_source.affected_area or "Unknown"
        else:
            # Fallback for dict (should be migrated to object eventually)
            loc = scrub_json(alert_source.get("location_name", "Unknown Region"))
            desc = scrub_json(alert_source.get("description", "No details provided"))
            src = scrub_json(alert_source.get("source", "Satellite Intelligence"))
            a_type = alert_source.get("type", "Unknown").upper()
            sev = alert_source.get("severity", "Medium").upper()
            ts = alert_source.get("timestamp", "Just now")
            lat = alert_source.get("latitude", "Unknown")
            lon = alert_source.get("longitude", "Unknown")
            affected = alert_source.get("affected_area", "Unknown")

        # Get user's preferred language, default to 'en'
        lang = "fr" if user.preferred_language and user.preferred_language.lower().startswith("f") else "en"
        trans = TEMPLATE_TRANSLATIONS[lang]
        
        # Translate the alert type
        translated_type = trans["types"].get(a_type, a_type.replace('_', ' ').capitalize())

        params = {
            "to_name": user.full_name,
            "to_email": user.email,
            "alert_type": translated_type,
            "type_label": f"Alerte {translated_type}" if lang == "fr" else f"{translated_type} Alert",
            "severity": sev,
            "severity_class": sev.lower(),
            "location": loc,
            "description": desc,
            "timestamp": ts,
            "source": src,
            "latitude": str(lat),
            "longitude": str(lon),
            "affected_area": str(affected),
            "view_link": f"{config['frontend_url']}/alerts",
            "frontend_url": config["frontend_url"],
            
            # Translated Labels
            "lbl_status_alert": trans["lbl_status_alert"].format(severity=sev),
            "lbl_details": trans["lbl_details"],
            "lbl_coordinates": trans["lbl_coordinates"],
            "lbl_target_area": trans["lbl_target_area"],
            "lbl_intel_source": trans["lbl_intel_source"],
            "lbl_affected": trans["lbl_affected"],
            "lbl_view_alerts": trans["lbl_view_alerts"],
            "lbl_monitoring_update": trans["lbl_monitoring_update"],
            "lbl_footer_text": trans["lbl_footer_text"],
        }
        
        html_content = render_local_template("alert_broadcast.html", params)
        subject = trans["high_severity_subject"].format(alert_type=translated_type, location=params['location'])
        send_smtp_email(user.email, subject, html_content)

def dispatch_admin_registration_email(user):
    """Notify the Admin theater about a new personnel registration."""
    config = get_smtp_config()
    params = {
        "full_name": user.full_name,
        "organization": user.organization,
        "reason": user.reason,
        "email": user.email,
        "user_id": user.id,
        "frontend_url": config["frontend_url"],
        "to_name": "TevaGuard Admin",
        "to_email": config["admin"]
    }
    html_content = render_local_template("admin_registration.html", params)
    subject = f"🚨 NEW USER ACCESS REQUEST: {user.full_name}"
    send_smtp_email(config["admin"], subject, html_content)

def dispatch_user_approval_email(user):
    """Notify an approved investigator that their clearance has been granted.
    Observers are NOT sent this email as they have limited platform access.
    """
    # SECURITY: Observers must not receive approval emails.
    if user.role == "observer":
        logger.info(f"Skipping approval email for {user.email}: Observer role does not receive clearance notifications.")
        return

    config = get_smtp_config()
    params = {
        "full_name": user.full_name,
        "role": user.role.upper(),
        "organization": user.organization,
        "to_name": user.full_name,
        "to_email": user.email,
        "frontend_url": config["frontend_url"]
    }
    html_content = render_local_template("user_approval.html", params)
    subject = f"✅ SECURITY ACCESS GRANTED: Tevaguard Platform"
    send_smtp_email(user.email, subject, html_content)

def dispatch_daily_summary(db, user, alerts_by_country):
    """
    Sends a daily summary of new alerts to a specific user.
    alerts_by_country: { "Country Name": { "Type": count, ... }, ... }
    """
    config = get_smtp_config()
    total_alerts = sum(sum(types.values()) for types in alerts_by_country.values())
    
    if total_alerts == 0:
        return

    # Get user's preferred language, default to 'en'
    lang = "fr" if user.preferred_language and user.preferred_language.lower().startswith("f") else "en"
    trans = TEMPLATE_TRANSLATIONS[lang]

    summary_html = ""
    for country, types in alerts_by_country.items():
        summary_html += f'<div class="country-group"><span class="country-name">{country}</span>'
        for alert_type, count in types.items():
            # Translate the alert type
            a_type_upper = alert_type.upper()
            translated_type = trans["types"].get(a_type_upper, alert_type.replace('_', ' ').capitalize())
            
            # Handle pluralization
            if lang == "en":
                if not translated_type.endswith('s') and a_type_upper not in ['MINING', 'FISHING', 'INLAND_FISHING_RISK', 'COASTAL_FISHING']:
                    translated_type += 's'
            
            summary_html += f'<div class="alert-item"><span class="alert-type">{translated_type} Alerts : </span><span class="alert-count">{count}</span></div>'
        summary_html += '</div>'

    params = {
        "to_name": user.full_name,
        "total_new_alerts": total_alerts,
        "summary_content": summary_html,
        "view_link": f"{config['frontend_url']}/alerts",
        "frontend_url": config["frontend_url"],
        "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        
        # Labels for design parity with alert_broadcast.html
        "lbl_monitoring_update": trans["lbl_monitoring_update"],
        "lbl_details": trans["lbl_details"],
        "lbl_view_alerts": trans["lbl_view_alerts"],
        "lbl_footer_text": trans["lbl_footer_text"],
    }

    html_content = render_local_template("daily_summary.html", params)
    subject = f"Daily Alert Summary: {total_alerts} New Detections"
    send_smtp_email(user.email, subject, html_content)
