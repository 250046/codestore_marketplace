import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.middleware.sessions import SessionMiddleware
from app.api import auth, users, cart, products
from app.api.v1 import router as v1_router
from app.core.config import settings
from app.database import engine, Base
# Import all models to ensure they're registered with SQLAlchemy
from app.models import (
    User, Supplier, Product, Category, CartItem,
    Order, OrderItem, Banner, Service, MenuItem, AdminUser
)

# Create database tables
Base.metadata.create_all(bind=engine)

# Ensure uploads directory exists before mounting StaticFiles
os.makedirs("static/uploads", exist_ok=True)

app = FastAPI(
    title="Safia Marketplace API",
    description="Backend API for Safia Marketplace",
    version="1.0.0"
)

# Session middleware (required for OAuth state during the redirect dance).
# In production (HTTPS), mark the cookie Secure so browsers will send it.
is_production = settings.ENVIRONMENT.lower() == "production"
app.add_middleware(
    SessionMiddleware,
    secret_key=settings.SECRET_KEY,
    https_only=is_production,
    same_site="lax",
)

# CORS configuration
cors_origins = [origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()]
# In dev, also accept the admin panel origin even if it's not listed.
if not is_production and "http://localhost:5174" not in cors_origins:
    cors_origins.append("http://localhost:5174")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

# Mount static files for image uploads
app.mount("/static", StaticFiles(directory="static"), name="static")

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(cart.router, prefix="/api/cart", tags=["Cart"])
app.include_router(products.router, prefix="/api/products", tags=["Products"])

# Include v1 API (admin and public endpoints)
app.include_router(v1_router, prefix="/api/v1")

@app.get("/")
async def root():
    return {
        "message": "Safia Marketplace API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
