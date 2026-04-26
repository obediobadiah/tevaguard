from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
import os
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from dotenv import load_dotenv

# Redis Cache
try:
    from fastapi_cache import FastAPICache
    from fastapi_cache.backends.redis import RedisBackend
    from fastapi_cache.backends.inmemory import InMemoryBackend
    import redis.asyncio as aioredis
    CACHE_ENABLED = True
except ImportError:
    CACHE_ENABLED = False

# Load environment variables
load_dotenv()

# Set up logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Import database and models
from db.database import engine, Base
from models.user.user import User, UserPreference
from models.alert.alert import Alert
from models.ecosystem.protected_area import ProtectedArea
from models.report.report import Report
from models.geography import Country, Province, FishingZone, MiningZone, PollutionZone
from models.education.story import EducationStory
from models.assistant import AssistantConversation, AssistantMessage

# Import routers
from routers.auth.auth import router as auth_router
from routers.user.user import router as user_router
from routers.alert.alert import router as alert_router
from routers.ecosystem.protected_area import router as protected_area_router
from routers.map.map import router as map_router
from routers.report.report import router as report_router
from routers.dashboard.dashboard import router as dashboard_router
from routers.geography import router as geography_router
from routers.education.education import router as education_router

# Import scheduler
from utils.scheduler import init_scheduler, stop_scheduler, get_scheduled_jobs

# Create database tables
Base.metadata.create_all(bind=engine)

# ==============================================================================
# STARTUP AND SHUTDOWN EVENTS
# ==============================================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage application lifecycle (startup/shutdown)."""
    # Startup
    logger.info("TEVAGUARD API Starting...")
    logger.info("💡 Pro-Tip: Run 'celery -A celery_app worker' for high-performance task queues.")

    # Initialise Redis cache (graceful fallback to in-memory if Redis is down)
    if CACHE_ENABLED:
        redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
        try:
            redis_client = aioredis.from_url(redis_url, encoding="utf8", decode_responses=True)
            await redis_client.ping()  # confirm connection
            FastAPICache.init(RedisBackend(redis_client), prefix="tevaguard-cache")
            logger.info("Redis cache initialised at %s", redis_url)
        except Exception as e:
            logger.warning("Redis unavailable (%s) - falling back to in-memory cache", e)
            FastAPICache.init(InMemoryBackend(), prefix="tevaguard-cache")

    # Start Internal Scheduler (Fallback/Local mode)
    init_scheduler()
    
    yield
    
    # Shutdown
    logger.info("TEVAGUARD API Shutting down...")
    stop_scheduler()

# Initialize FastAPI app with lifespan
app = FastAPI(
    title="TevaGuard API",
    description="API for TevaGuard - Defending Nature Through Open Data",
    version="0.1.0",
    lifespan=lifespan
)

# Configure CORS
origins = [
    "http://localhost",
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
    "http://0.0.0.0:3000",
    "http://localhost:8000",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://0.0.0.0:8080",
    "https://tevaguard.org"
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static assets (JS, CSS) from the nested static directory
# React builds usually put them in build/static, and we've named the build folder 'static'
static_assets_path = os.path.join("static", "static")
if os.path.exists(static_assets_path):
    app.mount("/static", StaticFiles(directory=static_assets_path), name="static")

# Include routers
app.include_router(auth_router)
app.include_router(user_router)
app.include_router(alert_router)
app.include_router(protected_area_router)
app.include_router(map_router)
app.include_router(report_router)
app.include_router(dashboard_router)
app.include_router(geography_router)
app.include_router(education_router)

# Health check endpoint
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "TevaGuard API is running"}

# ==============================================================================
# API ENDPOINTS
# ==============================================================================

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "TevaGuard API is running"}

@app.get("/api")
async def api_root():
    return {
        "message": "Welcome to TevaGuard API",
        "version": "0.1.0",
        "documentation": "/docs"
    }

# ==============================================================================
# SCHEDULER MONITORING ENDPOINTS
# ==============================================================================

@app.get("/api/scheduler/jobs")
async def get_jobs():
    """Get list of currently scheduled background tasks."""
    jobs = get_scheduled_jobs()
    return {
        "status": "active",
        "total_jobs": len(jobs),
        "jobs": jobs,
        "monitoring": {
            "deforestation": "GFW Alerts (every 6h)",
            "fires": "NASA FIRMS (every 4h)",
            "inland_fishing": "Sentinel-1/2 (every 8h)",
            "mining": "Sentinel-2 (every 12h)",
        }
    }

@app.get("/api/scheduler/status")
async def scheduler_status():
    """Get scheduler health status."""
    try:
        jobs = get_scheduled_jobs()
        return {
            "status": "healthy",
            "active_jobs": len(jobs),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e),
        }

# Serve the React app and other static files
@app.get("/{full_path:path}")
async def serve_app(full_path: str):
    # Prevent SPA fallback from capturing API routes
    if full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API route not found")
    
    # 1. If the path is empty (root), serve index.html
    if not full_path:
        index_path = os.path.join("static", "index.html")
        if os.path.exists(index_path):
            return FileResponse(index_path)
    
    # 2. Check if the file exists in the 'static' directory
    # This covers favicon.ico, manifest.json, and the 'images' folder
    file_path = os.path.join("static", full_path)
    if os.path.exists(file_path) and os.path.isfile(file_path):
        return FileResponse(file_path)
    
    # 3. If it looks like a file but doesn't exist, return 404
    if "." in full_path.split("/")[-1]:
        return HTTPException(status_code=404, detail="File not found")
        
    # 4. Otherwise, fallback to index.html for SPA routing
    index_path = os.path.join("static", "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    else:
        return {"message": "Frontend not built yet. Please run 'npm run build' in the frontend directory."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8080, reload=True) 