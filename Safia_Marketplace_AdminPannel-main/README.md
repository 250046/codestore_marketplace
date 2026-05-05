# Safia Marketplace — Admin Panel

React 19 + TypeScript + Vite + Tailwind 4.

This is the **internal admin panel** for managing products, categories, banners, services, suppliers, users, and roles. It talks to the same FastAPI backend as the public storefront.

- Storefront repo: [Safia_Marketplace_Frontend](https://github.com/Safia-Bakery/Safia_Marketplace_Frontend)
- Backend repo: [Safia_Marketplace_Backend](https://github.com/Safia-Bakery/Safia_Marketplace_Backend)

---

## 1. Local development

### Prerequisites
- Node.js 18+ (tested on 20+).
- The [backend](https://github.com/Safia-Bakery/Safia_Marketplace_Backend) running locally on `http://localhost:8000`.
- An admin user in the backend database (see backend README — `python create_admin.py` bootstraps `admin@safia.uz`).

### Setup
```bash
npm install
cp .env.example .env       # default points at http://localhost:8000
npm run dev                # http://localhost:5174
```

Then open <http://localhost:5174> and sign in via Google with the admin email.

> The dev server also proxies `/api/*` to `http://localhost:8000` (see [vite.config.ts](vite.config.ts)). With `VITE_API_URL` set, the in-app fetches use that absolute URL — the proxy is mainly a fallback.

---

## 2. Environment variables

| Variable | Purpose | Example |
|---|---|---|
| `VITE_API_URL` | Backend base URL (no trailing slash) | dev: `http://localhost:8000` · prod: `https://api.marketplace.safiabakery.uz` |

See [.env.example](.env.example).

---

## 3. Production build

```bash
npm ci
VITE_API_URL=https://api.marketplace.safiabakery.uz npm run build
# Output: dist/   (static files)
```

### nginx example
```nginx
server {
  listen 443 ssl http2;
  server_name admin.marketplace.safiabakery.uz;
  root /srv/safia/admin/dist;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
    try_files $uri =404;
  }
}
```

### Backend prerequisites
For admin OAuth to work in production, the backend must:
1. Be reachable at the URL you set in `VITE_API_URL`.
2. Have `https://admin.marketplace.safiabakery.uz` in its `CORS_ORIGINS`.
3. Have its `ADMIN_URL` env var set to `https://admin.marketplace.safiabakery.uz` (so OAuth redirects back here).
4. Have `https://api.marketplace.safiabakery.uz/api/auth/google/callback` registered in Google Cloud Console.
5. Have the admin's email in the `admin_users` table — admins can't self-register.

---

## 4. Auth flow

1. User clicks **Login with Google** on `/admin/login`
2. Frontend hits backend's admin login endpoint, which sets an `admin_oauth_flow` flag in the session and redirects to Google
3. Google → backend OAuth callback → backend looks up the email in `admin_users`
   - **Email not in `admin_users`** → redirect to `/admin/login?error=Access denied…`
   - **Email found** → backend signs an admin JWT, redirects to `{ADMIN_URL}/admin/callback?token=…`
4. [`AdminCallbackPage`](src/pages/admin/AdminCallbackPage.tsx) stores the token in `localStorage.admin_token` and routes to the dashboard
5. [`AdminAuthContext`](src/contexts/AdminAuthContext.tsx) reads the token and hydrates the admin user; the API helper auto-clears the token on 401

The token key (`admin_token`) is intentionally different from the storefront's (`access_token`) so a user can be signed in to both at once.

---

## 5. Available scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Vite dev server with HMR on port 5174 |
| `npm run build` | Type-check + production build into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | ESLint |

---

## 6. Tech stack

React 19 · TypeScript · Vite 7 · Tailwind 4 · React Router 7 · Lucide React (icons).
