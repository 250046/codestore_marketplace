"""
Seed script to populate PostgreSQL with all product/category/service/banner data
from the frontend fallback data.
Run: python seed_data.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.database import SessionLocal, engine, Base
from app.models import Category, Product, Banner, Service

# Create tables if they don't exist
Base.metadata.create_all(bind=engine)

db = SessionLocal()

def seed():
    # Check if data already exists
    existing_categories = db.query(Category).filter(Category.supplier_id.is_(None)).count()
    existing_products = db.query(Product).count()

    if existing_categories > 0 or existing_products > 0:
        print(f"Data already exists: {existing_categories} categories, {existing_products} products")
        response = input("Do you want to delete existing data and re-seed? (y/n): ")
        if response.lower() != 'y':
            print("Aborted.")
            return
        # Delete existing data
        db.query(Product).delete()
        db.query(Service).delete()
        db.query(Banner).delete()
        db.query(Category).filter(Category.supplier_id.is_(None)).delete()
        db.commit()
        print("Existing data deleted.")

    # ========== CATEGORIES ==========
    categories_data = [
        {
            "name": "IT Technology",
            "slug": "it-technology",
            "description": "Websites, hosting, domains, online tools for your business",
            "image_url": "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
            "icon": "Cpu",
            "sort_order": 1,
            "is_active": True,
            "show_on_homepage": True,
        },
        {
            "name": "Plugins",
            "slug": "plugins",
            "description": "IIKO plugins and integrations.",
            "image_url": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
            "icon": "Plug",
            "sort_order": 2,
            "is_active": True,
            "show_on_homepage": True,
        },
        {
            "name": "Technical Equipments",
            "slug": "technical-equipments",
            "description": "Store and kitchen technical equipment.",
            "image_url": "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80",
            "icon": "Wrench",
            "sort_order": 3,
            "is_active": True,
            "show_on_homepage": True,
        },
        {
            "name": "Training Centre",
            "slug": "training-centre",
            "description": "Professional training programs for teams.",
            "image_url": "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80",
            "icon": "BookOpen",
            "sort_order": 4,
            "is_active": True,
            "show_on_homepage": True,
        },
        {
            "name": "Food and Catering",
            "slug": "food-and-catering",
            "description": "Food, catering, and kitchen supplies.",
            "image_url": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80",
            "icon": "Utensils",
            "sort_order": 5,
            "is_active": True,
            "show_on_homepage": True,
        },
        {
            "name": "Packaging & Consumables",
            "slug": "packaging-consumables",
            "description": "Boxes, bags, labels, disposable items",
            "image_url": "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80",
            "icon": "Package",
            "sort_order": 6,
            "is_active": True,
            "show_on_homepage": True,
        },
        {
            "name": "Technical Equipment",
            "slug": "technical-equipment",
            "description": "Store and kitchen technical equipment.",
            "image_url": "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80",
            "icon": "Wrench",
            "sort_order": 7,
            "is_active": True,
            "show_on_homepage": False,
        },
        {
            "name": "Engineering Equipment",
            "slug": "engineering-equipment",
            "description": "Engineering and industrial equipment.",
            "image_url": "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80",
            "icon": "Settings",
            "sort_order": 8,
            "is_active": True,
            "show_on_homepage": False,
        },
        {
            "name": "Furniture",
            "slug": "furniture",
            "description": "Office and restaurant furniture.",
            "image_url": "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
            "icon": "Armchair",
            "sort_order": 9,
            "is_active": True,
            "show_on_homepage": False,
        },
    ]

    category_map = {}  # slug -> Category object
    for cat_data in categories_data:
        cat = Category(**cat_data)
        db.add(cat)
        db.flush()  # Get the ID
        category_map[cat.slug] = cat
        print(f"  Created category: {cat.name} (id={cat.id})")

    # ========== PRODUCTS ==========
    # Map old category slugs to category objects
    cat_slug_map = {
        "cat-food": "food-and-catering",
        "cat-it": "it-technology",
        "cat-equipment": "technical-equipments",
        "cat-plugins": "plugins",
        "cat-training": "training-centre",
        "cat-packaging": "packaging-consumables",
    }

    products_data = [
        {
            "name": "Corporate Celebration Cake",
            "slug": "corporate-celebration-cake",
            "description": "Premium cake for office events and celebrations. Our expert bakers create beautiful, delicious cakes perfect for any corporate occasion. Each cake is made fresh with high-quality ingredients and can be customized to match your event theme.",
            "short_description": "Premium cake for office events and celebrations",
            "images": ["https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80"],
            "price": 85000,
            "currency": "UZS",
            "delivery_time": "24-48 hours",
            "category_slug": "food-and-catering",
            "is_featured": True,
            "stock_quantity": 10,
            "views_count": 150,
            "rating_average": 4.8,
            "rating_count": 24,
        },
        {
            "name": "Professional Website Package",
            "slug": "professional-website-package",
            "description": "Full-featured restaurant website including menu management, online ordering system, mobile-responsive design, and SEO optimization. Perfect for restaurants, cafes, and food businesses looking to establish a strong online presence.",
            "short_description": "Complete restaurant website with online ordering",
            "images": ["https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80"],
            "price": 1500000,
            "currency": "UZS",
            "delivery_time": "7 days",
            "category_slug": "it-technology",
            "is_featured": True,
            "stock_quantity": 50,
            "views_count": 320,
            "rating_average": 4.9,
            "rating_count": 32,
            "website_url": "https://blursec.uz",
        },
        {
            "name": "QR Menu System",
            "slug": "qr-menu-system",
            "description": "Digital menu with QR code access. Customers can scan and view your full menu on their phones. Easy to update, no printing costs, and includes analytics on popular items.",
            "short_description": "Digital menu with QR code access",
            "images": ["https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80"],
            "price": 350000,
            "currency": "UZS",
            "delivery_time": "3 days",
            "category_slug": "it-technology",
            "is_featured": True,
            "stock_quantity": 100,
            "views_count": 280,
            "rating_average": 4.7,
            "rating_count": 18,
            "website_url": "https://axiomfx.io",
        },
        {
            "name": "POS Terminal Complete Set",
            "slug": "pos-terminal-complete-set",
            "description": "All-in-one POS system for restaurants. Includes hardware, software installation, and training. Process payments, manage orders, and track inventory all in one place.",
            "short_description": "All-in-one POS system for restaurants",
            "images": ["https://images.unsplash.com/photo-1556742393-d75f468bfcb0?w=800&q=80"],
            "price": 3500000,
            "currency": "UZS",
            "delivery_time": "3-5 days",
            "category_slug": "technical-equipments",
            "is_featured": True,
            "stock_quantity": 25,
            "views_count": 420,
            "rating_average": 4.9,
            "rating_count": 45,
        },
        {
            "name": "IIKO Integration Plugin",
            "slug": "iiko-integration-plugin",
            "description": "Seamless integration with IIKO POS system. Connect your existing systems and automate your workflow. Includes setup and configuration support.",
            "short_description": "Seamless integration with IIKO POS system",
            "images": ["https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80"],
            "price": 800000,
            "currency": "UZS",
            "delivery_time": "1-2 days",
            "category_slug": "plugins",
            "is_featured": False,
            "stock_quantity": 200,
            "views_count": 180,
            "rating_average": 4.6,
            "rating_count": 12,
        },
        {
            "name": "Commercial Kitchen Mixer",
            "slug": "commercial-kitchen-mixer",
            "description": "Heavy-duty mixer for professional kitchens. Powerful motor, multiple speed settings, and durable construction for daily commercial use.",
            "short_description": "Heavy-duty mixer for professional kitchens",
            "images": ["https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800&q=80"],
            "price": 2800000,
            "currency": "UZS",
            "delivery_time": "5-7 days",
            "category_slug": "technical-equipments",
            "is_featured": False,
            "stock_quantity": 15,
            "views_count": 95,
            "rating_average": 4.5,
            "rating_count": 8,
        },
        {
            "name": "Staff Training Program",
            "slug": "staff-training-program",
            "description": "Comprehensive training for restaurant staff. Covers customer service, food safety, POS operation, and team management. Conducted by experienced trainers.",
            "short_description": "Comprehensive training for restaurant staff",
            "images": ["https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80"],
            "price": 1200000,
            "currency": "UZS",
            "delivery_time": "2 weeks",
            "category_slug": "training-centre",
            "is_featured": False,
            "stock_quantity": 30,
            "views_count": 140,
            "rating_average": 4.8,
            "rating_count": 15,
        },
        {
            "name": "Eco-Friendly Packaging Set",
            "slug": "eco-friendly-packaging-set",
            "description": "Biodegradable food containers and bags. Environmentally conscious packaging solutions for takeaway and delivery services. Includes various sizes and types.",
            "short_description": "Biodegradable food containers and bags",
            "images": ["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80"],
            "price": 450000,
            "currency": "UZS",
            "delivery_time": "2-3 days",
            "category_slug": "packaging-consumables",
            "is_featured": False,
            "stock_quantity": 500,
            "views_count": 210,
            "rating_average": 4.4,
            "rating_count": 28,
        },
        {
            "name": "Catering Service Package",
            "slug": "catering-service-package",
            "description": "Full catering service for corporate events. Professional staff, quality food, and complete setup. Customizable menu options available.",
            "short_description": "Full catering service for corporate events",
            "images": ["https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80"],
            "price": 5000000,
            "currency": "UZS",
            "delivery_time": "Custom",
            "category_slug": "food-and-catering",
            "is_featured": False,
            "stock_quantity": 20,
            "views_count": 175,
            "rating_average": 4.9,
            "rating_count": 52,
        },
        {
            "name": "Domain & Hosting Annual",
            "slug": "domain-hosting-annual",
            "description": "One year of domain registration and hosting. Fast, reliable servers with 99.9% uptime guarantee. Includes SSL certificate and email accounts.",
            "short_description": "One year of domain registration and hosting",
            "images": ["https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80"],
            "price": 250000,
            "currency": "UZS",
            "delivery_time": "24 hours",
            "category_slug": "it-technology",
            "is_featured": False,
            "stock_quantity": 1000,
            "views_count": 390,
            "rating_average": 4.7,
            "rating_count": 67,
            "website_url": "https://blurmedia.net",
        },
        {
            "name": "Online Ordering Plugin",
            "slug": "online-ordering-plugin",
            "description": "Add online ordering to your existing website. Customers can browse menu, customize orders, and pay online. Integrates with popular payment gateways.",
            "short_description": "Add online ordering to your existing website",
            "images": ["https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&q=80"],
            "price": 600000,
            "currency": "UZS",
            "delivery_time": "2-3 days",
            "category_slug": "plugins",
            "is_featured": False,
            "stock_quantity": 150,
            "views_count": 220,
            "rating_average": 4.5,
            "rating_count": 23,
        },
        {
            "name": "Industrial Refrigerator",
            "slug": "industrial-refrigerator",
            "description": "Large capacity commercial refrigerator. Energy efficient, temperature controlled, and built for heavy use. Perfect for restaurants and food storage.",
            "short_description": "Large capacity commercial refrigerator",
            "images": ["https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=800&q=80"],
            "price": 8500000,
            "currency": "UZS",
            "delivery_time": "7-10 days",
            "category_slug": "technical-equipments",
            "is_featured": False,
            "stock_quantity": 8,
            "views_count": 110,
            "rating_average": 4.6,
            "rating_count": 11,
        },
        {
            "name": "Office Lunch Box Set",
            "slug": "office-lunch-box-set",
            "description": "Ready-made food packages for corporate lunch. Fresh, healthy meals delivered to your office.",
            "short_description": "Ready-made food packages for corporate lunch",
            "images": ["https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80"],
            "price": 25000,
            "currency": "UZS",
            "delivery_time": "2-4 hours",
            "category_slug": "food-and-catering",
            "is_featured": False,
            "stock_quantity": 100,
            "views_count": 85,
            "rating_average": 4.3,
            "rating_count": 15,
        },
    ]

    for prod_data in products_data:
        cat_slug = prod_data.pop("category_slug")
        cat = category_map.get(cat_slug)
        if cat:
            prod_data["category_id"] = cat.id
        product = Product(**prod_data)
        db.add(product)
        db.flush()
        print(f"  Created product: {product.name} (id={product.id})")

    # ========== BANNERS ==========
    banners_data = [
        {
            "title": "Complete Business Solutions for Restaurants",
            "subtitle": "Everything from cakes to POS systems in one marketplace",
            "image_url": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1920&q=80",
            "link_url": "/catalog",
            "button_text": "Browse Catalog",
            "sort_order": 1,
            "is_active": True,
            "page": "home",
        },
        {
            "title": "Professional Kitchen Equipment",
            "subtitle": "High-quality equipment for your commercial kitchen",
            "image_url": "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1920&q=80",
            "link_url": "/catalog/technical-equipments",
            "button_text": "Shop Equipment",
            "sort_order": 2,
            "is_active": True,
            "page": "home",
        },
        {
            "title": "Digital Solutions for Growth",
            "subtitle": "Streamline your operations with our software solutions",
            "image_url": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1920&q=80",
            "link_url": "/services",
            "button_text": "View Services",
            "sort_order": 3,
            "is_active": True,
            "page": "home",
        },
    ]

    for banner_data in banners_data:
        banner = Banner(**banner_data)
        db.add(banner)
        db.flush()
        print(f"  Created banner: {banner.title} (id={banner.id})")

    # ========== SERVICES ==========
    services_data = [
        {
            "name": "Website Development",
            "slug": "website-development",
            "description": "Professional restaurant or business website",
            "icon": "Globe",
            "price": 1500000,
            "price_type": "one_time",
            "is_free": False,
            "delivery_time": "7-10 days",
            "sort_order": 1,
            "is_active": True,
        },
        {
            "name": "Hosting & Domain",
            "slug": "hosting-domain",
            "description": "Annual hosting package with domain registration",
            "icon": "Server",
            "price": 250000,
            "price_type": "monthly",
            "is_free": False,
            "delivery_time": "24 hours",
            "sort_order": 2,
            "is_active": True,
        },
        {
            "name": "Online Ordering System",
            "slug": "online-ordering-system",
            "description": "Complete online ordering integration",
            "icon": "ShoppingCart",
            "price": 800000,
            "price_type": "one_time",
            "is_free": False,
            "delivery_time": "5 days",
            "sort_order": 3,
            "is_active": True,
        },
        {
            "name": "SEO Package",
            "slug": "seo-package",
            "description": "Local SEO optimization for restaurants",
            "icon": "Search",
            "price": 500000,
            "price_type": "monthly",
            "is_free": False,
            "delivery_time": "2 weeks",
            "sort_order": 4,
            "is_active": True,
        },
        {
            "name": "POS System Setup",
            "slug": "pos-system-setup",
            "description": "Complete POS installation and training",
            "icon": "Monitor",
            "price": None,
            "price_type": "custom",
            "is_free": False,
            "delivery_time": "Contact us",
            "sort_order": 5,
            "is_active": True,
        },
        {
            "name": "Social Media Management",
            "slug": "social-media-management",
            "description": "Monthly social media content and management",
            "icon": "Share2",
            "price": 400000,
            "price_type": "monthly",
            "is_free": False,
            "delivery_time": "Ongoing",
            "sort_order": 6,
            "is_active": True,
        },
        {
            "name": "Mobile App Development",
            "slug": "mobile-app-development",
            "description": "Custom mobile app for your restaurant",
            "icon": "Smartphone",
            "price": 3500000,
            "price_type": "one_time",
            "is_free": False,
            "delivery_time": "30 days",
            "sort_order": 7,
            "is_active": True,
        },
        {
            "name": "Brand Identity Design",
            "slug": "brand-identity-design",
            "description": "Logo, menu design, and brand materials",
            "icon": "Palette",
            "price": 800000,
            "price_type": "one_time",
            "is_free": False,
            "delivery_time": "14 days",
            "sort_order": 8,
            "is_active": True,
        },
        {
            "name": "Staff Training",
            "slug": "staff-training-service",
            "description": "POS and service training for your team",
            "icon": "GraduationCap",
            "price": 600000,
            "price_type": "one_time",
            "is_free": False,
            "delivery_time": "3 days",
            "sort_order": 9,
            "is_active": True,
        },
    ]

    for svc_data in services_data:
        service = Service(**svc_data)
        db.add(service)
        db.flush()
        print(f"  Created service: {service.name} (id={service.id})")

    db.commit()
    print(f"\nSeeding complete!")
    print(f"  Categories: {len(categories_data)}")
    print(f"  Products: {len(products_data)}")
    print(f"  Banners: {len(banners_data)}")
    print(f"  Services: {len(services_data)}")


if __name__ == "__main__":
    print("Seeding Safia Marketplace database...")
    seed()
    db.close()
