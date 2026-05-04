from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel

from app.database import get_db
from app.models import Product

router = APIRouter()


class ProductPublicResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    short_description: Optional[str] = None
    category_id: Optional[int] = None
    supplier_id: Optional[int] = None
    price: float
    compare_price: Optional[float] = None
    currency: str = "UZS"
    images: Optional[List[str]] = None
    features: Optional[List[str]] = None
    website_url: Optional[str] = None
    is_featured: bool = False
    is_active: bool = True
    stock_quantity: int = 0
    delivery_time: Optional[str] = None
    views_count: int = 0
    rating_average: float = 0.0
    rating_count: int = 0

    class Config:
        from_attributes = True


@router.get("/", response_model=List[ProductPublicResponse])
async def list_products(
    skip: int = 0,
    limit: int = 50,
    category_id: Optional[int] = None,
    supplier_id: Optional[int] = None,
    is_featured: Optional[bool] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: Optional[str] = None,
    in_stock_only: Optional[bool] = None,
    db: Session = Depends(get_db)
):
    """List active products with filtering and sorting"""
    query = db.query(Product).filter(Product.is_active == True)

    if category_id:
        query = query.filter(Product.category_id == category_id)
    if supplier_id:
        query = query.filter(Product.supplier_id == supplier_id)
    if is_featured is not None:
        query = query.filter(Product.is_featured == is_featured)
    if search:
        query = query.filter(Product.name.ilike(f"%{search}%"))
    if min_price is not None:
        query = query.filter(Product.price >= min_price)
    if max_price is not None:
        query = query.filter(Product.price <= max_price)
    if in_stock_only:
        query = query.filter(Product.stock_quantity > 0)

    # Sorting
    if sort_by == "price_asc":
        query = query.order_by(Product.price.asc())
    elif sort_by == "price_desc":
        query = query.order_by(Product.price.desc())
    elif sort_by == "newest":
        query = query.order_by(Product.created_at.desc())
    elif sort_by == "rating":
        query = query.order_by(Product.rating_average.desc())
    elif sort_by == "popular":
        query = query.order_by(Product.views_count.desc())
    else:
        query = query.order_by(Product.created_at.desc())

    products = query.offset(skip).limit(limit).all()
    return products


@router.get("/featured", response_model=List[ProductPublicResponse])
async def get_featured_products(
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get featured products"""
    products = db.query(Product).filter(
        Product.is_active == True,
        Product.is_featured == True
    ).order_by(Product.created_at.desc()).limit(limit).all()
    return products


@router.get("/{slug}", response_model=ProductPublicResponse)
async def get_product_by_slug(
    slug: str,
    db: Session = Depends(get_db)
):
    """Get product by slug or ID"""
    # Try slug first
    product = db.query(Product).filter(
        Product.slug == slug,
        Product.is_active == True
    ).first()

    # Try by ID if not found by slug
    if not product:
        try:
            product_id = int(slug)
            product = db.query(Product).filter(
                Product.id == product_id,
                Product.is_active == True
            ).first()
        except (ValueError, TypeError):
            pass

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Increment view count
    product.views_count += 1
    db.commit()

    return product
