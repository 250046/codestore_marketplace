from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel

from app.database import get_db
from app.models import Category, Product

router = APIRouter()


class CategoryPublicResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    icon: Optional[str] = None
    parent_id: Optional[int] = None
    sort_order: int = 0
    is_active: bool = True
    show_on_homepage: bool = False

    class Config:
        from_attributes = True


class ProductInCategory(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    short_description: Optional[str] = None
    price: float
    compare_price: Optional[float] = None
    currency: str = "UZS"
    images: Optional[List[str]] = None
    stock_quantity: int = 0
    delivery_time: Optional[str] = None
    views_count: int = 0
    rating_average: float = 0.0
    rating_count: int = 0
    is_featured: bool = False
    website_url: Optional[str] = None

    class Config:
        from_attributes = True


class CategoryWithProducts(CategoryPublicResponse):
    products: List[ProductInCategory] = []


@router.get("/", response_model=List[CategoryPublicResponse])
async def list_categories(
    show_on_homepage: Optional[bool] = None,
    db: Session = Depends(get_db)
):
    """List active categories"""
    query = db.query(Category).filter(
        Category.is_active == True,
        Category.supplier_id.is_(None)  # Only global categories
    )

    if show_on_homepage is not None:
        query = query.filter(Category.show_on_homepage == show_on_homepage)

    categories = query.order_by(Category.sort_order).all()
    return categories


@router.get("/{slug}", response_model=CategoryWithProducts)
async def get_category_with_products(
    slug: str,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """Get category by slug with its products"""
    category = db.query(Category).filter(
        Category.slug == slug,
        Category.is_active == True
    ).first()

    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    # Get products in this category
    products = db.query(Product).filter(
        Product.category_id == category.id,
        Product.is_active == True
    ).order_by(Product.created_at.desc()).offset(skip).limit(limit).all()

    result = CategoryWithProducts.model_validate(category)
    result.products = [ProductInCategory.model_validate(p) for p in products]

    return result
