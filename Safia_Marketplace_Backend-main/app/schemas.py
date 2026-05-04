from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    google_id: str
    profile_picture: Optional[str] = None

class UserResponse(UserBase):
    id: int
    google_id: Optional[str]
    profile_picture: Optional[str]
    is_active: bool
    is_admin: bool
    role: str = "user"  # admin, supplier, user
    created_at: datetime

    class Config:
        from_attributes = True

# Auth Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    email: Optional[str] = None

# Cart Schemas
class CartItemBase(BaseModel):
    product_id: str
    product_name: str
    product_price: float
    product_image: Optional[str] = None
    quantity: int = 1

class CartItemCreate(CartItemBase):
    pass

class CartItemUpdate(BaseModel):
    quantity: int

class CartItemResponse(CartItemBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class CartResponse(BaseModel):
    items: List[CartItemResponse]
    total_items: int
    total_amount: float

# Order Schemas
class OrderItemBase(BaseModel):
    product_id: str
    product_name: str
    product_price: float
    quantity: int
    subtotal: float

class OrderItemResponse(OrderItemBase):
    id: int

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    delivery_address: str
    phone_number: str
    notes: Optional[str] = None

class OrderResponse(BaseModel):
    id: int
    user_id: int
    total_amount: float
    status: str
    delivery_address: Optional[str]
    phone_number: Optional[str]
    notes: Optional[str]
    items: List[OrderItemResponse]
    created_at: datetime

    class Config:
        from_attributes = True


# Admin User Schemas
class AdminUserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    admin_role: str = "marketplace_admin"  # super_admin, marketplace_admin, supplier_admin

class AdminUserCreate(AdminUserBase):
    pass

class AdminUserUpdate(BaseModel):
    full_name: Optional[str] = None
    admin_role: Optional[str] = None
    is_active: Optional[bool] = None

class AdminUserResponse(AdminUserBase):
    id: int
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime] = None
    created_by_id: Optional[int] = None

    class Config:
        from_attributes = True

class AdminLoginRequest(BaseModel):
    email: EmailStr

class AdminLoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: AdminUserResponse
