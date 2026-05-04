from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel
import re

from app.database import get_db
from app.models import Supplier, User, Product
from app.api.v1.admin.auth import get_current_admin_user
from app.core.upload import save_upload_file, delete_file

router = APIRouter()


class SupplierCreate(BaseModel):
    user_id: int
    company_name: str
    slug: str
    description: Optional[str] = None
    logo_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    contact_email: str
    contact_phone: Optional[str] = None
    address: Optional[str] = None
    location: Optional[str] = None
    business_license: Optional[str] = None
    tax_id: Optional[str] = None
    industries: Optional[List[str]] = None
    certifications: Optional[List[str]] = None
    is_verified: bool = False
    is_active: bool = True


class SupplierUpdate(BaseModel):
    company_name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    address: Optional[str] = None
    location: Optional[str] = None
    business_license: Optional[str] = None
    tax_id: Optional[str] = None
    industries: Optional[List[str]] = None
    certifications: Optional[List[str]] = None
    is_verified: Optional[bool] = None
    is_active: Optional[bool] = None


class SupplierResponse(BaseModel):
    id: int
    user_id: int
    company_name: str
    slug: str
    description: Optional[str]
    logo_url: Optional[str]
    cover_image_url: Optional[str]
    contact_email: str
    contact_phone: Optional[str]
    address: Optional[str]
    location: Optional[str]
    business_license: Optional[str]
    tax_id: Optional[str]
    industries: Optional[List[str]]
    certifications: Optional[List[str]]
    is_verified: bool
    is_active: bool
    total_products: int
    total_orders: int
    rating_average: float
    rating_count: int

    class Config:
        from_attributes = True


class SupplierWithUser(SupplierResponse):
    user_email: Optional[str] = None
    user_name: Optional[str] = None


