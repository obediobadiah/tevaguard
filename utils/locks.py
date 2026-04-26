import os
import redis
from contextlib import contextmanager
import logging

logger = logging.getLogger(__name__)

# Use the same Redis URL as the rest of the app
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

try:
    redis_client = redis.from_url(REDIS_URL)
except Exception as e:
    logger.error(f"Failed to connect to Redis for locking: {e}")
    redis_client = None

@contextmanager
def task_lock(lock_name, expire=3600):
    """
    Simple Redis-based distributed lock.
    Returns True if lock was acquired, False otherwise.
    """
    if redis_client is None:
        # If Redis is unavailable, we allow the task to run (fail-safe)
        yield True
        return

    # Try to set the lock key if it doesn't exist
    # nx=True: Only set if it doesn't exist
    # ex=expire: Set expiration so it doesn't stay locked forever if process crashes
    lock_id = f"lock:{lock_name}"
    acquired = redis_client.set(lock_id, "locked", nx=True, ex=expire)
    
    try:
        yield acquired
    finally:
        # Only release if we were the ones who acquired it
        if acquired:
            redis_client.delete(lock_id)
