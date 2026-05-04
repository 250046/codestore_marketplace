from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel

from app.database import get_db
from app.models import Service

router = APIRouter()


class ServicePublicResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str]
    icon: Optional[str]
    price: Optional[float]
    price_type: str
    is_free: bool
    features: Optional[List[str]]
    delivery_time: Optional[str]
    sort_order: int

    class Config:
        from_attributes = True


@router.get("/", response_model=List[ServicePublicResponse])
async def list_services(
    db: Session = Depends(get_db)
):
    """List active services"""
    services = db.query(Service).filter(
        Service.is_active == True
    ).order_by(Service.sort_order).all()
    return services


@router.get("/{slug}", response_model=ServicePublicResponse)
async def get_service_by_slug(
    slug: str,
    db: Session = Depends(get_db)
):
    """Get service by slug"""
    service = db.query(Service).filter(
        Service.slug == slug,
        Service.is_active == True
    ).first()

    if not service:
        raise HTTPException(status_code=404, detail="Service not found")

    return service
