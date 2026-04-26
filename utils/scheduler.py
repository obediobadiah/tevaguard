"""
TEVAGUARD — Background Task Scheduler

CLARIFICATION:
This platform uses a Dual-Architecture for task scheduling:

1. Task Definitions (tasks/*.py):
   The "Brain" of the platform. Each script (e.g. fetch_gfw_alerts.py) contains 
   the logic to fetch and process data.

2. Universal Pipeline (tasks/run_complete_pipeline.py):
   The "Orchestrator". A single entry point that runs all tasks in sequence.
   This is ideal for manual runs or triggered updates.

3. Background Scheduler (this file):
   The "Heartbeat". 
   - Celery (Production): Robust, distributed task queue. 
     Uses Redis as a broker and runs in separate worker processes.
     (See celery_app.py for Celery configuration)
   - Local/Manual Mode: The internal APScheduler is disabled to prevent 
     unexpected background activity during development.
"""

import logging

logger = logging.getLogger(__name__)

# Global scheduler instance (Disabled by default)
scheduler = None

def init_scheduler():
    """
    Initialize and start the internal APScheduler.
    DEPRECATED: Background tasks now run exclusively via Celery in production.
    In local development, tasks should be executed manually to ensure visibility.
    """
    logger.info("📡 Background Scheduler: Internal mode is DISABLED. Tasks must be run via Celery or manually.")
    return None

def stop_scheduler():
    """Gracefully shut down the internal scheduler."""
    pass

def get_scheduled_jobs():
    """Returns list of jobs for the internal scheduler monitoring."""
    return []
