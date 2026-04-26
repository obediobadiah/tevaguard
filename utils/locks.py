import os
import time
import logging
from redis import Redis

logger = logging.getLogger(__name__)

# Configure Redis for locking
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
redis_client = None

try:
    redis_client = Redis.from_url(REDIS_URL, decode_responses=True)
    redis_client.ping()
except Exception as e:
    logger.warning(f"Locks: Redis unavailable for distributed locking ({e}). Falling back to unsecured execution.")
    redis_client = None

def acquire_lock(lock_name, expire_seconds=3600):
    """
    Acquire a distributed lock via Redis to prevent concurrent task execution.
    Returns True if lock acquired, False otherwise.
    """
    if not redis_client:
        return True # Fallback for local dev without Redis
        
    lock_key = f"lock:{lock_name}"
    # SET with NX (Set if Not eXists) and EX (EXpire)
    if redis_client.set(lock_key, "locked", ex=expire_seconds, nx=True):
        return True
    return False

def release_lock(lock_name):
    """Release a distributed lock."""
    if not redis_client:
        return
    lock_key = f"lock:{lock_name}"
    redis_client.delete(lock_key)

class TaskLock:
    """Context manager for distributed locking."""
    def __init__(self, name, expire=3600):
        self.name = name
        self.expire = expire
        self.acquired = False

    def __enter__(self):
        self.acquired = acquire_lock(self.name, self.expire)
        return self.acquired

    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.acquired:
            release_lock(self.name)

def task_lock(name, expire=3600):
    """Helper for context manager usage."""
    return TaskLock(name, expire)
