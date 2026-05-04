from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from app.core.config import settings


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None, user=None):
    """
    Create JWT access token

    Args:
        data: Dictionary with token data (typically {"sub": email})
        expires_delta: Optional expiration time delta
        user: Optional User object to include role and user_id in token

    Returns:
        str: Encoded JWT token
    """
    to_encode = data.copy()

    # Add user-specific claims if user object provided
    if user:
        to_encode.update({
            "role": user.role,
            "user_id": user.id,
        })

    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def verify_token(token: str) -> Optional[dict]:
    """Verify and decode JWT token"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None
