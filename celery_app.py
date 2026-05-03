import os
from celery import Celery
from celery.schedules import crontab
from dotenv import load_dotenv

load_dotenv()

# Configure Redis as the broker and backend
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

app = Celery(
    "tevaguard",
    broker=REDIS_URL,
    backend=REDIS_URL,
    include=[
        "tasks.celery_tasks",
    ]
)

# Optional configuration
app.conf.update(
    result_expires=3600,
    timezone="UTC",
    enable_utc=True,
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    # Prevent old-style retry warnings on startup
    broker_connection_retry_on_startup=True,
    # Workers handle one task at a time — no concurrent pipeline modules
    worker_concurrency=1,
    task_acks_late=True,
)

# ── Celery Beat Schedule ───────────────────────────────────────────────────────
#
# ARCHITECTURE:
#   • A single pipeline task runs ALL intelligence modules sequentially.
#   • Each module is capped at 1 hour. If it finishes sooner, the next starts.
#   • After all modules finish, Beat enforces the 12-hour cooldown automatically.
#   • Maintenance tasks (cleanup, partition) run independently on the 1st of each month.
#
# Pipeline order: Inland Fishing → GFW Deforestation → NASA Fires →
#                 Maritime Fishing → Mining → Pollution
# ──────────────────────────────────────────────────────────────────────────────
app.conf.beat_schedule = {
    # Master intelligence pipeline — continuous operation (check every 5 mins)
    "intelligence-pipeline-continuous": {
        "task": "tasks.celery_tasks.task_run_pipeline",
        "schedule": crontab(minute="*/5"),
    },
    # Monthly maintenance — 1st of every month
    "cleanup-alerts-monthly": {
        "task": "tasks.celery_tasks.task_cleanup_alerts",
        "schedule": crontab(0, 2, day_of_month="1"),  # 02:00 UTC
    },
    "auto-partition-monthly": {
        "task": "tasks.celery_tasks.task_auto_partition",
        "schedule": crontab(0, 1, day_of_month="1"),  # 01:00 UTC
    },
}

if __name__ == "__main__":
    app.start()
