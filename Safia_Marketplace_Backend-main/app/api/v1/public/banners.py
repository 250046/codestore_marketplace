from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel

from app.database import get_db
from app.models import Banner

router = APIRouter()


class BannerPublicResponse(BaseModel):
    id: int
    title: str
    subtitle: Optional[str]
    image_url: str
    link_url: Optional[str]
    button_text: Optional[str]
    sort_order: int

    class Config:
        from_attributes = True


@router.get("/", response_model=List[BannerPublicResponse])
async def list_banners(
    page: str = "home",
    db: Session = Depends(get_db)
):
    """List active banners for a specific page"""
    banners = db.query(Banner).filter(
        Banner.is_active == True,
        Banner.page == page
    ).order_by(Banner.sort_order).all()
    return banners
