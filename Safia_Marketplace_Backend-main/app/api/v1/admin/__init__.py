from fastapi import APIRouter
from app.api.v1.admin import auth, products, categories, banners, services, suppliers, analytics

router = APIRouter()

router.include_router(auth.router, prefix="/auth", tags=["Admin - Auth"])
router.include_router(products.router, prefix="/products", tags=["Admin - Products"])
router.include_router(categories.router, prefix="/categories", tags=["Admin - Categories"])
router.include_router(banners.router, prefix="/banners", tags=["Admin - Banners"])
router.include_router(services.router, prefix="/services", tags=["Admin - Services"])
router.include_router(suppliers.router, prefix="/suppliers", tags=["Admin - Suppliers"])
router.include_router(analytics.router, prefix="/analytics", tags=["Admin - Analytics"])
