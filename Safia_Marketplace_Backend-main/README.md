# Safia Marketplace — Backend

FastAPI + SQLAlchemy backend for the Safia Marketplace.

- **Local dev DB:** SQLite (zero setup)
- **Production DB:** PostgreSQL (recommended)
- **Auth:** Google OAuth 2.0 → JWT bearer tokens
- **Public API:** `/api/v1/public/*` (products, categories, services, banners, suppliers)
- **Admin API:** `/api/v1/admin/*`
- **Auth API:** `/api/auth/*`
- **Cart API:** `/api/cart/*`
- **API docs (Swagger):** `GET /docs`
- **Health check:** `GET /health`

---

## 1. Local development

### Prerequisites
- Python 3.11 or 3.12 (3.14 is too new — `passlib`/`bcrypt` may not build cleanly).
- `git`.

### Setup
```bash
# 1. Create venv & install deps
python3.12 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

# 2. Configure env
cp .env.example .env
#   Edit .env and at minimum fill GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET.
#   Defaults work with SQLite + localhost frontends out of the box.

# 3. Initialise the database (creates tables)
python -c "from app.database import engine, Base; import app.models; Base.metadata.create_all(bind=engine)"

# 4. (Optional) Seed demo data
python seed_data.py        # categories, products, banners, services
python seed_suppliers.py   # demo suppliers
python create_admin.py     # creates admin@safia.uz with role=admin

# 5. Run the dev server
python main.py             # http://localhost:8000  ·  docs at /docs
```

The first request will create `safia_marketplace.db` in the project root.

---

## 2. Environment variables

See [.env.example](.env.example) for the complete, annotated list. Quick summary:

| Variable | Purpose | Example (prod) |
|---|---|---|
| `DATABASE_URL` | SQLAlchemy URL | `postgresql+psycopg2://user:pass@host:5432/safia_marketplace` |
| `SECRET_KEY` | JWT + session signing | (64 random bytes) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth | from Google Cloud Console |
| `GOOGLE_REDIRECT_URI` | OAuth callback URL **registered with Google** | `https://api.marketplace.safiabakery.uz/api/auth/google/callback` |
| `FRONTEND_URL` | Where to redirect after OAuth | `https://marketplace.safiabakery.uz` |
| `ADMIN_URL` | Where to redirect after admin OAuth | `https://admin.marketplace.safiabakery.uz` |
| `CORS_ORIGINS` | Comma-sep list of allowed browser origins | `https://marketplace.safiabakery.uz,https://admin.marketplace.safiabakery.uz` |
| `ENVIRONMENT` | `development` or `production` | `production` |

When `ENVIRONMENT=production`, the session cookie used during OAuth is set with `Secure` so it only travels over HTTPS.

---

## 3. Production deployment (server person — read this)

Target domain: **https://marketplace.safiabakery.uz**

### 3a. Suggested topology
- API: `https://api.marketplace.safiabakery.uz` → this backend
- Storefront: `https://marketplace.safiabakery.uz` → frontend Vite build
- Admin panel: `https://admin.marketplace.safiabakery.uz` → admin Vite build

You can also serve the frontend at the apex and the admin under a path — just update `FRONTEND_URL`, `ADMIN_URL`, and the `CORS_ORIGINS` list to match.

### 3b. Database
1. Provision PostgreSQL (any managed service is fine).
2. Create a database: `CREATE DATABASE safia_marketplace;`.
3. Install the driver: `pip install psycopg2-binary` (uncomment in `requirements.txt` or add it).
4. Set `DATABASE_URL=postgresql+psycopg2://USER:PASS@HOST:5432/safia_marketplace`.
5. Initialise tables: `python -c "from app.database import engine, Base; import app.models; Base.metadata.create_all(bind=engine)"`.
6. Bootstrap the admin user: `python create_admin.py` (edit the email inside if you don't want `admin@safia.uz`).

### 3c. Google OAuth
In **Google Cloud Console → APIs & Services → Credentials**, on the OAuth 2.0 Client:
- Authorized JavaScript origins: `https://marketplace.safiabakery.uz`, `https://admin.marketplace.safiabakery.uz`
- Authorized redirect URIs: `https://api.marketplace.safiabakery.uz/api/auth/google/callback`

`GOOGLE_REDIRECT_URI` in `.env` **must match exactly** what's registered.

### 3d. Reverse proxy (nginx example)
The backend runs HTTP only — terminate TLS at nginx / Caddy / your load balancer. Forward `Host` and `X-Forwarded-Proto`:

```nginx
server {
  listen 443 ssl http2;
  server_name api.marketplace.safiabakery.uz;
  # ssl_certificate / ssl_certificate_key …

  client_max_body_size 25M;        # so image uploads aren't truncated

  location / {
    proxy_pass         http://127.0.0.1:8000;
    proxy_set_header   Host              $host;
    proxy_set_header   X-Real-IP         $remote_addr;
    proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header   X-Forwarded-Proto $scheme;
  }
}
```

### 3e. Process manager
Run uvicorn with multiple workers behind the proxy. Example systemd unit:

```ini
[Unit]
Description=Safia Marketplace API
After=network.target

[Service]
WorkingDirectory=/srv/safia/backend
EnvironmentFile=/srv/safia/backend/.env
ExecStart=/srv/safia/backend/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000 --workers 4
Restart=always
User=safia

[Install]
WantedBy=multi-user.target
```

### 3f. Persistent data on the server
- `static/uploads/` — user-uploaded images. Back this up. Mount on persistent storage.
- The PostgreSQL database — back this up.
- `.env` — store securely; never commit.

---

## 4. Project structure

```
.
├── app/
│   ├── api/               # /api/* routers
│   │   ├── auth.py            # Google OAuth + JWT
│   │   ├── cart.py            # Cart & orders
│   │   ├── users.py
│   │   ├── products.py        # placeholder; real product API is in v1/public
│   │   └── v1/
│   │       ├── admin/         # /api/v1/admin/* (requires admin JWT)
│   │       └── public/        # /api/v1/public/*
│   ├── core/
│   │   ├── config.py          # Pydantic settings (reads .env)
│   │   ├── security.py        # JWT helpers
│   │   ├── rbac.py            # role-based access control
│   │   └── upload.py          # image upload helpers
│   ├── database.py
│   ├── models.py
│   └── schemas.py
├── alembic/               # (migrations directory; tables are also auto-created in dev)
├── static/uploads/        # runtime user uploads (gitignored)
├── create_admin.py        # bootstrap an admin user
├── seed_data.py           # seed categories/products/banners/services
├── seed_suppliers.py      # seed demo suppliers
├── main.py                # FastAPI app entry point
└── requirements.txt
```

---

## 5. Common issues

- **`Directory 'static' does not exist` on startup** — fixed: `main.py` now creates it. If you still see this, run from the project root.
- **`bcrypt` build fails** — you're on Python 3.13/3.14. Use 3.11 or 3.12.
- **OAuth `redirect_uri_mismatch`** — `GOOGLE_REDIRECT_URI` in `.env` doesn't exactly match the URI registered in Google Cloud Console (scheme, host, path, no trailing slash difference).
- **CORS errors in browser console** — your frontend origin isn't in `CORS_ORIGINS`. Add it (no trailing slash).
- **Admin OAuth says "Access denied"** — the email signing in must already exist in the `admin_users` table. Add it via the admin panel (super_admin can do this) or directly in the DB.
