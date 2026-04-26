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
)

# Celery Beat Schedule
app.conf.beat_schedule = {
    "fetch-gfw-alerts-every-6-hours": {
        "task": "tasks.celery_tasks.task_fetch_gfw_alerts",
        "schedule": crontab(hour="*/6"),
    },
    "fetch-nasa-firms-every-4-hours": {
        "task": "tasks.celery_tasks.task_fetch_nasa_firms",
        "schedule": crontab(hour="*/4"),
    },
    "fetch-inland-fishing-every-8-hours": {
        "task": "tasks.celery_tasks.task_fetch_inland_fishing",
        "schedule": crontab(hour="*/8"),
    },
    "fetch-maritime-fishing-every-6-hours": {
        "task": "tasks.celery_tasks.task_fetch_maritime_fishing",
        "schedule": crontab(hour="*/6"),
    },
    "complete-pipeline-every-12-hours": {
        "task": "tasks.celery_tasks.task_run_complete_pipeline",
        "schedule": crontab(hour="*/12"),
    },
    "mining-threats-every-12-hours": {
        "task": "tasks.celery_tasks.task_fetch_mining_alerts",
        "schedule": crontab(hour="*/12"),
    },
    "pollution-alerts-every-12-hours": {
        "task": "tasks.celery_tasks.task_fetch_pollution_alerts",
        "schedule": crontab(hour="*/12"),
    },
    "cleanup-alerts-monthly": {
        "task": "tasks.celery_tasks.task_cleanup_alerts",
        "schedule": crontab(0, 2, day_of_month="1"),  # 1st of every month at 2:00 AM
    },
    "auto-partition-monthly": {
        "task": "tasks.celery_tasks.task_auto_partition",
        "schedule": crontab(0, 1, day_of_month="1"),  # 1st of every month at 1:00 AM
    },
}

if __name__ == "__main__":
    app.start()
