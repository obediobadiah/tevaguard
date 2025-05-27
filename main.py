from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(
    title="TevaGuard API",
    description="API for TevaGuard - Defending Nature Through Open Data",
    version="0.1.0"
)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Health check endpoint
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "TevaGuard API is running"}

# Sample API endpoint for environmental alerts
class EnvironmentalAlert(BaseModel):
    id: Optional[int] = None
    type: str
    location: dict
    severity: str
    description: str
    timestamp: str

@app.get("/api/alerts", response_model=List[EnvironmentalAlert])
async def get_alerts():
    # Placeholder data - in a real app, this would come from a database
    return [
        {
            "id": 1,
            "type": "fire",
            "location": {"lat": -1.6734, "lng": 29.2386},  # Near Goma, DRC
            "severity": "high",
            "description": "Forest fire detected in Virunga National Park",
            "timestamp": "2023-07-15T14:30:00Z"
        },
        {
            "id": 2,
            "type": "deforestation",
            "location": {"lat": -1.7234, "lng": 29.1986},
            "severity": "medium",
            "description": "Logging activity detected at protected forest edge",
            "timestamp": "2023-07-14T09:15:00Z"
        }
    ]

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
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True) 