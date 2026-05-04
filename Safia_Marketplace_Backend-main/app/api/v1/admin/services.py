import re
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel

from app.database import get_db
from app.models import Service
from app.api.v1.admin.auth import get_current_admin_user


def generate_slug(name: str) -> str:
    """Generate URL-friendly slug from name"""
    slug = name.lower().strip()
    slug = re.sub(r'[^\w\s-]', '', slug)
    slug = re.sub(r'[\s_]+', '-', slug)
    slug = re.sub(r'-+', '-', slug)
    return slug.strip('-')

router = APIRouter()


class ServiceCreate(BaseModel):
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    price: Optional[float] = None
    price_type: str = "one_time"
    is_free: bool = False
    features: Optional[List[str]] = None
    delivery_time: Optional[str] = None
    sort_order: int = 0
    is_active: bool = True


class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    price: Optional[float] = None
    price_type: Optional[str] = None
    is_free: Optional[bool] = None
    features: Optional[List[str]] = None
    delivery_time: Optional[str] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None


class ServiceResponse(BaseModel):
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
    is_active: bool

    class Config:
        from_attributes = True


@router.get("/", response_model=List[ServiceResponse])
async def list_services(
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """List all services"""
    query = db.query(Service)

    if is_active is not None:
        query = query.filter(Service.is_active == is_active)

    services = query.order_by(Service.sort_order).all()
    return services


@router.get("/{service_id}", response_model=ServiceResponse)
async def get_service(
    service_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Get service by ID"""
    service = db.query(Service).filter(Service.id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service


@router.post("/", response_model=ServiceResponse)
async def create_service(
    service: ServiceCreate,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Create a new service"""
    data = service.model_dump()

    # Auto-generate slug if not provided
    if not data.get('slug'):
        data['slug'] = generate_slug(service.name)

    # Ensure unique slug
    existing = db.query(Service).filter(Service.slug == data['slug']).first()
    if existing:
        data['slug'] = f"{data['slug']}-{db.query(Service).count() + 1}"

    db_service = Service(**data)
    db.add(db_service)
    db.commit()
    db.refresh(db_service)
    return db_service


@router.put("/{service_id}", response_model=ServiceResponse)
async def update_service(
    service_id: int,
    service: ServiceUpdate,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Update a service"""
    db_service = db.query(Service).filter(Service.id == service_id).first()
    if not db_service:
        raise HTTPException(status_code=404, detail="Service not found")

    # Check slug uniqueness if being updated
    if service.slug and service.slug != db_service.slug:
        existing = db.query(Service).filter(Service.slug == service.slug).first()
        if existing:
            raise HTTPException(status_code=400, detail="Service with this slug already exists")

    update_data = service.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_service, key, value)

    db.commit()
    db.refresh(db_service)
    return db_service


@router.delete("/{service_id}")
async def delete_service(
    service_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Delete a service"""
    db_service = db.query(Service).filter(Service.id == service_id).first()
    if not db_service:
        raise HTTPException(status_code=404, detail="Service not found")

    db.delete(db_service)
    db.commit()
    return {"message": "Service deleted successfully"}


@router.patch("/{service_id}/active")
async def toggle_active(
    service_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Toggle service active status"""
    db_service = db.query(Service).filter(Service.id == service_id).first()
    if not db_service:
        raise HTTPException(status_code=404, detail="Service not found")

    db_service.is_active = not db_service.is_active
    db.commit()
    return {"is_active": db_service.is_active}
