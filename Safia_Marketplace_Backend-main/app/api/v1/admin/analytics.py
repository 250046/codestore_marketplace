from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import Product, Category, Banner, Service, Supplier, User, Order
from app.api.v1.admin.auth import get_current_admin_user

router = APIRouter()


@router.get("/dashboard")
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Get dashboard statistics"""
    # Count totals
    total_products = db.query(func.count(Product.id)).scalar() or 0
    active_products = db.query(func.count(Product.id)).filter(Product.is_active == True).scalar() or 0
    featured_products = db.query(func.count(Product.id)).filter(Product.is_featured == True).scalar() or 0

    total_categories = db.query(func.count(Category.id)).scalar() or 0
    active_categories = db.query(func.count(Category.id)).filter(Category.is_active == True).scalar() or 0

    total_banners = db.query(func.count(Banner.id)).scalar() or 0
    active_banners = db.query(func.count(Banner.id)).filter(Banner.is_active == True).scalar() or 0

    total_services = db.query(func.count(Service.id)).scalar() or 0
    active_services = db.query(func.count(Service.id)).filter(Service.is_active == True).scalar() or 0

    total_suppliers = db.query(func.count(Supplier.id)).scalar() or 0
    verified_suppliers = db.query(func.count(Supplier.id)).filter(Supplier.is_verified == True).scalar() or 0
    active_suppliers = db.query(func.count(Supplier.id)).filter(Supplier.is_active == True).scalar() or 0

    total_users = db.query(func.count(User.id)).scalar() or 0
    admin_users = db.query(func.count(User.id)).filter(User.role == "admin").scalar() or 0
    supplier_users = db.query(func.count(User.id)).filter(User.role == "supplier").scalar() or 0

    total_orders = db.query(func.count(Order.id)).scalar() or 0
    pending_orders = db.query(func.count(Order.id)).filter(Order.status == "pending").scalar() or 0

    # Total revenue
    total_revenue = db.query(func.sum(Order.total_amount)).scalar() or 0

    return {
        "products": {
            "total": total_products,
            "active": active_products,
            "featured": featured_products,
            "inactive": total_products - active_products
        },
        "categories": {
            "total": total_categories,
            "active": active_categories,
            "inactive": total_categories - active_categories
        },
        "banners": {
            "total": total_banners,
            "active": active_banners,
            "inactive": total_banners - active_banners
        },
        "services": {
            "total": total_services,
            "active": active_services,
            "inactive": total_services - active_services
        },
        "suppliers": {
            "total": total_suppliers,
            "verified": verified_suppliers,
            "active": active_suppliers,
            "pending_verification": total_suppliers - verified_suppliers
        },
        "users": {
            "total": total_users,
            "admins": admin_users,
            "suppliers": supplier_users,
            "regular": total_users - admin_users - supplier_users
        },
        "orders": {
            "total": total_orders,
            "pending": pending_orders,
            "total_revenue": float(total_revenue)
        }
    }


@router.get("/products")
async def get_product_analytics(
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Get product analytics"""
    # Top viewed products
    top_viewed = db.query(Product).order_by(Product.views_count.desc()).limit(10).all()

    # Top rated products
    top_rated = db.query(Product).filter(
        Product.rating_count > 0
    ).order_by(Product.rating_average.desc()).limit(10).all()

    # Products by category
    products_by_category = db.query(
        Category.name,
        func.count(Product.id).label("count")
    ).join(Product, Product.category_id == Category.id).group_by(Category.name).all()

    # Products by supplier
    products_by_supplier = db.query(
        Supplier.company_name,
        func.count(Product.id).label("count")
    ).join(Product, Product.supplier_id == Supplier.id).group_by(Supplier.company_name).all()

    # Low stock products
    low_stock = db.query(Product).filter(
        Product.stock_quantity <= Product.low_stock_threshold,
        Product.is_active == True
    ).all()

    return {
        "top_viewed": [{"id": p.id, "name": p.name, "views": p.views_count} for p in top_viewed],
        "top_rated": [{"id": p.id, "name": p.name, "rating": p.rating_average, "count": p.rating_count} for p in top_rated],
        "by_category": [{"category": c[0], "count": c[1]} for c in products_by_category],
        "by_supplier": [{"supplier": s[0], "count": s[1]} for s in products_by_supplier],
        "low_stock": [{"id": p.id, "name": p.name, "stock": p.stock_quantity, "threshold": p.low_stock_threshold} for p in low_stock]
    }


@router.get("/suppliers")
async def get_supplier_analytics(
    db: Session = Depends(get_db),
    admin = Depends(get_current_admin_user)
):
    """Get supplier analytics"""
    # Top suppliers by products
    top_by_products = db.query(Supplier).order_by(Supplier.total_products.desc()).limit(10).all()

    # Top suppliers by orders
    top_by_orders = db.query(Supplier).order_by(Supplier.total_orders.desc()).limit(10).all()

    # Top rated suppliers
    top_rated = db.query(Supplier).filter(
        Supplier.rating_count > 0
    ).order_by(Supplier.rating_average.desc()).limit(10).all()

    # Suppliers by location
    suppliers_by_location = db.query(
        Supplier.location,
        func.count(Supplier.id).label("count")
    ).filter(Supplier.location.isnot(None)).group_by(Supplier.location).all()

    return {
        "top_by_products": [{"id": s.id, "name": s.company_name, "products": s.total_products} for s in top_by_products],
        "top_by_orders": [{"id": s.id, "name": s.company_name, "orders": s.total_orders} for s in top_by_orders],
        "top_rated": [{"id": s.id, "name": s.company_name, "rating": s.rating_average, "count": s.rating_count} for s in top_rated],
        "by_location": [{"location": l[0] or "Unknown", "count": l[1]} for l in suppliers_by_location]
    }
