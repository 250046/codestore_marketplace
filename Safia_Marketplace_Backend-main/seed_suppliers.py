"""
Seed script to populate suppliers in the database.
Creates user accounts for each supplier and links them.
Run: python seed_suppliers.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.database import SessionLocal, engine, Base
from app.models import User, Supplier

Base.metadata.create_all(bind=engine)

db = SessionLocal()

suppliers_data = [
    {
        "user": {
            "email": "supplier@safia.uz",
            "full_name": "Safia Direct",
            "role": "supplier",
        },
        "supplier": {
            "company_name": "Safia Direct",
            "slug": "safia-direct",
            "description": "Factory-direct bulk supplies at unbeatable prices. We buy in volume from textile, tech, and equipment manufacturers so you save big.",
            "logo_url": "/Photo/logo.svg",
            "cover_image_url": "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80",
            "contact_email": "supplier@safia.uz",
            "location": "Tashkent, Uzbekistan",
            "is_verified": True,
            "is_active": True,
            "total_products": 1200,
            "rating_average": 4.9,
            "rating_count": 856,
            "industries": ["Textile & Fabrics", "Tech Equipment", "KIOSK Screens", "Commercial Equipment"],
        },
    },
    {
        "user": {
            "email": "wholesale@karzinka.uz",
            "full_name": "Karzinka Wholesale",
            "role": "supplier",
        },
        "supplier": {
            "company_name": "Karzinka Wholesale",
            "slug": "karzinka",
            "description": "Fresh food products, beverages, and restaurant supplies. Trusted by 500+ businesses across Uzbekistan for quality and reliability.",
            "logo_url": "/Photo/karzinka.webp",
            "cover_image_url": "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80",
            "contact_email": "wholesale@karzinka.uz",
            "location": "Tashkent, Uzbekistan",
            "is_verified": True,
            "is_active": True,
            "total_products": 450,
            "rating_average": 4.8,
            "rating_count": 324,
            "industries": ["Food & Beverage", "Restaurant Supplies"],
        },
    },
    {
        "user": {
            "email": "info@baraka.uz",
            "full_name": "Baraka Market",
            "role": "supplier",
        },
        "supplier": {
            "company_name": "Baraka Market",
            "slug": "baraka",
            "description": "Premium halal food products and catering supplies. Serving hotels, restaurants, and catering companies with the finest ingredients.",
            "logo_url": "/Photo/baraka.png",
            "cover_image_url": "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80",
            "contact_email": "info@baraka.uz",
            "location": "Samarkand, Uzbekistan",
            "is_verified": True,
            "is_active": True,
            "total_products": 320,
            "rating_average": 4.7,
            "rating_count": 198,
            "industries": ["Food & Beverage", "Catering Supplies"],
        },
    },
    {
        "user": {
            "email": "sales@technoplus.uz",
            "full_name": "Techno Plus",
            "role": "supplier",
        },
        "supplier": {
            "company_name": "Techno Plus",
            "slug": "techno-plus",
            "description": "Professional POS systems, kitchen equipment, and restaurant technology solutions. Complete setup and support included.",
            "logo_url": "/Photo/techno.png",
            "cover_image_url": "https://images.unsplash.com/photo-1556742393-d75f468bfcb0?w=800&q=80",
            "contact_email": "sales@technoplus.uz",
            "location": "Tashkent, Uzbekistan",
            "is_verified": True,
            "is_active": True,
            "total_products": 180,
            "rating_average": 4.6,
            "rating_count": 142,
            "industries": ["Tech Equipment", "POS Systems", "Kitchen Equipment"],
        },
    },
]


def seed():
    for data in suppliers_data:
        user_data = data["user"]
        supplier_data = data["supplier"]

        # Check if supplier already exists by slug
        existing = db.query(Supplier).filter(Supplier.slug == supplier_data["slug"]).first()
        if existing:
            print(f"  Supplier '{supplier_data['company_name']}' already exists, skipping.")
            continue

        # Find or create user
        user = db.query(User).filter(User.email == user_data["email"]).first()
        if not user:
            user = User(**user_data)
            db.add(user)
            db.flush()
            print(f"  Created user: {user_data['email']}")
        else:
            user.role = "supplier"
            print(f"  User already exists: {user_data['email']}")

        # Create supplier
        supplier = Supplier(user_id=user.id, **supplier_data)
        db.add(supplier)
        db.flush()
        print(f"  Created supplier: {supplier_data['company_name']}")

    db.commit()
    print("\nDone! All suppliers seeded successfully.")


if __name__ == "__main__":
    print("Seeding suppliers...")
    seed()
    db.close()
