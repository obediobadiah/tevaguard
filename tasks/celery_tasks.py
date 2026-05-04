import logging
import os
import signal
import time
from contextlib import contextmanager
from celery_app import app
from utils.locks import task_lock
from tasks.fetch_gfw_alerts import fetch_gfw_deforestation_alerts
from tasks.fetch_nasa_firms import fetch_and_process_fires
from tasks.fetch_inland_fishing_risk import fetch_inland_fishing_alerts
from tasks.fetch_mining_alerts import process_mining_threats
from tasks.fetch_pollution_alerts import process_pollution_threats
from tasks.cleanup_alerts import archive_and_cleanup_alerts
from tasks.auto_partition import ensure_next_quarter_partition
from tasks.fetch_fishing_alerts import fetch_gfw_fishing_alerts
from tasks.gee_local_export import main as run_gee_export
from datetime import datetime, timedelta
from db.database import SessionLocal
from models.alert.alert import Alert
from models.user.user import User
from models.geography import Country
from utils.smtp_dispatcher import dispatch_daily_summary

logger = logging.getLogger(__name__)

TASK_MAX_SECONDS = 3600  # Hard cap: 1 hour per module


@contextmanager
def task_timeout(seconds, task_name):
    """
    Unix SIGALRM-based timeout context manager.
    Raises TimeoutError if the block does not complete within `seconds`.
    """
    def _handler(signum, frame):
        raise TimeoutError(f"[Pipeline] '{task_name}' exceeded the {seconds}s (1-hour) time limit.")

    old_handler = signal.signal(signal.SIGALRM, _handler)
    signal.alarm(seconds)
    try:
        yield
    except TimeoutError as te:
        logger.warning(str(te))
    finally:
        signal.alarm(0)
        signal.signal(signal.SIGALRM, old_handler)


def _run_inland_fishing():
    """Combined GEE export + inland fishing risk — counts as one pipeline slot."""
    logger.info("[Pipeline] Triggering GEE Export for fresh inland radar data")
    try:
        run_gee_export()
    except Exception as e:
        logger.error(f"[Pipeline] GEE Export failed (continuing with existing data): {e}")
    logger.info("[Pipeline] Running Inland Fishing Risk Detection")
    fetch_inland_fishing_alerts()


# ── SEQUENTIAL PIPELINE ORCHESTRATOR ──────────────────────────────────────────
# Scheduled once every 12 hours via celery_app.py beat schedule.
# Modules run ONE AT A TIME, each capped at 1 hour max.
# Order: GEE/Inland → GFW Deforestation → NASA Fires → Maritime Fishing → Mining → Pollution
# ──────────────────────────────────────────────────────────────────────────────

PIPELINE_MODULES = [
    # (lock_name,           human_label,               callable)
    ("inland_fishing",      "Inland Fishing Risk",      _run_inland_fishing),
    ("deforestation",       "GFW Deforestation",        fetch_gfw_deforestation_alerts),
    ("fire_detection",      "NASA FIRMS Fires",         lambda: fetch_and_process_fires(map_key=os.getenv("NASA_FIRMS_API_KEY"), min_confidence=50)),
    ("maritime_fishing",    "GFW Maritime Fishing",     fetch_gfw_fishing_alerts),
    ("mining",              "Mining Threats",           process_mining_threats),
    ("pollution",           "Pollution Monitoring",     process_pollution_threats),
]


