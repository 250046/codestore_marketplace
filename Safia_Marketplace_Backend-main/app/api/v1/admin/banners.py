from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel

from app.database import get_db
from app.models import Banner
from app.api.v1.admin.auth import get_current_admin_user
from app.core.upload import save_upload_file, delete_file

router = APIRouter()


class BannerCreate(BaseModel):
    title: str
    subtitle: Optional[str] = None
    image_url: str
    link_url: Optional[str] = None
    button_text: Optional[str] = None
    sort_order: int = 0
    is_active: bool = True
    page: str = "home"


class BannerUpdate(BaseModel):
    title: Optional[str] = None
    subtitle: Optional[str] = None
    image_url: Optional[str] = None
    link_url: Optional[str] = None
    button_text: Optional[str] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None
    page: Optional[str] = None


class BannerResponse(BaseModel):
    id: int
    title: str
    subtitle: Optional[str]
    image_url: str
    link_url: Optional[str]
    button_text: Optional[str]
    sort_order: int
    is_active: bool
    page: str

    class Config:
        from_attributes = True


@router.get("/", response_model=List[BannerResponse])
async def list_banners(
    page: Optional[str] = None,
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """List all banners"""
    query = db.query(Banner)

    if page:
        query = query.filter(Banner.page == page)
    if is_active is not None:
        query = query.filter(Banner.is_active == is_active)

    banners = query.order_by(Banner.sort_order).all()
    return banners


@router.get("/{banner_id}", response_model=BannerResponse)
async def get_banner(
    banner_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Get banner by ID"""
    banner = db.query(Banner).filter(Banner.id == banner_id).first()
    if not banner:
        raise HTTPException(status_code=404, detail="Banner not found")
    return banner


@router.post("/", response_model=BannerResponse)
async def create_banner(
    banner: BannerCreate,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Create a new banner"""
    db_banner = Banner(**banner.model_dump())
    db.add(db_banner)
    db.commit()
    db.refresh(db_banner)
    return db_banner


@router.post("/with-image", response_model=BannerResponse)
async def create_banner_with_image(
    title: str = Form(...),
    subtitle: Optional[str] = Form(None),
    link_url: Optional[str] = Form(None),
    button_text: Optional[str] = Form(None),
    sort_order: int = Form(0),
    is_active: bool = Form(True),
    page: str = Form("home"),
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Create a new banner with image upload"""
    image_url = await save_upload_file(image, "banners")

    db_banner = Banner(
        title=title,
        subtitle=subtitle,
        image_url=image_url,
        link_url=link_url,
        button_text=button_text,
        sort_order=sort_order,
        is_active=is_active,
        page=page
    )
    db.add(db_banner)
    db.commit()
    db.refresh(db_banner)
    return db_banner


@router.put("/{banner_id}", response_model=BannerResponse)
async def update_banner(
    banner_id: int,
    banner: BannerUpdate,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Update a banner"""
    db_banner = db.query(Banner).filter(Banner.id == banner_id).first()
    if not db_banner:
        raise HTTPException(status_code=404, detail="Banner not found")

    update_data = banner.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_banner, key, value)

    db.commit()
    db.refresh(db_banner)
    return db_banner


@router.delete("/{banner_id}")
async def delete_banner(
    banner_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Delete a banner"""
    db_banner = db.query(Banner).filter(Banner.id == banner_id).first()
    if not db_banner:
        raise HTTPException(status_code=404, detail="Banner not found")

    # Delete associated image
    if db_banner.image_url:
        delete_file(db_banner.image_url)

    db.delete(db_banner)
    db.commit()
    return {"message": "Banner deleted successfully"}


@router.patch("/{banner_id}/active")
async def toggle_active(
    banner_id: int,
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Toggle banner active status"""
    db_banner = db.query(Banner).filter(Banner.id == banner_id).first()
    if not db_banner:
        raise HTTPException(status_code=404, detail="Banner not found")

    db_banner.is_active = not db_banner.is_active
    db.commit()
    return {"is_active": db_banner.is_active}


class ReorderItem(BaseModel):
    id: int
    sort_order: int


@router.put("/reorder")
async def reorder_banners(
    items: List[ReorderItem],
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Reorder banners"""
    for item in items:
        db_banner = db.query(Banner).filter(Banner.id == item.id).first()
        if db_banner:
            db_banner.sort_order = item.sort_order

    db.commit()
    return {"message": "Banners reordered successfully"}
