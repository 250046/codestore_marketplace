from fastapi import APIRouter
from app.api.v1 import admin, public

router = APIRouter()

router.include_router(admin.router, prefix="/admin")
router.include_router(public.router, prefix="/public")
