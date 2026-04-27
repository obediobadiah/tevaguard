import smtplib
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

def get_smtp_config():
    """Dynamically pull SMTP configuration from environment to ensure freshness."""
    return {
        "host": os.getenv("SMTP_HOST", "smtp.gmail.com"),
        "port": int(os.getenv("SMTP_PORT", 587)),
        "user": os.getenv("EMAIL_USER"),
        "pass": os.getenv("EMAIL_PASS"),
        "admin": os.getenv("ADMIN_EMAIL", "compliance@tevaguard.org"),
        "frontend_url": os.getenv("FRONTEND_URL", "http://localhost:3000")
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
    msg['From'] = f"TEVAGUARD Intelligence <{config['user']}>"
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
    recipients = db.query(User).filter(User.role.in_(["admin", "investigator"]), User.is_approved).all()
    
    if not recipients:
        return

    alert_country_id = alert_source.country_id if isinstance(alert_source, Alert) else alert_source.get("country_id")

    for user in recipients:
        # Business Logic: Tight country scoping.
        if user.role == "investigator":
            if not alert_country_id or user.country_id != alert_country_id:
                logger.debug(f"Skipping notification for {user.email}: Country scoping exclusion")
                continue

        # Get translated fields if alert_source is an Alert instance
        if isinstance(alert_source, Alert):
            loc = alert_source.get_translated("location_name", user.preferred_language) or alert_source.get_translated("region", user.preferred_language)
            desc = alert_source.get_translated("description", user.preferred_language)
            a_type = alert_source.type.upper()
            sev = alert_source.severity.upper()
            ts = alert_source.timestamp.isoformat() if alert_source.timestamp else "Just now"
        else:
            # Fallback for dict (should be migrated to object eventually)
            loc = alert_source.get("location_name", "Unknown Region")
            desc = alert_source.get("description", "No details provided")
            a_type = alert_source.get("type", "Unknown").upper()
            sev = alert_source.get("severity", "Medium").upper()
            ts = alert_source.get("timestamp", "Just now")

        params = {
            "to_name": user.full_name,
            "to_email": user.email,
            "alert_type": a_type,
            "severity": sev,
            "severity_class": sev.lower(),
            "location": loc,
            "description": desc,
            "timestamp": ts,
            "source": alert_source.source if isinstance(alert_source, Alert) else alert_source.get("source", "Satellite Intelligence"),
            "view_link": f"{config['frontend_url']}/alerts",
            "frontend_url": config["frontend_url"]
        }
        
        html_content = render_local_template("alert_broadcast.html", params)
        subject = f"🚨 HIGH SEVERITY ALERT: {params['alert_type']} detected in {params['location']}"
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
    """Notify a new investigator that their clearance has been granted."""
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
