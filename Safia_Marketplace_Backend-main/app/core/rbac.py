from enum import Enum
from typing import List, Optional
from fastapi import HTTPException, status, Depends
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user
from app.database import get_db


class UserRole(str, Enum):
    """User roles in the system"""
    ADMIN = "admin"
    SUPPLIER = "supplier"
    USER = "user"


class AdminRole(str, Enum):
    """Admin panel roles"""
    SUPER_ADMIN = "super_admin"
    MARKETPLACE_ADMIN = "marketplace_admin"
    SUPPLIER_ADMIN = "supplier_admin"


class Permission(str, Enum):
    """Permissions that can be granted to roles"""
    # Product permissions
    PRODUCT_CREATE = "product:create"
    PRODUCT_READ = "product:read"
    PRODUCT_UPDATE = "product:update"
    PRODUCT_DELETE = "product:delete"
    PRODUCT_MANAGE_ALL = "product:manage_all"

    # Category permissions
    CATEGORY_CREATE = "category:create"
    CATEGORY_READ = "category:read"
    CATEGORY_UPDATE = "category:update"
    CATEGORY_DELETE = "category:delete"
    CATEGORY_MANAGE_ALL = "category:manage_all"

    # Banner permissions
    BANNER_MANAGE = "banner:manage"

    # Service permissions
    SERVICE_MANAGE = "service:manage"

    # Supplier permissions
    SUPPLIER_MANAGE = "supplier:manage"
    SUPPLIER_VIEW_ALL = "supplier:view_all"
    SUPPLIER_PRODUCTS_MANAGE = "supplier:products_manage"

    # Menu permissions
    MENU_MANAGE = "menu:manage"

    # Analytics permissions
    ANALYTICS_VIEW = "analytics:view"
    ANALYTICS_VIEW_ALL = "analytics:view_all"

    # Order permissions
    ORDER_VIEW_OWN = "order:view_own"
    ORDER_VIEW_ALL = "order:view_all"
    ORDER_UPDATE_STATUS = "order:update_status"

    # Admin user management
    ADMIN_USER_MANAGE = "admin_user:manage"


# Role to permissions mapping for regular users
ROLE_PERMISSIONS: dict[UserRole, List[Permission]] = {
    UserRole.ADMIN: [
        # Admin has all permissions
        Permission.PRODUCT_CREATE,
        Permission.PRODUCT_READ,
        Permission.PRODUCT_UPDATE,
        Permission.PRODUCT_DELETE,
        Permission.PRODUCT_MANAGE_ALL,
        Permission.CATEGORY_CREATE,
        Permission.CATEGORY_READ,
        Permission.CATEGORY_UPDATE,
        Permission.CATEGORY_DELETE,
        Permission.CATEGORY_MANAGE_ALL,
        Permission.BANNER_MANAGE,
        Permission.SERVICE_MANAGE,
        Permission.SUPPLIER_MANAGE,
        Permission.SUPPLIER_VIEW_ALL,
        Permission.MENU_MANAGE,
        Permission.ANALYTICS_VIEW,
        Permission.ANALYTICS_VIEW_ALL,
        Permission.ORDER_VIEW_ALL,
        Permission.ORDER_UPDATE_STATUS,
    ],
    UserRole.SUPPLIER: [
        # Supplier can manage own products and categories
        Permission.PRODUCT_CREATE,
        Permission.PRODUCT_READ,
        Permission.PRODUCT_UPDATE,
        Permission.PRODUCT_DELETE,
        Permission.CATEGORY_CREATE,
        Permission.CATEGORY_READ,
        Permission.CATEGORY_UPDATE,
        Permission.CATEGORY_DELETE,
        Permission.ANALYTICS_VIEW,
        Permission.ORDER_VIEW_OWN,
        Permission.ORDER_UPDATE_STATUS,
    ],
    UserRole.USER: [
        # Regular users can only read public data
        Permission.PRODUCT_READ,
        Permission.CATEGORY_READ,
        Permission.ORDER_VIEW_OWN,
    ]
}


# Admin panel role to permissions mapping
ADMIN_ROLE_PERMISSIONS: dict[AdminRole, List[Permission]] = {
    AdminRole.SUPER_ADMIN: [
        # Super admin has ALL permissions including user management
        Permission.PRODUCT_CREATE,
        Permission.PRODUCT_READ,
        Permission.PRODUCT_UPDATE,
        Permission.PRODUCT_DELETE,
        Permission.PRODUCT_MANAGE_ALL,
        Permission.CATEGORY_CREATE,
        Permission.CATEGORY_READ,
        Permission.CATEGORY_UPDATE,
        Permission.CATEGORY_DELETE,
        Permission.CATEGORY_MANAGE_ALL,
        Permission.BANNER_MANAGE,
        Permission.SERVICE_MANAGE,
        Permission.SUPPLIER_MANAGE,
        Permission.SUPPLIER_VIEW_ALL,
        Permission.SUPPLIER_PRODUCTS_MANAGE,
        Permission.MENU_MANAGE,
        Permission.ANALYTICS_VIEW,
        Permission.ANALYTICS_VIEW_ALL,
        Permission.ORDER_VIEW_ALL,
        Permission.ORDER_UPDATE_STATUS,
        Permission.ADMIN_USER_MANAGE,
    ],
    AdminRole.MARKETPLACE_ADMIN: [
        # Marketplace admin can manage products, categories, banners, services
        Permission.PRODUCT_CREATE,
        Permission.PRODUCT_READ,
        Permission.PRODUCT_UPDATE,
        Permission.PRODUCT_DELETE,
        Permission.PRODUCT_MANAGE_ALL,
        Permission.CATEGORY_CREATE,
        Permission.CATEGORY_READ,
        Permission.CATEGORY_UPDATE,
        Permission.CATEGORY_DELETE,
        Permission.CATEGORY_MANAGE_ALL,
        Permission.BANNER_MANAGE,
        Permission.SERVICE_MANAGE,
        Permission.ANALYTICS_VIEW,
        Permission.ANALYTICS_VIEW_ALL,
        Permission.ORDER_VIEW_ALL,
        Permission.ORDER_UPDATE_STATUS,
    ],
    AdminRole.SUPPLIER_ADMIN: [
        # Supplier admin can only manage products in suppliers section
        Permission.SUPPLIER_PRODUCTS_MANAGE,
        Permission.PRODUCT_CREATE,
        Permission.PRODUCT_READ,
        Permission.PRODUCT_UPDATE,
        Permission.PRODUCT_DELETE,
        Permission.CATEGORY_READ,
        Permission.ANALYTICS_VIEW,
        Permission.ORDER_VIEW_OWN,
    ]
}


