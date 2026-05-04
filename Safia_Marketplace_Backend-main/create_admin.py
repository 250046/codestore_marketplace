"""
Script to create an admin user in the database
Run this after migrations: python create_admin.py
"""
from app.database import SessionLocal
from app.models import User


def create_admin_user():
    """Create an admin user"""
    db = SessionLocal()

    try:
        # Check if admin already exists
        admin = db.query(User).filter(User.email == "admin@safia.uz").first()

        if admin:
            print(f"✅ Admin user already exists: {admin.email}")
            print(f"   Role: {admin.role}")
            print(f"   ID: {admin.id}")
            return

        # Create new admin user
        admin = User(
            email="admin@safia.uz",
            full_name="Admin User",
            role="admin",  # Set role as admin
            is_admin=True,  # For backward compatibility
            is_active=True
        )

        db.add(admin)
        db.commit()
        db.refresh(admin)

        print("✅ Admin user created successfully!")
        print(f"   Email: {admin.email}")
        print(f"   Role: {admin.role}")
        print(f"   ID: {admin.id}")
        print("\n⚠️  IMPORTANT: You need to login via Google OAuth with this email address")
        print("   The Google account with email 'admin@safia.uz' will be linked to this admin account")

    except Exception as e:
        print(f"❌ Error creating admin user: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    print("Creating admin user...")
    create_admin_user()
