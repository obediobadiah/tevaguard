"""
TEVAGUARD — Background Task Scheduler

CLARIFICATION:
This platform uses a Dual-Architecture for task scheduling:

1. Task Definitions (tasks/*.py):
   The "Brain" of the platform. Each script (e.g. fetch_gfw_alerts.py) contains 
   the logic to fetch and process data. These are now designed to be imported 
   as functions for reliability.

2. Universal Pipeline (tasks/run_complete_pipeline.py):
   The "Orchestrator". A single entry point that runs all tasks in sequence.
   This is ideal for manual runs or daily full-system updates.

3. Background Scheduler (this file):
   The "Heartbeat". This file can run in two modes:
   - APScheduler (Default): Lightweight, runs inside the FastAPI process. 
     Best for development and small deployments.
   - Celery (Production): Robust, distributed task queue. 
     Uses Redis as a broker and runs in separate worker processes.
     (See celery_app.py for Celery configuration)

RECOMMENDED STRUCTURE:
In production, stop using this internal scheduler and start the Celery Worker & Beat:
   $ celery -A celery_app worker --loglevel=info
   $ celery -A celery_app beat --loglevel=info
"""

import logging
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from dotenv import load_dotenv

# Import the orchestrator and individual tasks
from tasks.run_complete_pipeline import main as run_universal_pipeline
from tasks.fetch_gfw_alerts import fetch_gfw_deforestation_alerts
from tasks.fetch_nasa_firms import fetch_and_process_fires
from tasks.fetch_inland_fishing_risk import fetch_inland_fishing_alerts
from tasks.fetch_mining_alerts import process_mining_threats

logger = logging.getLogger(__name__)

# Global scheduler instance for APScheduler mode
scheduler = None

def init_scheduler():
    """
    Initialize and start the internal APScheduler.
    Use this for simple local deployments where Redis/Celery is not desired.
    """
    global scheduler
    
    if scheduler is not None:
        return scheduler
    
    load_dotenv()
    
    # We use BackgroundScheduler so it doesn't block the main thread
    scheduler = BackgroundScheduler(daemon=True)
    
    # ---------------------------------------------------------
    # SCHEDULING DEFINITIONS (Internal Mode)
    # ---------------------------------------------------------
    
    # Complete Pipeline (Every 12 hours) - Runs everything
    scheduler.add_job(
        func=run_universal_pipeline,
        trigger=CronTrigger(hour="*/12"),
        id="universal_pipeline",
        name="Universal Data Pipeline (GEE + All Alerts)",
        replace_existing=True,
    )
    
    # Individual High-Priority Checks
    scheduler.add_job(
        func=fetch_and_process_fires,
        kwargs={"map_key": "MODIS_SP", "min_confidence": 50}, # NASA FIRMS
        trigger=CronTrigger(hour="*/4"),
        id="fire_detection",
        name="NASA FIRMS Fire Detection",
        replace_existing=True,
    )

    scheduler.add_job(
        func=fetch_gfw_deforestation_alerts,
        trigger=CronTrigger(hour="*/6"),
        id="deforestation",
        name="GFW Deforestation Scan",
        replace_existing=True,
    )

    try:
        scheduler.start()
        logger.info("🚀 Internal APScheduler started (Local Mode)")
    except Exception as e:
        logger.error(f"Failed to start internal scheduler: {e}")
    
    return scheduler

def stop_scheduler():
    """Gracefully shut down the internal scheduler."""
    global scheduler
    if scheduler is not None:
        scheduler.shutdown()
        logger.info("✅ Internal scheduler stopped")
        scheduler = None

def get_scheduled_jobs():
    """Returns list of jobs for the internal scheduler monitoring."""
    if scheduler is None:
        return []
    
    jobs_info = []
    for job in scheduler.get_jobs():
        jobs_info.append({
            "id": job.id,
            "name": job.name,
            "next_run_time": job.next_run_time.isoformat() if job.next_run_time else None,
            "trigger": str(job.trigger),
        })
    return jobs_info