def check_permission(user_role: str, permission: Permission) -> bool:
    """
    Check if a user role has a specific permission

    Args:
        user_role: The role of the user (admin, supplier, user)
        permission: The permission to check

    Returns:
        bool: True if the role has the permission, False otherwise
    """
    try:
        role = UserRole(user_role)
        user_permissions = ROLE_PERMISSIONS.get(role, [])
        return permission in user_permissions
    except ValueError:
        return False


def check_admin_permission(admin_role: str, permission: Permission) -> bool:
    """
    Check if an admin role has a specific permission

    Args:
        admin_role: The admin role (super_admin, marketplace_admin, supplier_admin)
        permission: The permission to check

    Returns:
        bool: True if the role has the permission, False otherwise
    """
    try:
        role = AdminRole(admin_role)
        admin_permissions = ADMIN_ROLE_PERMISSIONS.get(role, [])
        return permission in admin_permissions
    except ValueError:
        return False


def require_permission(permission: Permission):
    """
    Dependency to require a specific permission

    Usage:
        @router.get("/products")
        async def get_products(
            user: User = Depends(require_permission(Permission.PRODUCT_READ))
        ):
            ...
    """
    async def permission_checker(current_user = Depends(get_current_user)):
        if not check_permission(current_user.role, permission):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission denied. Required permission: {permission.value}"
            )
        return current_user

    return permission_checker


def require_role(*allowed_roles: UserRole):
    """
    Dependency to require one of the specified roles

    Usage:
        @router.get("/admin/dashboard")
        async def get_dashboard(
            user: User = Depends(require_role(UserRole.ADMIN))
        ):
            ...
    """
    async def role_checker(current_user = Depends(get_current_user)):
        try:
            user_role = UserRole(current_user.role)
            if user_role not in allowed_roles:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Access denied. Required role(s): {[r.value for r in allowed_roles]}"
                )
            return current_user
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid user role"
            )

    return role_checker


async def get_current_admin(current_user = Depends(get_current_user)):
    """
    Dependency to get the current admin user

    Usage:
        @router.post("/admin/products")
        async def create_product(
            admin: User = Depends(get_current_admin)
        ):
            ...
    """
    if current_user.role != UserRole.ADMIN.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user


async def get_current_supplier(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Dependency to get the current supplier with their profile

    Usage:
        @router.get("/supplier/products")
        async def get_my_products(
            supplier = Depends(get_current_supplier)
        ):
            ...
    """
    from app.models import Supplier

    if current_user.role != UserRole.SUPPLIER.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Supplier access required"
        )

    # Get supplier profile
    supplier = db.query(Supplier).filter(Supplier.user_id == current_user.id).first()
    if not supplier:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier profile not found"
        )

    return supplier


async def get_current_admin_or_supplier(current_user = Depends(get_current_user)):
    """
    Dependency to get current user if they are admin or supplier

    Usage:
        @router.get("/dashboard")
        async def get_dashboard(
            user: User = Depends(get_current_admin_or_supplier)
        ):
            ...
    """
    if current_user.role not in [UserRole.ADMIN.value, UserRole.SUPPLIER.value]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin or supplier access required"
        )
    return current_user


def is_owner_or_admin(user, resource_owner_id: int) -> bool:
    """
    Check if the user is the owner of a resource or an admin

    Args:
        user: The current user
        resource_owner_id: The user_id or supplier_id of the resource owner

    Returns:
        bool: True if user is owner or admin
    """
    if user.role == UserRole.ADMIN.value:
        return True

    if user.role == UserRole.SUPPLIER.value and hasattr(user, 'supplier'):
        return user.supplier.id == resource_owner_id

    return user.id == resource_owner_id


def check_resource_ownership(user, supplier_id: int):
    """
    Check if supplier can access a resource they own
    Raises 403 if not authorized

    Args:
        user: The current user
        supplier_id: The supplier_id of the resource
    """
    if user.role == UserRole.ADMIN.value:
        return True

    if user.role == UserRole.SUPPLIER.value:
        from app.models import Supplier
        if user.supplier and user.supplier.id == supplier_id:
            return True

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You don't have permission to access this resource"
    )
