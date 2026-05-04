from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

from app.database import get_db
from app.models import AdminUser
from app.core.security import create_access_token, verify_token
from app.core.rbac import AdminRole, check_admin_permission, Permission
from app.core.config import settings
from app.api.auth import oauth  # Reuse the same OAuth instance as frontend
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

router = APIRouter()
security = HTTPBearer()

# Super Admin email - this user is always allowed and has full access
SUPER_ADMIN_EMAIL = "abdukhalilov.dev@gmail.com"


class AdminLoginRequest(BaseModel):
    email: EmailStr


class AdminUserResponse(BaseModel):
    id: int
    email: str
    full_name: Optional[str]
    admin_role: str
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime] = None

    class Config:
        from_attributes = True


class AdminLoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: AdminUserResponse


class AdminUserCreate(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    admin_role: str = "marketplace_admin"


class AdminUserUpdate(BaseModel):
    full_name: Optional[str] = None
    admin_role: Optional[str] = None
    is_active: Optional[bool] = None


async def get_current_admin_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> AdminUser:
    """Get current admin user from JWT token"""
    token = credentials.credentials
    payload = verify_token(token)

    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    email = payload.get("sub")
    admin_role = payload.get("admin_role")

    if not email or not admin_role:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload"
        )

    admin_user = db.query(AdminUser).filter(AdminUser.email == email).first()
    if not admin_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Admin user not found"
        )

    if not admin_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated"
        )

    return admin_user


def require_super_admin(admin_user: AdminUser = Depends(get_current_admin_user)):
    """Dependency to require super admin access"""
    if admin_user.admin_role != AdminRole.SUPER_ADMIN.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Super admin access required"
        )
    return admin_user


def ensure_super_admin_exists(db: Session):
    """Ensure the super admin user exists in the database"""
    super_admin = db.query(AdminUser).filter(AdminUser.email == SUPER_ADMIN_EMAIL).first()
    if not super_admin:
        super_admin = AdminUser(
            email=SUPER_ADMIN_EMAIL,
            full_name="Fahriddin Hayitov",
            admin_role=AdminRole.SUPER_ADMIN.value,
            is_active=True
        )
        db.add(super_admin)
        db.commit()
        db.refresh(super_admin)
    return super_admin


# Google OAuth endpoints for admin login
@router.get("/google/login")
async def admin_google_login(request: Request):
    """Initiate Google OAuth login for admin panel"""
    # Set session flag so the shared callback knows this is an admin flow
    request.session['admin_oauth_flow'] = True
    # Use the SAME redirect URI as frontend (already registered in Google Console)
    redirect_uri = settings.GOOGLE_REDIRECT_URI
    return await oauth.google.authorize_redirect(request, redirect_uri)


# Keep the simple email login as backup (for testing)
@router.post("/login", response_model=AdminLoginResponse)
async def admin_login(
    credentials: AdminLoginRequest,
    db: Session = Depends(get_db)
):
    """
    Admin login with email only (backup method).
    Only emails that have been assigned by the super admin can log in.
    """
    email = credentials.email.lower()

    # Ensure super admin exists
    ensure_super_admin_exists(db)

    # Find admin user by email
    admin_user = db.query(AdminUser).filter(AdminUser.email == email).first()

    if not admin_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Access denied. Your email is not authorized to access the admin panel."
        )

    if not admin_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated. Please contact the super admin."
        )

    # Update last login
    admin_user.last_login = datetime.utcnow()
    db.commit()
    db.refresh(admin_user)

    # Create access token with admin role
    access_token = create_access_token(
        data={
            "sub": admin_user.email,
            "admin_role": admin_user.admin_role,
            "admin_user_id": admin_user.id,
            "is_admin_panel": True
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": admin_user
    }


@router.get("/me", response_model=AdminUserResponse)
async def get_current_admin_info(
    admin_user: AdminUser = Depends(get_current_admin_user)
):
    """Get current admin user info"""
    return admin_user


@router.post("/logout")
async def admin_logout():
    """Admin logout (client should remove token)"""
    return {"message": "Logged out successfully"}


# Admin User Management Endpoints (Super Admin only)

@router.get("/users", response_model=List[AdminUserResponse])
async def list_admin_users(
    db: Session = Depends(get_db),
    admin_user: AdminUser = Depends(require_super_admin)
):
    """List all admin users (Super Admin only)"""
    users = db.query(AdminUser).order_by(AdminUser.created_at.desc()).all()
    return users


@router.post("/users", response_model=AdminUserResponse)
async def create_admin_user(
    user_data: AdminUserCreate,
    db: Session = Depends(get_db),
    admin_user: AdminUser = Depends(require_super_admin)
):
    """Create a new admin user (Super Admin only)"""
    # Check if email already exists
    existing = db.query(AdminUser).filter(AdminUser.email == user_data.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An admin user with this email already exists"
        )

    # Validate admin role
    valid_roles = [role.value for role in AdminRole]
    if user_data.admin_role not in valid_roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid admin role. Must be one of: {valid_roles}"
        )

    # Prevent creating another super admin (optional security measure)
    if user_data.admin_role == AdminRole.SUPER_ADMIN.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot create another super admin"
        )

    new_admin = AdminUser(
        email=user_data.email.lower(),
        full_name=user_data.full_name,
        admin_role=user_data.admin_role,
        is_active=True,
        created_by_id=admin_user.id
    )

    db.add(new_admin)
    db.commit()
    db.refresh(new_admin)

    return new_admin