@router.get("/", response_model=List[SupplierResponse])
async def list_suppliers(
    is_active: Optional[bool] = None,
    is_verified: Optional[bool] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """List all suppliers"""
    query = db.query(Supplier)

    if is_active is not None:
        query = query.filter(Supplier.is_active == is_active)
    if is_verified is not None:
        query = query.filter(Supplier.is_verified == is_verified)
    if search:
        query = query.filter(Supplier.company_name.ilike(f"%{search}%"))

    suppliers = query.order_by(Supplier.created_at.desc()).all()
    return suppliers


@router.get("/{supplier_id}", response_model=SupplierWithUser)
async def get_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Get supplier by ID with user info"""
    supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    # Get user info
    user = db.query(User).filter(User.id == supplier.user_id).first()

    response = SupplierWithUser.model_validate(supplier)
    if user:
        response.user_email = user.email
        response.user_name = user.full_name

    return response


@router.post("/", response_model=SupplierResponse)
async def create_supplier(
    supplier: SupplierCreate,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Create a new supplier"""
    # Check if user exists
    user = db.query(User).filter(User.id == supplier.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Check if user already has a supplier profile
    existing = db.query(Supplier).filter(Supplier.user_id == supplier.user_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="User already has a supplier profile")

    # Check if slug already exists
    existing_slug = db.query(Supplier).filter(Supplier.slug == supplier.slug).first()
    if existing_slug:
        raise HTTPException(status_code=400, detail="Supplier with this slug already exists")

    # Update user role to supplier
    user.role = "supplier"

    db_supplier = Supplier(**supplier.model_dump())
    db.add(db_supplier)
    db.commit()
    db.refresh(db_supplier)
    return db_supplier


@router.post("/with-images", response_model=SupplierResponse)
async def create_supplier_with_images(
    user_id: int = Form(...),
    company_name: str = Form(...),
    slug: str = Form(...),
    description: Optional[str] = Form(None),
    contact_email: str = Form(...),
    contact_phone: Optional[str] = Form(None),
    address: Optional[str] = Form(None),
    location: Optional[str] = Form(None),
    business_license: Optional[str] = Form(None),
    tax_id: Optional[str] = Form(None),
    is_verified: bool = Form(False),
    is_active: bool = Form(True),
    logo: Optional[UploadFile] = File(None),
    cover_image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Create a new supplier with image uploads"""
    # Check if user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Check if user already has a supplier profile
    existing = db.query(Supplier).filter(Supplier.user_id == user_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="User already has a supplier profile")

    # Upload images
    logo_url = None
    cover_image_url = None
    if logo:
        logo_url = await save_upload_file(logo, "suppliers")
    if cover_image:
        cover_image_url = await save_upload_file(cover_image, "suppliers")

    # Update user role to supplier
    user.role = "supplier"

    db_supplier = Supplier(
        user_id=user_id,
        company_name=company_name,
        slug=slug,
        description=description,
        logo_url=logo_url,
        cover_image_url=cover_image_url,
        contact_email=contact_email,
        contact_phone=contact_phone,
        address=address,
        location=location,
        business_license=business_license,
        tax_id=tax_id,
        is_verified=is_verified,
        is_active=is_active
    )
    db.add(db_supplier)
    db.commit()
    db.refresh(db_supplier)
    return db_supplier


@router.put("/{supplier_id}", response_model=SupplierResponse)
async def update_supplier(
    supplier_id: int,
    supplier: SupplierUpdate,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Update a supplier"""
    db_supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()
    if not db_supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    # Check slug uniqueness if being updated
    if supplier.slug and supplier.slug != db_supplier.slug:
        existing = db.query(Supplier).filter(Supplier.slug == supplier.slug).first()
        if existing:
            raise HTTPException(status_code=400, detail="Supplier with this slug already exists")

    update_data = supplier.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_supplier, key, value)

    db.commit()
    db.refresh(db_supplier)
    return db_supplier


@router.delete("/{supplier_id}")
async def delete_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Delete a supplier"""
    db_supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()
    if not db_supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    # Reset user role to 'user'
    user = db.query(User).filter(User.id == db_supplier.user_id).first()
    if user:
        user.role = "user"

    # Delete associated images
    if db_supplier.logo_url:
        delete_file(db_supplier.logo_url)
    if db_supplier.cover_image_url:
        delete_file(db_supplier.cover_image_url)

    db.delete(db_supplier)
    db.commit()
    return {"message": "Supplier deleted successfully"}


@router.patch("/{supplier_id}/verify")
async def toggle_verified(
    supplier_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Toggle supplier verified status"""
    db_supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()
    if not db_supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    db_supplier.is_verified = not db_supplier.is_verified
    db.commit()
    return {"is_verified": db_supplier.is_verified}


@router.patch("/{supplier_id}/active")
async def toggle_active(
    supplier_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Toggle supplier active status"""
    db_supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()
    if not db_supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    db_supplier.is_active = not db_supplier.is_active
    db.commit()
    return {"is_active": db_supplier.is_active}


@router.get("/{supplier_id}/products")
async def get_supplier_products(
    supplier_id: int,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Get all products for a supplier"""
    db_supplier = db.query(Supplier).filter(Supplier.id == supplier_id).first()
    if not db_supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    products = db.query(Product).filter(
        Product.supplier_id == supplier_id
    ).offset(skip).limit(limit).all()

    return products


@router.get("/users/available")
async def get_available_users(
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Get users who don't have a supplier profile yet"""
    # Get all user IDs that have supplier profiles
    supplier_user_ids = db.query(Supplier.user_id).all()
    supplier_user_ids = [uid[0] for uid in supplier_user_ids]

    query = db.query(User).filter(
        User.role == "user",
        ~User.id.in_(supplier_user_ids) if supplier_user_ids else True
    )

    if search:
        query = query.filter(
            (User.email.ilike(f"%{search}%")) | (User.full_name.ilike(f"%{search}%"))
        )

    users = query.limit(50).all()
    return [{"id": u.id, "email": u.email, "full_name": u.full_name} for u in users]
