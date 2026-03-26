import smtplib
import logging
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pathlib import Path

logger = logging.getLogger(__name__)

# Base Template Directory
BASE_DIR = Path(__file__).parent.parent
TEMPLATE_DIR = BASE_DIR / "templates"

# SMTP Configurations (Must be configured in .env)
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
EMAIL_USER = os.getenv("EMAIL_USER")
EMAIL_PASS = os.getenv("EMAIL_PASS")
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "compliance@tevaguard.org")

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
    """Sends a tactical email briefing via direct SMTP."""
    if not EMAIL_USER or not EMAIL_PASS:
        logger.warning("SMTP credentials not configured. Falling back to log-only mock.")
        logger.info(f"MOCK SMTP DISPATCH to {to_email} | SUBJECT: {subject}")
        return

    msg = MIMEMultipart()
    msg['From'] = f"TEVAGUARD Intelligence <{EMAIL_USER}>"
    msg['To'] = to_email
    msg['Subject'] = subject

    msg.attach(MIMEText(html_content, 'html'))

    try:
        # Connect to server and send email
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls() # Secure connection
            if EMAIL_USER and EMAIL_PASS:
                server.login(EMAIL_USER, EMAIL_PASS)
            else:
                logger.error("SMTP Credentials are empty. Cannot login.")
                return
            server.send_message(msg)
            logger.info(f"✅ SMTP Briefing Successful: {to_email}")
    except Exception as e:
        logger.error(f"❌ SMTP Dispatch Failure to {to_email}: {e}")

def broadcast_alert_notification(db, alert_data: dict):
    """Broadcasts a new high-severity alert to the Admin and all Investigators."""
    from models.user.user import User
    
    # 1. Fetch Admin and Investigators
    recipients = db.query(User).filter(User.role.in_(["admin", "investigator"]), User.is_approved).all()
    
    if not recipients:
        logger.warning("No active Admin/Investigators found to notify.")
        return

    logger.info(f"📡 Broadcasting Alert Intelligence to {len(recipients)} personnel...")
    
    for user in recipients:
        params = {
            "to_name": user.full_name,
            "to_email": user.email,
            "alert_type": alert_data.get("type", "Unknown").upper(),
            "severity": alert_data.get("severity", "Medium").upper(),
            "location": alert_data.get("location_name", "Unknown Region"),
            "description": alert_data.get("description", "No details provided"),
            "timestamp": alert_data.get("timestamp", "Just now"),
            "view_link": "https://tevaguard.org/alerts"
        }
        
        html_content = render_local_template("alert_broadcast.html", params)
        subject = f"🚨 HIGH SEVERITY ALERT: {params['alert_type']} detected in {params['location']}"
        send_smtp_email(user.email, subject, html_content)

def dispatch_admin_registration_email(user):
    """Notify the Admin theater about a new personnel registration."""
    params = {
        "full_name": user.full_name,
        "organization": user.organization,
        "reason": user.reason,
        "email": user.email,
        "to_name": "TevaGuard Admin",
        "to_email": ADMIN_EMAIL
    }
    html_content = render_local_template("admin_registration.html", params)
    subject = f"🚨 NEW INTEL ACCESS REQUEST: {user.full_name}"
    send_smtp_email(ADMIN_EMAIL, subject, html_content)

def dispatch_user_approval_email(user):
    """Notify a new investigator that their clearance has been granted."""
    params = {
        "full_name": user.full_name,
        "role": user.role.upper(),
        "organization": user.organization,
        "to_name": user.full_name,
        "to_email": user.email
    }
    html_content = render_local_template("user_approval.html", params)
    subject = f"✅ SECURITY CLEARANCE GRANTED: TevaGuard Platform"
    send_smtp_email(user.email, subject, html_content)
