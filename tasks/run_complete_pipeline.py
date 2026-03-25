#!/usr/bin/env python3
"""
TEVAGUARD — Complete Inland Fishing Detection Pipeline
Orchestrates the entire workflow in one command:
  1. Export satellite data from Google Earth Engine
  2. Process with risk calculation
  3. Create alerts in database

USAGE:
  python run_complete_pipeline.py
"""

import sys
import subprocess
import logging
from pathlib import Path
from datetime import datetime

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s — %(levelname)s — %(message)s'
)
logger = logging.getLogger(__name__)

# Get project root
PROJECT_ROOT = Path(__file__).parent

def run_command(command, description):
    """Run a Python script and return success status."""
    logger.info(f"🔄 {description}...")
    try:
        result = subprocess.run(
            [sys.executable] + command,
            cwd=PROJECT_ROOT,
            capture_output=False,
            text=True,
            timeout=600  # 10 minute timeout per task
        )
        if result.returncode == 0:
            logger.info(f"✅ {description} — COMPLETED")
            return True
        else:
            logger.error(f"❌ {description} — FAILED")
            return False
    except subprocess.TimeoutExpired:
        logger.error(f"❌ {description} — TIMEOUT (>10 minutes)")
        return False
    except Exception as e:
        logger.error(f"❌ {description} — ERROR: {e}")
        return False

def main():
    """Run the complete pipeline."""
    logger.info("=" * 80)
    logger.info("🚀 TEVAGUARD — COMPLETE INLAND FISHING DETECTION PIPELINE")
    logger.info("=" * 80)
    
    start_time = datetime.now()
    
    # Step 1: Export satellite data from Google Earth Engine
    success_1 = run_command(
        ['gee_local_export.py'],
        'Step 1: Exporting satellite data from Google Earth Engine'
    )
    
    if not success_1:
        logger.warning("⚠️ GEE export failed. Continuing with cached data or synthetic data...")
    
    # Step 2: Run risk calculation pipeline
    success_2 = run_command(
        ['fetch_inland_fishing_risk.py'],
        'Step 2: Processing detections and creating alerts'
    )

    if not success_2:
        logger.warning("⚠️ Risk calculation failed. Continuing with cached data or synthetic data...")
    
    
    # Summary
    logger.info("=" * 80)
    duration = datetime.now() - start_time
    
    if success_1 and success_2:
        logger.info("✅ PIPELINE COMPLETED SUCCESSFULLY")
        logger.info(f"   Total time: {duration}")
        logger.info("")
        logger.info("📊 NEXT STEPS:")
        logger.info("   1. View alerts via API:")
        logger.info("      curl http://localhost:8080/api/alerts?type=inland_fishing_risk")
        logger.info("")
        logger.info("   2. Start monitoring server:")
        logger.info("      python main.py")
        logger.info("")
        logger.info("   3. Check database:")
        logger.info("      SELECT * FROM alerts WHERE type='inland_fishing_risk';")
        return 0
    else:
        logger.error("❌ PIPELINE FAILED")
        logger.error(f"   GEE export: {'✅' if success_1 else '❌'}")
        # logger.error(f"   Risk processing: {'✅' if success_2 else '❌'}")
        logger.error(f"   Total time: {duration}")
        return 1

if __name__ == '__main__':
    sys.exit(main())
