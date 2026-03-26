#!/usr/bin/env python3
"""
TEVAGUARD — Universal Intelligence Pipeline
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

import sys
import subprocess
import logging
from pathlib import Path
from datetime import datetime

# Setup logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s — %(levelname)s — %(message)s"
)
logger = logging.getLogger(__name__)

# Get project root
TASKS_DIR = Path(__file__).parent


def run_command(command, description):
    """Run a Python script and return success status."""
    logger.info(f"🔄 {description}...")
    try:
        # We use TASKS_DIR as the CWD to ensure relative paths inside scripts work correctly
        result = subprocess.run(
            [sys.executable] + command,
            cwd=TASKS_DIR,
            capture_output=False,
            text=True,
            timeout=900,  # 15 minute timeout per task
        )
        if result.returncode == 0:
            logger.info(f"✅ {description} — COMPLETED")
            return True
        else:
            logger.error(
                f"❌ {description} — FAILED (Return Code: {result.returncode})"
            )
            return False
    except subprocess.TimeoutExpired:
        logger.error(f"❌ {description} — TIMEOUT (>15 minutes)")
        return False
    except Exception as e:
        logger.error(f"❌ {description} — ERROR: {e}")
        return False


def main():
    """Run the universal pipeline."""
    logger.info("=" * 80)
    logger.info("🚀 TEVAGUARD — UNIVERSAL SOVEREIGN INTELLIGENCE PIPELINE")
    logger.info(f"   Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    logger.info("=" * 80)

    start_time = datetime.now()
    results = {}

    # --- 1. SATELLITE EXPORT ---
    results["GEE Export"] = run_command(
        ["gee_local_export.py"], "Step 1: Exporting Inland Satellite Data (GEE)"
    )

    # --- 2. INLAND FISHING ---
    results["Inland Fishing"] = run_command(
        ["fetch_inland_fishing_risk.py"], "Step 2: Harvesting Inland Fishing Risks"
    )

    # --- 3. MARITIME FISHING ---
    # results['Maritime Fishing'] = run_command(
    #     ['fetch_fishing_alerts.py'],
    #     'Step 3: Tracking Maritime Sovereign Violations (GFW)'
    # )

    # --- 4. DEFORESTATION ---
    results["Deforestation"] = run_command(
        ["fetch_gfw_alerts.py"], "Step 4: Detecting Forest Breach Markers (GFW)"
    )

    # --- 5. POLLUTION ---
    results["Pollution"] = run_command(
        ["fetch_pollution_alerts.py"],
        "Step 5: Monitoring Industrial Plumes & Effluents (Sentinel-5P)",
    )

    # --- 6. MINING ---
    results["Mining"] = run_command(
        ["fetch_mining_alerts.py"],
        "Step 6: Identifying Illegal Excavation Pits (Sentinel-2)",
    )

    # --- 7. FIRE ---
    results["Fire Alerts"] = run_command(
        ["fetch_nasa_firms.py"],
        "Step 7: Localizing Active Thermal Anomalies (NASA FIRMS)",
    )

    # --- SUMMARY ---
    logger.info("=" * 80)
    duration = datetime.now() - start_time
    logger.info(f"🏁 PIPELINE RUN COMPLETED IN {duration}")

    failed_tasks = [task for task, success in results.items() if not success]

    if not failed_tasks:
        logger.info("🌟 ALL SYSTEMS NOMINAL — Platform Intelligence is Up to Date")
    else:
        logger.warning(f"⚠️ SOME SYSTEMS OFFLINE: {', '.join(failed_tasks)}")

    logger.info("=" * 80)
    logger.info("📊 DASHBOARD STATUS:")
    logger.info("   1. View Provincial Alerts: Select Province in Sidebar Filter")
    logger.info(
        "   2. Verify DB Stats: SELECT region, count(*) FROM alerts GROUP BY region;"
    )
    logger.info("=" * 80)

    return 0 if not failed_tasks else 1


if __name__ == "__main__":
    sys.exit(main())
