from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel

from app.database import get_db
from app.models import Supplier, Product, Category

router = APIRouter()


class SupplierPublicResponse(BaseModel):
    id: int
    company_name: str
    slug: str
    description: Optional[str]
    logo_url: Optional[str]
    cover_image_url: Optional[str]
    location: Optional[str]
    is_verified: bool
    total_products: int
    rating_average: float
    rating_count: int
    industries: Optional[List[str]]

    class Config:
        from_attributes = True


class SupplierDetailResponse(SupplierPublicResponse):
    contact_email: str
    contact_phone: Optional[str]
    address: Optional[str]
    products: List[dict] = []
    categories: List[dict] = []


@router.get("/", response_model=List[SupplierPublicResponse])
async def list_suppliers(
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """List active and verified suppliers"""
    query = db.query(Supplier).filter(
        Supplier.is_active == True
    )

    if search:
        query = query.filter(Supplier.company_name.ilike(f"%{search}%"))

    suppliers = query.order_by(Supplier.company_name).all()
    return suppliers


@router.get("/{slug}", response_model=SupplierDetailResponse)
async def get_supplier_by_slug(
    slug: str,
    db: Session = Depends(get_db)
):
    """Get supplier by slug with products and categories"""
    supplier = db.query(Supplier).filter(
        Supplier.slug == slug,
        Supplier.is_active == True
    ).first()

    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    # Get supplier's products
    products = db.query(Product).filter(
        Product.supplier_id == supplier.id,
        Product.is_active == True
    ).order_by(Product.created_at.desc()).limit(50).all()

    # Get supplier's categories
    categories = db.query(Category).filter(
        Category.supplier_id == supplier.id,
        Category.is_active == True
    ).order_by(Category.sort_order).all()

    response = SupplierDetailResponse.model_validate(supplier)
    response.products = [
        {
            "id": p.id,
            "name": p.name,
            "slug": p.slug,
            "price": p.price,
            "compare_price": p.compare_price,
            "images": p.images,
            "rating_average": p.rating_average,
            "category_id": p.category_id
        }
        for p in products
    ]
    response.categories = [
        {
            "id": c.id,
            "name": c.name,
            "slug": c.slug,
            "image_url": c.image_url,
            "icon": c.icon
        }
        for c in categories
    ]

    return response


@router.get("/{slug}/products")
async def get_supplier_products(
    slug: str,
    skip: int = 0,
    limit: int = 50,
    category_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Get products for a specific supplier"""
    supplier = db.query(Supplier).filter(
        Supplier.slug == slug,
        Supplier.is_active == True
    ).first()

    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    query = db.query(Product).filter(
        Product.supplier_id == supplier.id,
        Product.is_active == True
    )

    if category_id:
        query = query.filter(Product.category_id == category_id)

    products = query.offset(skip).limit(limit).all()

    return [
        {
            "id": p.id,
            "name": p.name,
            "slug": p.slug,
            "price": p.price,
            "compare_price": p.compare_price,
            "images": p.images,
            "rating_average": p.rating_average,
            "category_id": p.category_id
        }
        for p in products
    ]
