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
