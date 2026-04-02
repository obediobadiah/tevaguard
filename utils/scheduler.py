"""
TEVAGUARD — Background Task Scheduler

Runs all data fetch tasks on a schedule:
- GFW Deforestation Alerts (every 6 hours)
- NASA FIRMS Fire Detections (every 4 hours)
- Inland Fishing Risk Detection (every 8 hours)
- Mining Threat Monitoring (every 12 hours)
- GFW Fishing Alerts (every 6 hours)

Uses APScheduler for reliable background job execution.
"""

import logging
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from dotenv import load_dotenv

logger = logging.getLogger(__name__)

# Global scheduler instance
scheduler = None


def init_scheduler():
    """Initialize and start the background scheduler."""
    global scheduler
    
    if scheduler is not None:
        return scheduler
    
    load_dotenv()
    
    scheduler = BackgroundScheduler(daemon=True)
    
    # ==============================================================================
    # OCEAN SURVEILLANCE — Global Fishing Watch
    # ==============================================================================
    
    try:
        from tasks.fetch_gfw_alerts import fetch_gfw_deforestation_alerts
        
        scheduler.add_job(
            func=fetch_gfw_deforestation_alerts,
            trigger=CronTrigger(hour="*/6"),  # Every 6 hours
            id="gfw_deforestation",
            name="GFW Deforestation Alerts",
            replace_existing=True,
            max_instances=1,
        )
        logger.info("✅ Scheduled: GFW Deforestation (every 6h)")
    except Exception as e:
        logger.error(f"Failed to schedule GFW task: {e}")
    
    # ==============================================================================
    # FIRE MONITORING — NASA FIRMS
    # ==============================================================================
    
    try:
        from tasks.fetch_nasa_firms import fetch_and_process_fires
        
        scheduler.add_job(
            func=fetch_and_process_fires,
            trigger=CronTrigger(hour="*/4"),  # Every 4 hours
            kwargs={"map_key": "MODIS_SP", "min_confidence": 50},
            id="nasa_firms_fires",
            name="NASA FIRMS Fire Detection",
            replace_existing=True,
            max_instances=1,
        )
        logger.info("✅ Scheduled: NASA FIRMS Fires (every 4h)")
    except Exception as e:
        logger.error(f"Failed to schedule NASA FIRMS task: {e}")
    
    # ==============================================================================
    # INLAND FISHING RISK — Sentinel-1 + Sentinel-2
    # ==============================================================================
    
    try:
        from tasks.fetch_inland_fishing_risk import fetch_inland_fishing_alerts
        
        scheduler.add_job(
            func=fetch_inland_fishing_alerts,
            trigger=CronTrigger(hour="*/8"),  # Every 8 hours
            id="inland_fishing_risk",
            name="Inland Fishing Risk Detection",
            replace_existing=True,
            max_instances=1,
        )
        logger.info("✅ Scheduled: Inland Fishing Risk (every 8h)")
    except Exception as e:
        logger.error(f"Failed to schedule inland fishing task: {e}")
    
    # ==============================================================================
    # COMPLETE INLAND FISHING PIPELINE (GEE + Risk Calculation)
    # ==============================================================================
    # This is the full automated pipeline: fetch satellite data → process → create alerts
    # Runs less frequently (every 12 hours) since it's computationally intensive
    
    try:
        def run_complete_inland_pipeline():
            """Run GEE export + risk calculation in one task."""
            import subprocess
            import sys
            from pathlib import Path
            
            logger.info("📡 Starting complete inland fishing pipeline (GEE + Risk)...")
            
            try:
                # Change to project root
                project_root = Path(__file__).parent.parent.parent
                
                # Run the complete pipeline script
                result = subprocess.run(
                    [sys.executable, 'run_complete_pipeline.py'],
                    cwd=project_root,
                    capture_output=True,
                    text=True,
                    timeout=900  # 15 minute timeout
                )
                
                if result.returncode == 0:
                    logger.info("✅ Complete pipeline executed successfully")
                    return True
                else:
                    logger.error(f"Pipeline error:\n{result.stderr}")
                    return False
                    
            except subprocess.TimeoutExpired:
                logger.error("❌ Complete pipeline timed out (>15 minutes)")
                return False
            except Exception as e:
                logger.error(f"❌ Complete pipeline error: {e}")
                return False
        
        scheduler.add_job(
            func=run_complete_inland_pipeline,
            trigger=CronTrigger(hour="*/12"),  # Every 12 hours
            id="complete_inland_pipeline",
            name="Complete Inland Fishing Pipeline (GEE + Risk)",
            replace_existing=True,
            max_instances=1,
        )
        logger.info("✅ Scheduled: Complete Inland Pipeline (every 12h)")
    except Exception as e:
        logger.warning(f"Complete pipeline scheduler not available: {e}")
    
    # ==============================================================================
    # MINING THREATS — Sentinel-2 Multispectral
    # ==============================================================================
    
    try:
        from tasks.fetch_mining_alerts import process_mining_threats
        
        scheduler.add_job(
            func=process_mining_threats,
            trigger=CronTrigger(hour="*/12"),  # Every 12 hours
            id="mining_threats",
            name="Mining Threat Monitoring",
            replace_existing=True,
            max_instances=1,
        )
        logger.info("✅ Scheduled: Mining Threats (every 12h)")
    except Exception as e:
        logger.error(f"Failed to schedule mining task: {e}")
    
    # ==============================================================================
    # POLLUTION MONITORING (if available)
    # ==============================================================================
    
    try:
        from tasks.fetch_pollution_alerts import fetch_pollution_alerts
        
        scheduler.add_job(
            func=fetch_pollution_alerts,
            trigger=CronTrigger(hour="*/12"),  # Every 12 hours
            id="pollution_alerts",
            name="Pollution Monitoring",
            replace_existing=True,
            max_instances=1,
        )
        logger.info("✅ Scheduled: Pollution Monitoring (every 12h)")
    except Exception as e:
        logger.warning(f"Pollution monitoring not configured: {e}")
    
    # ==============================================================================
    # ALERT DATA RETENTION — Auto-Archive Old Alerts (6-Month Policy)
    # ==============================================================================
    
    try:
        from tasks.cleanup_alerts import archive_and_cleanup_alerts
        
        scheduler.add_job(
            func=archive_and_cleanup_alerts,
            trigger=CronTrigger(day=1, hour=2, minute=0),  # 1st of every month at 2:00 AM
            id="cleanup_old_alerts",
            name="Archive & Cleanup Alerts (6-month retention)",
            replace_existing=True,
            max_instances=1,
        )
        logger.info("✅ Scheduled: Alert Cleanup / Data Retention (monthly on 1st at 2am)")
    except Exception as e:
        logger.error(f"Failed to schedule alert cleanup task: {e}")

    # ==============================================================================
    # AUTO PARTITION MANAGER — Creates next quarter's partition on 1st of each month
    # Works perpetually: 2028, 2030, 2040+ without any manual migrations.
    # ==============================================================================

    try:
        from tasks.auto_partition import ensure_next_quarter_partition

        scheduler.add_job(
            func=ensure_next_quarter_partition,
            trigger=CronTrigger(day=1, hour=1, minute=0),  # 1st of month at 1:00 AM
            id="auto_partition_alerts",
            name="Auto-Create Next Quarter Alert Partition",
            replace_existing=True,
            max_instances=1,
        )
        logger.info("✅ Scheduled: Alert Auto-Partition (monthly on 1st at 1am)")
    except Exception as e:
        logger.error(f"Failed to schedule auto-partition task: {e}")

    # ==============================================================================
    # START THE SCHEDULER
    # ==============================================================================
    
    try:
        scheduler.start()
        logger.info(
            f"\n{'='*70}\n"
            f"🚀 TEVAGUARD Background Task Scheduler Started\n"
            f"   Active Jobs: {len(scheduler.get_jobs())}\n"
            f"   Monitoring: Deforestation, Fires, Inland Fishing, Mining\n"
            f"{'='*70}\n"
        )
    except Exception as e:
        logger.error(f"Failed to start scheduler: {e}")
    
    return scheduler


def get_scheduler():
    """Get the active scheduler instance."""
    global scheduler
    if scheduler is None:
        return init_scheduler()
    return scheduler


def stop_scheduler():
    """Gracefully shut down the scheduler."""
    global scheduler
    if scheduler is not None:
        try:
            scheduler.shutdown()
            logger.info("✅ Scheduler shut down gracefully")
            scheduler = None
        except Exception as e:
            logger.error(f"Error shutting down scheduler: {e}")


def get_scheduled_jobs():
    """Return list of all scheduled jobs."""
    sched = get_scheduler()
    if sched is None:
        return []
    
    jobs_info = []
    for job in sched.get_jobs():
        jobs_info.append({
            "id": job.id,
            "name": job.name,
            "next_run_time": job.next_run_time.isoformat() if job.next_run_time else None,
            "trigger": str(job.trigger),
        })
    return jobs_info
