#!/usr/bin/env python3
"""
TEVAGUARD — Universal Data Pipeline
Orchestrates the entire platform workflow in one command:
  1. Export satellite data from Google Earth Engine (Inland)
  2. Map Inland Fishing Risks
  3. Fetch Maritime Fishing Alerts (Global Fishing Watch)
  4. Fetch Deforestation Alerts (Global Forest Watch)
  5. Fetch Industrial/Mining Pollution (Sentinel-5P)
  6. Fetch Illegal Mining Threats (Sentinel-2)
  7. Fetch Active Fire Alerts (NASA FIRMS)

All alerts are scientifically mapped to DRC provinces using Point-in-Polygon analysis.
"""

import os
import sys
import logging
from pathlib import Path
from datetime import datetime
from dotenv import load_dotenv

# Add parent directory to path so we can import 'tasks' and 'utils' packages
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import the actual processing functions from each task module
from tasks.gee_local_export import main as run_gee_export
from tasks.fetch_gfw_alerts import fetch_gfw_deforestation_alerts
from tasks.fetch_nasa_firms import fetch_and_process_fires
from tasks.fetch_inland_fishing_risk import fetch_inland_fishing_alerts
from tasks.fetch_mining_alerts import process_mining_threats
from tasks.fetch_pollution_alerts import process_pollution_threats
from tasks.fetch_fishing_alerts import fetch_gfw_fishing_alerts
from utils.locks import task_lock

# Setup logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s — %(levelname)s — %(message)s"
)
logger = logging.getLogger(__name__)

# Map function names to lock names used in Celery tasks
LOCK_MAP = {
    "run_gee_export": "gee_export",
    "fetch_gfw_deforestation_alerts": "deforestation",
    "fetch_and_process_fires": "fire_detection",
    "fetch_inland_fishing_alerts": "inland_fishing",
    "fetch_gfw_fishing_alerts": "maritime_fishing",
    "process_mining_threats": "mining",
    "process_pollution_threats": "pollution"
}

def run_step(func, description, *args, **kwargs):
    """Run a task function with locking and return success status."""
    lock_name = LOCK_MAP.get(func.__name__, func.__name__)
    
    with task_lock(lock_name) as acquired:
        if not acquired:
            logger.info(f"⏭️ {description} — SKIPPED (Task already running elsewhere)")
            return True # Consider it successful since work is being done
            
        logger.info(f"🔄 {description}...")
        try:
            func(*args, **kwargs)
            logger.info(f"✅ {description} — COMPLETED")
            return True
        except Exception as e:
            logger.error(f"❌ {description} — ERROR: {e}")
            return False

def main():
    """Run the universal pipeline."""
    load_dotenv()
    
    # NASA FIRMS Key is required for fire alerts
    import os
    firms_key = os.getenv("NASA_FIRMS_API_KEY")

    logger.info("=" * 80)
    logger.info("🚀 TEVAGUARD — UNIVERSAL DATA PIPELINE")
    logger.info(f"   Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    logger.info("=" * 80)

    start_time = datetime.now()
    results = {}

    # --- 0. SATELLITE EXPORT (GEE) ---
    results["GEE Export"] = run_step(
        run_gee_export, "Step 0: Exporting Satellite Imagery (GEE)"
    )

    # --- 1. DEFORESTATION (GFW) ---
    results["Deforestation"] = run_step(
        fetch_gfw_deforestation_alerts, "Step 1: Detecting Forest Loss (GFW GLAD)"
    )

    # --- 2. FIRE ALERTS (NASA FIRMS) ---
    if firms_key:
        results["Fire Alerts"] = run_step(
            fetch_and_process_fires, "Step 2: Checking for Fires (NASA FIRMS)", map_key=firms_key
        )
    else:
        logger.warning("Step 2: NASA FIRMS skipped (API Key missing)")
        results["Fire Alerts"] = False

    # --- 3. INLAND FISHING (Sentinel-1/2) ---
    results["Inland Fishing"] = run_step(
        fetch_inland_fishing_alerts, "Step 3: Checking Lake Fishing Risks"
    )

    # --- 4. MARITIME FISHING (GFW) ---
    results["Maritime Fishing"] = run_step(
        fetch_gfw_fishing_alerts, "Step 4: Tracking Maritime Fishing (GFW)"
    )

    # --- 5. MINING THREATS (Sentinel-2) ---
    results["Mining"] = run_step(
        process_mining_threats, "Step 5: Identifying Illegal Mining"
    )

    # --- 6. POLLUTION (Sentinel-5P) ---
    results["Pollution"] = run_step(
        process_pollution_threats, "Step 6: Monitoring Industrial Pollution"
    )

    # --- SUMMARY ---
    logger.info("=" * 80)
    duration = datetime.now() - start_time
    logger.info(f"🏁 PIPELINE RUN COMPLETED IN {duration}")

    failed_tasks = [task for task, success in results.items() if not success]

    if not failed_tasks:
        logger.info("🌟 ALL SYSTEMS WORKING — TevaGuard is Up to Date")
    else:
        logger.warning(f"⚠️ SOME SYSTEMS OFFLINE: {', '.join(failed_tasks)}")

    logger.info("=" * 80)
    return 0 if not failed_tasks else 1

if __name__ == "__main__":
    sys.exit(main())
