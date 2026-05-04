# Safia Marketplace - Frontend

React + TypeScript + Vite frontend for Safia Marketplace.

## Setup

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# Edit .env with your Supabase and API credentials

# Start development server
npm run dev
```

Frontend runs on: **http://localhost:5173**

## Environment Variables

Create `.env` file:

```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_API_URL=http://localhost:8000
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Check TypeScript types

## Backend Required

This frontend requires the backend API to be running on http://localhost:8000

See `../backend/README.md` for backend setup instructions.

## Features

- Browse products without login
- Google OAuth authentication
- Shopping cart (requires login)
- Order management
- User account page
- Responsive design

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React (icons)
- Supabase (products database)
- FastAPI backend (authentication & cart)
# Safia_Marketplace_Frontend
