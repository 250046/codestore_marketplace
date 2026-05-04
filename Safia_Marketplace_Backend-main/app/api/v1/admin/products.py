import re
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel
import json

from app.database import get_db
from app.models import Product, Category, Supplier
from app.api.v1.admin.auth import get_current_admin_user
from app.core.upload import save_upload_file, save_multiple_files, delete_file


def generate_slug(name: str) -> str:
    """Generate URL-friendly slug from name"""
    slug = name.lower().strip()
    slug = re.sub(r'[^\w\s-]', '', slug)
    slug = re.sub(r'[\s_]+', '-', slug)
    slug = re.sub(r'-+', '-', slug)
    return slug.strip('-')

router = APIRouter()


# Pydantic schemas
class ProductCreate(BaseModel):
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    category_id: Optional[int] = None
    supplier_id: Optional[int] = None
    price: float
    compare_price: Optional[float] = None
    sku: Optional[str] = None
    stock_quantity: int = 0
    images: Optional[List[str]] = None
    specifications: Optional[dict] = None
    features: Optional[List[str]] = None
    is_featured: bool = False
    is_active: bool = True


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    category_id: Optional[int] = None
    supplier_id: Optional[int] = None
    price: Optional[float] = None
    compare_price: Optional[float] = None
    sku: Optional[str] = None
    stock_quantity: Optional[int] = None
    images: Optional[List[str]] = None
    specifications: Optional[dict] = None
    features: Optional[List[str]] = None
    is_featured: Optional[bool] = None
    is_active: Optional[bool] = None


class ProductResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str]
    short_description: Optional[str]
    category_id: Optional[int]
    supplier_id: Optional[int]
    price: float
    compare_price: Optional[float]
    sku: Optional[str]
    stock_quantity: int
    images: Optional[List[str]]
    specifications: Optional[dict]
    features: Optional[List[str]]
    is_featured: bool
    is_active: bool
    views_count: int
    rating_average: float
    rating_count: int

    class Config:
        from_attributes = True


@router.get("/", response_model=List[ProductResponse])
async def list_products(
    skip: int = 0,
    limit: int = 100,
    category_id: Optional[int] = None,
    supplier_id: Optional[int] = None,
    is_featured: Optional[bool] = None,
    is_active: Optional[bool] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """List all products with filters"""
    query = db.query(Product)

    if category_id:
        query = query.filter(Product.category_id == category_id)
    if supplier_id:
        query = query.filter(Product.supplier_id == supplier_id)
    if is_featured is not None:
        query = query.filter(Product.is_featured == is_featured)
    if is_active is not None:
        query = query.filter(Product.is_active == is_active)
    if search:
        query = query.filter(Product.name.ilike(f"%{search}%"))

    products = query.order_by(Product.created_at.desc()).offset(skip).limit(limit).all()
    return products


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Get product by ID"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.post("/", response_model=ProductResponse)
async def create_product(
    product: ProductCreate,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Create a new product"""
    data = product.model_dump()

    # Auto-generate slug if not provided
    if not data.get('slug'):
        data['slug'] = generate_slug(product.name)

    # Ensure unique slug
    existing = db.query(Product).filter(Product.slug == data['slug']).first()
    if existing:
        data['slug'] = f"{data['slug']}-{db.query(Product).count() + 1}"

    db_product = Product(**data)
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


@router.post("/with-images", response_model=ProductResponse)
async def create_product_with_images(
    name: str = Form(...),
    slug: str = Form(...),
    description: Optional[str] = Form(None),
    short_description: Optional[str] = Form(None),
    category_id: Optional[int] = Form(None),
    supplier_id: Optional[int] = Form(None),
    price: float = Form(...),
    compare_price: Optional[float] = Form(None),
    sku: Optional[str] = Form(None),
    stock_quantity: int = Form(0),
    specifications: Optional[str] = Form(None),
    features: Optional[str] = Form(None),
    is_featured: bool = Form(False),
    is_active: bool = Form(True),
    images: List[UploadFile] = File(default=[]),
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Create a new product with image upload"""
    # Check if slug already exists
    existing = db.query(Product).filter(Product.slug == slug).first()
    if existing:
        raise HTTPException(status_code=400, detail="Product with this slug already exists")

    # Upload images
    image_urls = []
    if images:
        image_urls = await save_multiple_files(images, "products")

    # Parse JSON fields
    specs = json.loads(specifications) if specifications else None
    feats = json.loads(features) if features else None

    db_product = Product(
        name=name,
        slug=slug,
        description=description,
        short_description=short_description,
        category_id=category_id,
        supplier_id=supplier_id,
        price=price,
        compare_price=compare_price,
        sku=sku,
        stock_quantity=stock_quantity,
        images=image_urls,
        specifications=specs,
        features=feats,
        is_featured=is_featured,
        is_active=is_active
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    product: ProductUpdate,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Update a product"""
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Check slug uniqueness if being updated
    if product.slug and product.slug != db_product.slug:
        existing = db.query(Product).filter(Product.slug == product.slug).first()
        if existing:
            raise HTTPException(status_code=400, detail="Product with this slug already exists")

    update_data = product.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_product, key, value)

    db.commit()
    db.refresh(db_product)
    return db_product


@router.delete("/{product_id}")
async def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Delete a product"""
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Delete associated images
    if db_product.images:
        for image_url in db_product.images:
            delete_file(image_url)

    db.delete(db_product)
    db.commit()
    return {"message": "Product deleted successfully"}


@router.patch("/{product_id}/featured")
async def toggle_featured(
    product_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Toggle product featured status"""
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")

    db_product.is_featured = not db_product.is_featured
    db.commit()
    return {"is_featured": db_product.is_featured}


@router.patch("/{product_id}/active")
async def toggle_active(
    product_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Toggle product active status"""
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")

    db_product.is_active = not db_product.is_active
    db.commit()
    return {"is_active": db_product.is_active}


@router.post("/{product_id}/images")
async def upload_product_images(
    product_id: int,
    images: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Upload images to an existing product"""
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Upload new images
    new_image_urls = await save_multiple_files(images, "products")

    # Append to existing images
    current_images = db_product.images or []
    db_product.images = current_images + new_image_urls

    db.commit()
    db.refresh(db_product)
    return {"images": db_product.images}
