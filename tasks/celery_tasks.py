import logging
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

logger = logging.getLogger(__name__)

@app.task(name="tasks.celery_tasks.task_fetch_maritime_fishing")
def task_fetch_maritime_fishing():
    with task_lock("maritime_fishing") as acquired:
        if not acquired:
            logger.info("Skipping maritime fishing: task already running.")
            return "Skipped"
        logger.info("Celery: Starting GFW Maritime Fishing Alerts fetch")
        fetch_gfw_fishing_alerts()
        return "Completed"

@app.task(name="tasks.celery_tasks.task_fetch_gfw_alerts")
def task_fetch_gfw_alerts():
    with task_lock("deforestation") as acquired:
        if not acquired:
            logger.info("Skipping deforestation: task already running.")
            return "Skipped"
        logger.info("Celery: Starting GFW Deforestation Alerts fetch")
        fetch_gfw_deforestation_alerts()
        return "Completed"

@app.task(name="tasks.celery_tasks.task_fetch_nasa_firms")
def task_fetch_nasa_firms():
    with task_lock("fire_detection") as acquired:
        if not acquired:
            logger.info("Skipping fire detection: task already running.")
            return "Skipped"
        logger.info("Celery: Starting NASA FIRMS Fire Detection fetch")
        fetch_and_process_fires(map_key="MODIS_SP", min_confidence=50)
        return "Completed"

@app.task(name="tasks.celery_tasks.task_fetch_inland_fishing")
def task_fetch_inland_fishing():
    with task_lock("inland_fishing") as acquired:
        if not acquired:
            logger.info("Skipping inland fishing: task already running.")
            return "Skipped"
        
        # Step 1: Ensure fresh satellite data (GEE Export)
        logger.info("Celery: Triggering GEE Export for fresh inland radar data")
        try:
            run_gee_export()
        except Exception as e:
            logger.error(f"GEE Export failed in Celery task: {e}")
            # We continue anyway, as it might fall back to existing/synthetic data
            
        # Step 2: Run the actual risk analysis
        logger.info("Celery: Starting Inland Fishing Risk Detection fetch")
        fetch_inland_fishing_alerts()
        return "Completed"

@app.task(name="tasks.celery_tasks.task_fetch_mining_alerts")
def task_fetch_mining_alerts():
    with task_lock("mining") as acquired:
        if not acquired:
            logger.info("Skipping mining: task already running.")
            return "Skipped"
        logger.info("Celery: Starting Mining Threat Monitoring fetch")
        process_mining_threats()
        return "Completed"

@app.task(name="tasks.celery_tasks.task_fetch_pollution_alerts")
def task_fetch_pollution_alerts():
    with task_lock("pollution") as acquired:
        if not acquired:
            logger.info("Skipping pollution: task already running.")
            return "Skipped"
        logger.info("Celery: Starting Pollution Monitoring fetch")
        try:
            process_pollution_threats()
            return "Completed"
        except Exception as e:
            logger.error(f"Pollution alerts failed: {e}")
            return f"Failed: {e}"

@app.task(name="tasks.celery_tasks.task_cleanup_alerts")
def task_cleanup_alerts():
    with task_lock("cleanup") as acquired:
        if not acquired:
            return "Skipped"
        logger.info("Celery: Starting Alert Cleanup")
        archive_and_cleanup_alerts()
        return "Completed"

@app.task(name="tasks.celery_tasks.task_auto_partition")
def task_auto_partition():
    with task_lock("partition") as acquired:
        if not acquired:
            return "Skipped"
        logger.info("Celery: Starting Auto-Partition Manager")
        ensure_next_quarter_partition()
        return "Completed"