@router.get("/users/{user_id}", response_model=AdminUserResponse)
async def get_admin_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin_user: AdminUser = Depends(require_super_admin)
):
    """Get a specific admin user (Super Admin only)"""
    user = db.query(AdminUser).filter(AdminUser.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Admin user not found"
        )
    return user


@router.put("/users/{user_id}", response_model=AdminUserResponse)
async def update_admin_user(
    user_id: int,
    user_data: AdminUserUpdate,
    db: Session = Depends(get_db),
    admin_user: AdminUser = Depends(require_super_admin)
):
    """Update an admin user (Super Admin only)"""
    user = db.query(AdminUser).filter(AdminUser.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Admin user not found"
        )

    # Prevent modifying super admin's role or status
    if user.email == SUPER_ADMIN_EMAIL:
        if user_data.admin_role is not None and user_data.admin_role != AdminRole.SUPER_ADMIN.value:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot change super admin's role"
            )
        if user_data.is_active is not None and user_data.is_active is False:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot deactivate super admin"
            )

    # Validate admin role if provided
    if user_data.admin_role is not None:
        valid_roles = [role.value for role in AdminRole]
        if user_data.admin_role not in valid_roles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid admin role. Must be one of: {valid_roles}"
            )
        # Prevent promoting to super admin
        if user_data.admin_role == AdminRole.SUPER_ADMIN.value and user.admin_role != AdminRole.SUPER_ADMIN.value:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot promote to super admin"
            )
        user.admin_role = user_data.admin_role

    if user_data.full_name is not None:
        user.full_name = user_data.full_name

    if user_data.is_active is not None:
        user.is_active = user_data.is_active

    db.commit()
    db.refresh(user)

    return user


@router.delete("/users/{user_id}")
async def delete_admin_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin_user: AdminUser = Depends(require_super_admin)
):
    """Delete an admin user (Super Admin only)"""
    user = db.query(AdminUser).filter(AdminUser.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Admin user not found"
        )

    # Prevent deleting super admin
    if user.email == SUPER_ADMIN_EMAIL:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete super admin"
        )

    # Prevent self-deletion
    if user.id == admin_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete yourself"
        )

    db.delete(user)
    db.commit()

    return {"message": "Admin user deleted successfully"}


@router.get("/roles")
async def get_available_roles(
    admin_user: AdminUser = Depends(get_current_admin_user)
):
    """Get available admin roles and their descriptions"""
    return {
        "roles": [
            {
                "value": AdminRole.SUPER_ADMIN.value,
                "label": "Super Admin",
                "description": "Full access to all features including user management"
            },
            {
                "value": AdminRole.MARKETPLACE_ADMIN.value,
                "label": "Marketplace Admin",
                "description": "Can manage products, categories, banners, and services"
            },
            {
                "value": AdminRole.SUPPLIER_ADMIN.value,
                "label": "Supplier Admin",
                "description": "Can only add products to suppliers section"
            }
        ]
    }
