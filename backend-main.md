from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import uvicorn
import os
from contextlib import asynccontextmanager

from app.core.config import settings
from app.core.database import engine, get_db
from app.models import database as models
from app.routers import images, annotations, auth, nasa_data, users
from app.services.nasa_api import NASAAPIService
from app.services.image_processor import ImageProcessingService


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events for the application."""
    # Startup
    print("🚀 Starting NASA Image Explorer API...")
    
    # Create database tables
    models.Base.metadata.create_all(bind=engine)
    
    # Initialize services
    app.state.nasa_service = NASAAPIService()
    app.state.image_processor = ImageProcessingService()
    
    # Start background tasks
    print("✅ API startup complete!")
    
    yield
    
    # Shutdown
    print("🔄 Shutting down NASA Image Explorer API...")
    print("✅ API shutdown complete!")


# Create FastAPI application
app = FastAPI(
    title="NASA Image Explorer API",
    description="A comprehensive API for exploring NASA's massive image datasets",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_HOSTS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
)

# Security scheme
security = HTTPBearer()

# Mount static files for tile serving
app.mount("/tiles", StaticFiles(directory="tiles"), name="tiles")
app.mount("/static", StaticFiles(directory="static"), name="static")

# Include routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/v1/users", tags=["Users"])
app.include_router(images.router, prefix="/api/v1/images", tags=["Images"])
app.include_router(annotations.router, prefix="/api/v1/annotations", tags=["Annotations"])
app.include_router(nasa_data.router, prefix="/api/v1/nasa", tags=["NASA Data"])


@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "message": "NASA Image Explorer API",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "operational",
        "features": [
            "Gigapixel image serving",
            "Real-time annotations",
            "NASA API integration",
            "AI feature detection",
            "Time-series analysis"
        ]
    }


@app.get("/health")
async def health_check(db: Session = Depends(get_db)):
    """Health check endpoint."""
    try:
        # Test database connection
        db.execute("SELECT 1")
        
        return {
            "status": "healthy",
            "database": "connected",
            "timestamp": "2024-01-01T00:00:00Z"
        }
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Service unavailable: {str(e)}")


@app.get("/api/v1/status")
async def api_status():
    """API status and metrics."""
    return {
        "api_version": "1.0.0",
        "services": {
            "database": "operational",
            "redis": "operational",
            "nasa_api": "operational",
            "image_processor": "operational"
        },
        "metrics": {
            "total_images": 0,  # Would be populated from database
            "total_annotations": 0,
            "active_users": 0,
            "processing_queue": 0
        }
    }


# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler for unhandled errors."""
    return {
        "error": "Internal server error",
        "message": "An unexpected error occurred",
        "detail": str(exc) if settings.DEBUG else "Contact support for assistance"
    }


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True if settings.ENVIRONMENT == "development" else False,
        log_level="info"
    )