@app.task(
    name="tasks.celery_tasks.task_run_pipeline",
    # Hard Celery timeout slightly above our manual cap to let cleanup happen
    soft_time_limit=TASK_MAX_SECONDS * len(PIPELINE_MODULES) + 300,
    time_limit=TASK_MAX_SECONDS * len(PIPELINE_MODULES) + 600,
)
def task_run_pipeline():
    """
    Master intelligence pipeline. Runs every module sequentially.
    Uses a global lock to allow continuous 24/7 operation without overlaps.
    """
    with task_lock("global_pipeline_master", expire=TASK_MAX_SECONDS * len(PIPELINE_MODULES) + 1200) as master_acquired:
        if not master_acquired:
            logger.info("[Pipeline] ⏭️  Master Lock held. Pipeline already in progress. Skipping trigger.")
            return "Skipped (Already running)"

        pipeline_start = time.time()
        logger.info("=" * 60)
        logger.info("[Pipeline] ▶  Starting TevaGuard 24/7 Intelligence Pipeline")
        logger.info(f"[Pipeline]    Modules: {len(PIPELINE_MODULES)} | Max per module: 1 hour")
        logger.info("=" * 60)

        for idx, (lock_name, label, func) in enumerate(PIPELINE_MODULES, start=1):
            logger.info(f"[Pipeline] [{idx}/{len(PIPELINE_MODULES)}] Starting: {label}")
            module_start = time.time()

            # We still keep individual locks for safety, though master lock makes them redundant for single workers
            with task_lock(lock_name, expire=TASK_MAX_SECONDS + 120) as acquired:
                if not acquired:
                    logger.info(f"[Pipeline] [{idx}/{len(PIPELINE_MODULES)}] Skipped '{label}': lock held.")
                    continue

                try:
                    with task_timeout(TASK_MAX_SECONDS, label):
                        func()
                    elapsed = time.time() - module_start
                    logger.info(f"[Pipeline] [{idx}/{len(PIPELINE_MODULES)}] Completed '{label}' in {elapsed:.0f}s ✅")
                except Exception as e:
                    elapsed = time.time() - module_start
                    logger.error(f"[Pipeline] [{idx}/{len(PIPELINE_MODULES)}] '{label}' failed after {elapsed:.0f}s: {e} ❌")

        total = time.time() - pipeline_start
        logger.info("=" * 60)
        logger.info(f"[Pipeline] ✅ Continuous run finished in {total:.0f}s total.")
        logger.info("[Pipeline]    Ready for next cycle.")
        logger.info("=" * 60)
        return "Pipeline completed"


# ── MAINTENANCE TASKS (separate schedule, not part of the pipeline) ────────────

@app.task(name="tasks.celery_tasks.task_cleanup_alerts")
def task_cleanup_alerts():
    with task_lock("cleanup") as acquired:
        if not acquired:
            return "Skipped"
        logger.info("[Maintenance] Starting Alert Cleanup")
        archive_and_cleanup_alerts()
        return "Completed"


@app.task(name="tasks.celery_tasks.task_auto_partition")
def task_auto_partition():
    with task_lock("partition") as acquired:
        if not acquired:
            return "Skipped"
        logger.info("[Maintenance] Starting Auto-Partition Manager")
        ensure_next_quarter_partition()
        return "Completed"


@app.task(name="tasks.celery_tasks.task_daily_broadcast")
def task_daily_broadcast():
    """
    Daily summary broadcast task. Runs every day at 4 PM (16:00 UTC).
    Gathers all alerts from the last 24h and sends batched emails to staff.
    """
    db = SessionLocal()
    try:
        # 1. Find all alerts created in the last 24 hours
        yesterday = datetime.now() - timedelta(days=1)
        new_alerts = db.query(Alert).filter(Alert.created_at >= yesterday).all()
        
        if not new_alerts:
            logger.info("[Broadcast] No new alerts to broadcast today.")
            return "No alerts"

        # 2. Group alerts by country and type
        # { country_id: { type: count } }
        grouped = {}
        for alert in new_alerts:
            cid = alert.country_id
            if cid not in grouped: grouped[cid] = {}
            atype = alert.type
            grouped[cid][atype] = grouped[cid].get(atype, 0) + 1

        # 3. Get all countries for names
        countries_objs = db.query(Country).all()
        country_names = {}
        for c in countries_objs:
            name = c.name
            if isinstance(name, dict):
                name = name.get('en', 'Unknown')
            elif isinstance(name, str) and name.startswith('{'):
                try:
                    import json
                    name = json.loads(name).get('en', 'Unknown')
                except: pass
            country_names[c.id] = str(name)

        # 4. Get all recipients (Admins and Investigators)
        recipients = db.query(User).filter(User.role.in_(["admin", "investigator"]), User.is_approved == True).all()

        sent_count = 0
        for user in recipients:
            user_alerts = {}
            if user.role == "admin":
                # Admins get everything
                for cid, types in grouped.items():
                    cname = country_names.get(cid, f"Unknown Territory (ID: {cid})")
                    user_alerts[cname] = types
            else:
                # Investigators only get their country
                if user.country_id in grouped:
                    cname = country_names.get(user.country_id, "Assigned Country")
                    user_alerts[cname] = grouped[user.country_id]
            
            if user_alerts:
                dispatch_daily_summary(db, user, user_alerts)
                sent_count += 1
                
        logger.info(f"[Broadcast] Successfully dispatched daily summaries to {sent_count} personnel.")
        return f"Broadcasted to {sent_count} users"
    except Exception as e:
        logger.error(f"[Broadcast] Failed to dispatch daily summaries: {e}")
        return f"Error: {e}"
    finally:
        db.close()
