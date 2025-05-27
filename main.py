from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import database and models
from db.database import engine, Base
from models.user.user import User, UserPreference
from models.alert.alert import Alert
from models.ecosystem.protected_area import ProtectedArea

# Import routers
from routers.auth.auth import router as auth_router
from routers.alert.alert import router as alert_router
from routers.ecosystem.protected_area import router as protected_area_router
from routers.map.map import router as map_router
from routers.report.report import router as report_router

# Create database tables
Base.metadata.create_all(bind=engine)

# Initialize FastAPI app
app = FastAPI(
    title="TevaGuard API",
    description="API for TevaGuard - Defending Nature Through Open Data",
    version="0.1.0"
)

# Configure CORS
origins = [
    "http://localhost",
    "http://localhost:3000",
    "http://localhost:8000",
    "http://localhost:8080",
    "https://tevaguard.org"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Include routers
app.include_router(auth_router)
app.include_router(alert_router)
app.include_router(protected_area_router)
app.include_router(map_router)
app.include_router(report_router)

# Health check endpoint
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "TevaGuard API is running"}

# Root API endpoint
@app.get("/api")
async def api_root():
    return {
        "message": "Welcome to TevaGuard API",
        "version": "0.1.0",
        "documentation": "/docs"
    }

# Serve the React app for all other routes
@app.get("/{full_path:path}")
async def serve_app(full_path: str):
    # Serve the index.html for any route not matched above
    index_path = os.path.join("static", "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    else:
        # During development, before the frontend is built
        return {"message": "Frontend not built yet. Please run 'npm run build' in the frontend directory."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8080, reload=True) 