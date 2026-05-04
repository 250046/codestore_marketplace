import re
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel

from app.database import get_db
from app.models import Category
from app.api.v1.admin.auth import get_current_admin_user
from app.core.upload import save_upload_file, delete_file


def generate_slug(name: str) -> str:
    """Generate URL-friendly slug from name"""
    slug = name.lower().strip()
    slug = re.sub(r'[^\w\s-]', '', slug)
    slug = re.sub(r'[\s_]+', '-', slug)
    slug = re.sub(r'-+', '-', slug)
    return slug.strip('-')

router = APIRouter()


class CategoryCreate(BaseModel):
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    icon: Optional[str] = None
    parent_id: Optional[int] = None
    supplier_id: Optional[int] = None
    sort_order: Optional[int] = None
    display_order: Optional[int] = None  # alias for sort_order from admin panel
    is_active: bool = True
    show_on_homepage: bool = False


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    icon: Optional[str] = None
    parent_id: Optional[int] = None
    supplier_id: Optional[int] = None
    sort_order: Optional[int] = None
    display_order: Optional[int] = None  # alias for sort_order from admin panel
    is_active: Optional[bool] = None
    show_on_homepage: Optional[bool] = None


class CategoryResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str]
    image_url: Optional[str]
    icon: Optional[str]
    parent_id: Optional[int]
    supplier_id: Optional[int]
    sort_order: int
    is_active: bool
    show_on_homepage: bool

    class Config:
        from_attributes = True


@router.get("/", response_model=List[CategoryResponse])
async def list_categories(
    skip: int = 0,
    limit: int = 100,
    is_active: Optional[bool] = None,
    show_on_homepage: Optional[bool] = None,
    supplier_id: Optional[int] = None,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """List all categories"""
    query = db.query(Category)

    if is_active is not None:
        query = query.filter(Category.is_active == is_active)
    if show_on_homepage is not None:
        query = query.filter(Category.show_on_homepage == show_on_homepage)
    if supplier_id:
        query = query.filter(Category.supplier_id == supplier_id)

    categories = query.order_by(Category.sort_order).offset(skip).limit(limit).all()
    return categories


@router.get("/{category_id}", response_model=CategoryResponse)
async def get_category(
    category_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Get category by ID"""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category


@router.post("/", response_model=CategoryResponse)
async def create_category(
    category: CategoryCreate,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Create a new category"""
    data = category.model_dump(exclude={'display_order'})

    # Auto-generate slug if not provided
    if not data.get('slug'):
        data['slug'] = generate_slug(category.name)
        # Ensure unique slug
        existing = db.query(Category).filter(Category.slug == data['slug']).first()
        if existing:
            data['slug'] = f"{data['slug']}-{db.query(Category).count() + 1}"

    # Handle display_order -> sort_order mapping
    if data.get('sort_order') is None:
        data['sort_order'] = category.display_order if category.display_order is not None else 0

    db_category = Category(**data)
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


@router.post("/with-image", response_model=CategoryResponse)
async def create_category_with_image(
    name: str = Form(...),
    slug: Optional[str] = Form(''),
    description: Optional[str] = Form(None),
    icon: Optional[str] = Form(None),
    parent_id: Optional[int] = Form(None),
    supplier_id: Optional[int] = Form(None),
    sort_order: int = Form(0),
    is_active: bool = Form(True),
    show_on_homepage: bool = Form(False),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Create a new category with image upload"""
    # Auto-generate slug if not provided
    actual_slug = slug if slug else generate_slug(name)
    existing = db.query(Category).filter(Category.slug == actual_slug).first()
    if existing:
        actual_slug = f"{actual_slug}-{db.query(Category).count() + 1}"

    image_url = None
    if image:
        image_url = await save_upload_file(image, "categories")

    db_category = Category(
        name=name,
        slug=actual_slug,
        description=description,
        image_url=image_url,
        icon=icon,
        parent_id=parent_id,
        supplier_id=supplier_id,
        sort_order=sort_order,
        is_active=is_active,
        show_on_homepage=show_on_homepage
    )
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


@router.put("/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: int,
    category: CategoryUpdate,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Update a category"""
    db_category = db.query(Category).filter(Category.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")

    update_data = category.model_dump(exclude_unset=True, exclude={'display_order'})

    # Handle display_order -> sort_order mapping
    if category.display_order is not None and 'sort_order' not in update_data:
        update_data['sort_order'] = category.display_order

    # Auto-generate slug if name changed and slug not provided
    if 'name' in update_data and 'slug' not in update_data:
        update_data['slug'] = generate_slug(update_data['name'])

    for key, value in update_data.items():
        setattr(db_category, key, value)

    db.commit()
    db.refresh(db_category)
    return db_category


@router.delete("/{category_id}")
async def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Delete a category"""
    db_category = db.query(Category).filter(Category.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")

    # Delete associated image
    if db_category.image_url:
        delete_file(db_category.image_url)

    db.delete(db_category)
    db.commit()
    return {"message": "Category deleted successfully"}


@router.patch("/{category_id}/homepage")
async def toggle_homepage(
    category_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Toggle category show_on_homepage status"""
    db_category = db.query(Category).filter(Category.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")

    db_category.show_on_homepage = not db_category.show_on_homepage
    db.commit()
    return {"show_on_homepage": db_category.show_on_homepage}


@router.patch("/{category_id}/active")
async def toggle_active(
    category_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Toggle category active status"""
    db_category = db.query(Category).filter(Category.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")

    db_category.is_active = not db_category.is_active
    db.commit()
    return {"is_active": db_category.is_active}
