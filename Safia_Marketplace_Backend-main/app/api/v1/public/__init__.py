from fastapi import APIRouter
from app.api.v1.public import products, categories, banners, services, suppliers, proxy

router = APIRouter()

router.include_router(products.router, prefix="/products", tags=["Public - Products"])
router.include_router(categories.router, prefix="/categories", tags=["Public - Categories"])
router.include_router(banners.router, prefix="/banners", tags=["Public - Banners"])
router.include_router(services.router, prefix="/services", tags=["Public - Services"])
router.include_router(suppliers.router, prefix="/suppliers", tags=["Public - Suppliers"])
router.include_router(proxy.router, prefix="/proxy", tags=["Public - Website Proxy"])
