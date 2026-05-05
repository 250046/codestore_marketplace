# Safia Marketplace — Storefront (Frontend)

React 18 + TypeScript + Vite + Tailwind 3.

This is the **public storefront** at `https://marketplace.safiabakery.uz`. It talks to the FastAPI backend for products, cart, orders, and Google OAuth login.

The companion **admin panel** lives in a separate repository: [Safia_Marketplace_AdminPannel](https://github.com/Safia-Bakery/Safia_Marketplace_AdminPannel).

---

## 1. Local development

### Prerequisites
- Node.js 18+ (tested on 20+).
- The [backend](https://github.com/Safia-Bakery/Safia_Marketplace_Backend) running locally on `http://localhost:8000`.

### Setup
```bash
npm install
cp .env.example .env       # default points at http://localhost:8000
npm run dev                # http://localhost:5173
```

Then open <http://localhost:5173>.

---

## 2. Environment variables

| Variable | Purpose | Example |
|---|---|---|
| `VITE_API_URL` | Backend base URL (no trailing slash) | dev: `http://localhost:8000` · prod: `https://api.marketplace.safiabakery.uz` |

See [.env.example](.env.example).

> Vite only exposes variables prefixed with `VITE_` to the browser. The value is **baked into the build** — if you change it, rerun `npm run build`.

---

## 3. Production build

```bash
npm ci
VITE_API_URL=https://api.marketplace.safiabakery.uz npm run build
# Output: dist/   (static files, serve via nginx / Caddy / any CDN)
```

### nginx example
```nginx
server {
  listen 443 ssl http2;
  server_name marketplace.safiabakery.uz;
  root /srv/safia/frontend/dist;
  index index.html;

  # SPA: every route falls back to index.html
  location / {
    try_files $uri $uri/ /index.html;
  }

  # Long-cache hashed assets
  location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
    try_files $uri =404;
  }
}
```

### Backend prerequisites
For the storefront to work in production, the backend must:
1. Be reachable at the URL you set in `VITE_API_URL`.
2. Have `https://marketplace.safiabakery.uz` in its `CORS_ORIGINS`.
3. Have its `FRONTEND_URL` set to `https://marketplace.safiabakery.uz` (so the OAuth redirect lands here).
4. Have `https://api.marketplace.safiabakery.uz/api/auth/google/callback` registered in Google Cloud Console as an authorized redirect URI.

---

## 4. Project structure

```
src/
├── App.tsx                  # routing (path-based switch, no router lib)
├── main.tsx                 # entry; mounts <App/> in StrictMode
├── components/              # reusable UI
│   ├── Header.tsx           # top bar w/ login button → avatar
│   ├── Sidebar.tsx          # left nav
│   ├── Layout.tsx           # Header + Sidebar shell
│   └── …
├── contexts/
│   ├── AuthContext.tsx      # storefront auth (token in localStorage 'access_token')
│   ├── AdminAuthContext.tsx
│   └── CartContext.tsx
├── lib/
│   ├── api.ts               # all backend calls; reads VITE_API_URL
│   └── …
└── pages/                   # one component per route
    ├── HomePage.tsx
    ├── CatalogPage.tsx
    ├── ProductDetailPage.tsx
    ├── CartPage.tsx
    ├── AccountPage.tsx
    ├── LoginPage.tsx
    ├── AuthCallbackPage.tsx # handles ?token=… from OAuth redirect
    └── …
```

---

## 5. Auth flow

1. User clicks **Login** → `GET {VITE_API_URL}/api/auth/google/login`
2. Backend redirects to Google
3. Google → `GET {VITE_API_URL}/api/auth/google/callback?code=…`
4. Backend creates/updates the user, signs a JWT, redirects to `{FRONTEND_URL}/auth/callback?token=…`
5. [`AuthCallbackPage`](src/pages/AuthCallbackPage.tsx) stores the token in `localStorage.access_token` and redirects to `/`
6. [`AuthContext`](src/contexts/AuthContext.tsx) reads the token and calls `/api/auth/me` to hydrate the user
7. [`Header`](src/components/Header.tsx) swaps the **Login** button for the user avatar

If something goes wrong, check the browser console — `AuthContext` logs `[Auth]` messages at each step.

---

## 6. Available scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Vite dev server with HMR on port 5173 |
| `npm run build` | Type-check + production build into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

---

## 7. Tech stack

React 18 · TypeScript · Vite 7 · Tailwind 3 · Lucide React (icons).
