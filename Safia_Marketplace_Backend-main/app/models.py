from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=True)
    google_id = Column(String, unique=True, nullable=True, index=True)
    profile_picture = Column(String, nullable=True)

    # Role-based access control
    role = Column(String, default="user", nullable=False)  # admin, supplier, user

    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)  # Legacy field for backward compatibility

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    cart_items = relationship("CartItem", back_populates="user", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="user")
    supplier = relationship("Supplier", back_populates="user", uselist=False)


class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)

    # Company info
    company_name = Column(String, nullable=False)
    slug = Column(String, unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    logo_url = Column(String, nullable=True)
    cover_image_url = Column(String, nullable=True)

    # Contact info
    contact_email = Column(String, nullable=False)
    contact_phone = Column(String, nullable=True)
    address = Column(Text, nullable=True)
    location = Column(String, nullable=True)

    # Business info
    business_license = Column(String, nullable=True)
    tax_id = Column(String, nullable=True)

    # Status
    is_verified = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    partner_since = Column(DateTime(timezone=True), server_default=func.now())

    # Stats
    total_products = Column(Integer, default=0)
    total_orders = Column(Integer, default=0)
    rating_average = Column(Float, default=0.0)
    rating_count = Column(Integer, default=0)

    # Metadata (stored as JSON)
    industries = Column(JSON, nullable=True)
    certifications = Column(JSON, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="supplier")
    products = relationship("Product", back_populates="supplier")
    categories = relationship("Category", back_populates="supplier")


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"), nullable=True)  # NULL = global category
    parent_id = Column(Integer, ForeignKey("categories.id"), nullable=True)

    name = Column(String, nullable=False)
    slug = Column(String, nullable=False, index=True)
    description = Column(Text, nullable=True)
    image_url = Column(String, nullable=True)
    icon = Column(String, nullable=True)

    # Display
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    show_on_homepage = Column(Boolean, default=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    supplier = relationship("Supplier", back_populates="categories")
    products = relationship("Product", back_populates="category")
    parent = relationship("Category", remote_side=[id], backref="subcategories")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"), nullable=True)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)

    # Basic info
    name = Column(String, nullable=False)
    slug = Column(String, unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    short_description = Column(String(500), nullable=True)

    # Product type
    product_type = Column(String, default="physical")  # physical, digital, service

    # Pricing
    price = Column(Float, nullable=False)
    compare_price = Column(Float, nullable=True)
    currency = Column(String, default="UZS")

    # Inventory
    sku = Column(String, unique=True, nullable=True, index=True)
    stock_quantity = Column(Integer, default=0)
    low_stock_threshold = Column(Integer, default=10)

    # Media (stored as JSON array of URLs)
    images = Column(JSON, nullable=True)

    # Additional info (stored as JSON)
    specifications = Column(JSON, nullable=True)
    features = Column(JSON, nullable=True)
    warranty_info = Column(String, nullable=True)
    delivery_time = Column(String, nullable=True)
    requires_installation = Column(Boolean, default=False)

    # Website preview (for digital products like websites/apps)
    website_url = Column(String, nullable=True)

    # Flags
    is_featured = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)

    # Analytics
    views_count = Column(Integer, default=0)
    rating_average = Column(Float, default=0.0)
    rating_count = Column(Integer, default=0)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    supplier = relationship("Supplier", back_populates="products")
    category = relationship("Category", back_populates="products")


class Banner(Base):
    __tablename__ = "banners"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String, nullable=False)
    subtitle = Column(String, nullable=True)
    image_url = Column(String, nullable=False)
    link_url = Column(String, nullable=True)
    button_text = Column(String, nullable=True)

    # Display
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    page = Column(String, default="home")  # home, catalog, services

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class Service(Base):
    __tablename__ = "services"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)
    slug = Column(String, unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    icon = Column(String, nullable=True)

    # Pricing
    price = Column(Float, nullable=True)
    price_type = Column(String, default="one_time")  # one_time, monthly, custom
    is_free = Column(Boolean, default=False)

    # Details (stored as JSON)
    features = Column(JSON, nullable=True)
    delivery_time = Column(String, nullable=True)

    # Display
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String, nullable=False)
    slug = Column(String, nullable=False, index=True)
    url = Column(String, nullable=False)
    icon = Column(String, nullable=True)

    # Hierarchy
    parent_id = Column(Integer, ForeignKey("menu_items.id"), nullable=True)
    menu_location = Column(String, default="main")  # main, footer, mobile

    # Display
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    parent = relationship("MenuItem", remote_side=[id], backref="children")


# Keep existing cart/order models compatible with current system
class CartItem(Base):
    __tablename__ = "cart_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(String, nullable=False)  # Keep as String for now (Supabase compatibility)
    product_name = Column(String, nullable=False)
    product_price = Column(Float, nullable=False)
    product_image = Column(String, nullable=True)
    quantity = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="cart_items")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    total_amount = Column(Float, nullable=False)
    status = Column(String, default="pending")  # pending, confirmed, shipped, delivered, cancelled
    delivery_address = Column(Text, nullable=True)
    phone_number = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    product_id = Column(String, nullable=False)
    product_name = Column(String, nullable=False)
    product_price = Column(Float, nullable=False)
    quantity = Column(Integer, nullable=False)
    subtotal = Column(Float, nullable=False)

    # Relationships
    order = relationship("Order", back_populates="items")


class AdminUser(Base):
    """
    Admin panel users with email-based authentication.
    Only assigned emails can access the admin panel.
    """
    __tablename__ = "admin_users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=True)

    # Admin role: super_admin, marketplace_admin, supplier_admin
    admin_role = Column(String, nullable=False, default="marketplace_admin")

    # Status
    is_active = Column(Boolean, default=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)

    # Who created this admin user
    created_by_id = Column(Integer, ForeignKey("admin_users.id"), nullable=True)

    # Relationships
    created_by = relationship("AdminUser", remote_side=[id], backref="created_users")
