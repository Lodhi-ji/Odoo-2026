# AssetFlow

Enterprise Asset & Resource Management — Odoo Hackathon 2026

**Split architecture for Vercel + Render**

| Folder | Role | Host |
|--------|------|------|
| [`frontend/`](./frontend) | Next.js UI | **Vercel** |
| [`backend/`](./backend) | Express API + Prisma | **Render** |
| Neon | PostgreSQL | Neon |
| Cloudinary | Photos | Cloudinary |

```
Browser → Vercel (frontend) → Render (backend API) → Neon Postgres
                              ↘ Cloudinary (uploads)
```

---

## Team — claim a module

See [`TEAM.md`](./TEAM.md). Put your name in a module README before coding.

Suggested split:

| Person | Backend | Frontend screens |
|--------|---------|------------------|
| **P1** | `auth` + `organization` | Login, Signup, Org Setup |
| **P2** | `assets` + `allocation` | Assets, Allocations |
| **P3** | `bookings` + `maintenance` + `notifications` | Bookings, Maintenance, Notifications |
| **P4** | `audit` + `reports` | Dashboard, Audits, Reports, Deploy |

---

## Quick start

### 1. Backend (port 5000)

```bash
cd backend
cp .env.example .env
# fill DATABASE_URL, JWT_SECRET, Cloudinary
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

### 2. Frontend (port 3000)

```bash
cd frontend
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev
```

---

## Docs

- [`API_ENDPOINTS.md`](./API_ENDPOINTS.md) — **all API routes to assign**  
- [`TEAM.md`](./TEAM.md) — pack assignment (pages + endpoints)  
- [`PROJECT_PLAN.md`](./PROJECT_PLAN.md) — full plan  
- [`IMPLEMENTATION_CHECKLIST.md`](./IMPLEMENTATION_CHECKLIST.md) — checkboxes  
- [`AssetFlow_Architecture.md`](./AssetFlow_Architecture.md) — architecture  
- [`backend/README.md`](./backend/README.md) · [`frontend/README.md`](./frontend/README.md)

---

## Demo accounts (after seed)

Password for all: **`Password123!`**

| Role | Email |
|------|--------|
| Admin | `admin@assetflow.local` |
| Asset Manager | `manager@assetflow.local` |
| Department Head | `head@assetflow.local` |
| Employee | `priya@assetflow.local` / `raj@assetflow.local` |

---

## Git

Work on `feature/<your-module>` branches. Everyone commits. Never commit `.env`.
