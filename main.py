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
from models.report.report import Report

# Import routers
from routers.auth.auth import router as auth_router
from routers.alert.alert import router as alert_router
from routers.ecosystem.protected_area import router as protected_area_router
from routers.map.map import router as map_router
from routers.report.report import router as report_router
from routers.dashboard.dashboard import router as dashboard_router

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
app.include_router(alert_router)
app.include_router(protected_area_router)
app.include_router(map_router)
app.include_router(report_router)
app.include_router(dashboard_router)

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