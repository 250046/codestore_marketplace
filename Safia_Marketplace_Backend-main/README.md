# Safia Marketplace - Backend

FastAPI + PostgreSQL backend for Safia Marketplace.

## Setup

### 1. Create PostgreSQL Database

```bash
psql -U postgres
CREATE DATABASE safia_marketplace;
\q
```

### 2. Install Dependencies

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Configure Environment

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your credentials
```

Required environment variables in `.env`:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/safia_marketplace
SECRET_KEY=your-secret-key-here
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback
FRONTEND_URL=http://localhost:5173
```

### 4. Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 Client ID
3. Add redirect URI: `http://localhost:8000/api/auth/google/callback`
4. Copy Client ID and Secret to `.env`

### 5. Run the Server

```bash
# Make sure venv is activated
python main.py
```

Backend runs on: **http://localhost:8000**

API docs: **http://localhost:8000/docs**

## Project Structure

```
backend/
├── app/
│   ├── api/                 # API endpoints
│   │   ├── auth.py         # Authentication
│   │   ├── cart.py         # Shopping cart
│   │   ├── users.py        # User management
│   │   └── products.py     # Products placeholder
│   ├── core/               # Core utilities
│   │   ├── config.py       # Configuration
│   │   └── security.py     # JWT & security
│   ├── models.py           # Database models
│   ├── schemas.py          # Pydantic schemas
│   └── database.py         # Database connection
├── main.py                 # FastAPI application
├── requirements.txt        # Python dependencies
└── .env.example           # Environment template
```

## API Endpoints

### Authentication
- `GET /api/auth/google/login` - Start Google OAuth
- `GET /api/auth/google/callback` - OAuth callback
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Cart (Requires Authentication)
- `GET /api/cart/` - Get cart
- `POST /api/cart/items` - Add to cart
- `PUT /api/cart/items/{id}` - Update quantity
- `DELETE /api/cart/items/{id}` - Remove item
- `DELETE /api/cart/clear` - Clear cart
- `POST /api/cart/checkout` - Checkout

### Orders (Requires Authentication)
- `GET /api/cart/orders` - List orders
- `GET /api/cart/orders/{id}` - Get order details

## Database Tables

- `users` - User accounts
- `cart_items` - Shopping cart items
- `orders` - Customer orders
- `order_items` - Order line items

Tables are created automatically on first run.

## Development

```bash
# Activate venv
venv\Scripts\activate

# Run server with auto-reload
python main.py
```

## Testing

Visit API documentation: http://localhost:8000/docs

Test endpoints directly in Swagger UI.

## Tech Stack

- FastAPI - Web framework
- PostgreSQL - Database
- SQLAlchemy - ORM
- Authlib - OAuth
- JWT - Token authentication
- Pydantic - Data validation
# Safia_Marketplace_Backend
