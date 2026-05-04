import logging
from datetime import datetime, timedelta
from urllib.parse import urlparse

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from authlib.integrations.starlette_client import OAuth

logger = logging.getLogger(__name__)

from app.database import get_db
from app.models import User, AdminUser
from app.schemas import UserResponse
from app.core.security import create_access_token
from app.core.config import settings
from app.api.dependencies import get_current_active_user

router = APIRouter()

# Configure OAuth
oauth = OAuth()
oauth.register(
    name='google',
    client_id=settings.GOOGLE_CLIENT_ID,
    client_secret=settings.GOOGLE_CLIENT_SECRET,
    server_metadata_url='https://accounts.google.com/.well-known/openid-configuration',
    client_kwargs={'scope': 'openid email profile'}
)

@router.get("/google/login")
async def google_login(request: Request):
    """Initiate Google OAuth login"""
    referer = request.headers.get("referer")
    if referer:
        parsed = urlparse(referer)
        if parsed.scheme and parsed.netloc:
            request.session["frontend_oauth_origin"] = f"{parsed.scheme}://{parsed.netloc}"

    redirect_uri = settings.GOOGLE_REDIRECT_URI
    logger.info(f"Google login - redirect_uri: {redirect_uri}")
    logger.info(f"Google login - client_id: {settings.GOOGLE_CLIENT_ID}")
    logger.info(f"Google login - request URL: {request.url}")
    response = await oauth.google.authorize_redirect(request, redirect_uri)
    logger.info(f"Google login - response headers location: {response.headers.get('location', 'N/A')}")
    return response

@router.get("/google/callback")
async def google_callback(request: Request, db: Session = Depends(get_db)):
    """Handle Google OAuth callback for both frontend and admin panel"""
    # Check if this is an admin OAuth flow (flag set by admin google/login)
    is_admin_flow = request.session.pop('admin_oauth_flow', False)
    frontend_origin = request.session.pop('frontend_oauth_origin', settings.FRONTEND_URL)

    try:
        token = await oauth.google.authorize_access_token(request)
        user_info = token.get('userinfo')

        if not user_info:
            if is_admin_flow:
                return RedirectResponse(
                    url=f"{settings.ADMIN_URL}/login?error=Failed to get user info from Google",
                    status_code=302
                )
            raise HTTPException(status_code=400, detail="Failed to get user info")

        email = user_info.get('email', '').lower()
        full_name = user_info.get('name')
        google_id = user_info.get('sub')
        profile_picture = user_info.get('picture')

        # ── Admin flow ──
        if is_admin_flow:
            return _handle_admin_callback(email, full_name, db)

        # ── Regular user flow ──
        user = db.query(User).filter(User.email == email).first()

        if not user:
            user = User(
                email=email,
                google_id=google_id,
                full_name=full_name,
                profile_picture=profile_picture,
                is_active=True
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            user.google_id = google_id
            user.full_name = full_name
            user.profile_picture = profile_picture
            db.commit()

        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.email},
            expires_delta=access_token_expires,
            user=user
        )

        redirect_url = f"{frontend_origin}/auth/callback?token={access_token}"
        return RedirectResponse(url=redirect_url, status_code=302)

    except Exception as e:
        logger.error(f"Google OAuth callback error: {e}", exc_info=True)
        if is_admin_flow:
            return RedirectResponse(
                url=f"{settings.ADMIN_URL}/login?error=Authentication failed. Please try again.",
                status_code=302
            )
        return RedirectResponse(
            url=f"{frontend_origin}/auth/error",
            status_code=302
        )


def _handle_admin_callback(email: str, full_name: str, db: Session):
    """Handle the admin-specific part of the Google OAuth callback"""
    from app.core.rbac import AdminRole

    # Ensure super admin exists
    SUPER_ADMIN_EMAIL = "abdukhalilov.dev@gmail.com"
    super_admin = db.query(AdminUser).filter(AdminUser.email == SUPER_ADMIN_EMAIL).first()
    if not super_admin:
        super_admin = AdminUser(
            email=SUPER_ADMIN_EMAIL,
            full_name="Super Admin",
            admin_role="super_admin",
            is_active=True
        )
        db.add(super_admin)
        db.commit()

    admin_user = db.query(AdminUser).filter(AdminUser.email == email).first()

    if not admin_user:
        return RedirectResponse(
            url=f"{settings.ADMIN_URL}/login?error=Access denied. Your email ({email}) is not authorized.",
            status_code=302
        )

    if not admin_user.is_active:
        return RedirectResponse(
            url=f"{settings.ADMIN_URL}/login?error=Your account has been deactivated.",
            status_code=302
        )

    admin_user.full_name = full_name or admin_user.full_name
    admin_user.last_login = datetime.utcnow()
    db.commit()
    db.refresh(admin_user)

    access_token = create_access_token(
        data={
            "sub": admin_user.email,
            "admin_role": admin_user.admin_role,
            "admin_user_id": admin_user.id,
            "is_admin_panel": True
        }
    )

    redirect_url = f"{settings.ADMIN_URL}/admin/callback?token={access_token}"
    return RedirectResponse(url=redirect_url, status_code=302)

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_active_user)
):
    """Get current user information"""
    return current_user

@router.post("/logout")
async def logout():
    """Logout user (client-side token removal)"""
    return {"message": "Successfully logged out"}
