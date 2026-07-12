# AssetFlow

Enterprise Asset & Resource Management — **Odoo Hackathon 2026**

Split app for clean deploy and parallel team work.

| Folder | Role | Host |
|--------|------|------|
| [`frontend/`](./frontend) | Next.js UI (TypeScript, Tailwind, shadcn) | **Vercel** |
| [`backend/`](./backend) | Express API + Prisma + JWT + Zod | **Render** |
| Neon | PostgreSQL | Neon |
| Cloudinary | Asset / maintenance photos | Cloudinary |

```
Browser → Vercel (frontend)
       → Render (backend /api)
       → Neon Postgres
       ↘ Cloudinary (uploads)
```

---

## What’s already done

- Frontend: all main screens with polished UI + **mock data**
- Backend: all API routes stubbed (`501` + contract) — see [`API_ENDPOINTS.md`](./API_ENDPOINTS.md)
- Prisma schema + seed + DB constraint SQL
- Team packs in [`TEAM.md`](./TEAM.md)
- Run guides: [`frontend/README.md`](./frontend/README.md) · [`backend/README.md`](./backend/README.md)

## What teammates implement

Replace stubs with real logic and wire UI via `frontend/src/lib/api.ts`.  
Track progress in [`IMPLEMENTATION_CHECKLIST.md`](./IMPLEMENTATION_CHECKLIST.md).

---

## Team packs

| Pack | Backend modules | Frontend pages |
|------|-----------------|----------------|
| **P1** | `auth`, `organization` | `/login` `/signup` `/org` |
| **P2** | `assets`, `allocation` | `/assets` `/allocations` |
| **P3** | `bookings`, `maintenance`, `notifications` | `/bookings` `/maintenance` `/notifications` |
| **P4** | `audit`, `reports` | `/dashboard` `/audits` `/reports` + deploy |

Write your name in [`TEAM.md`](./TEAM.md) before coding. Branch: `feature/<pack-or-module>`.

---

## Quick start

### Backend — http://localhost:5000

```bash
cd backend
cp .env.example .env
# Set DATABASE_URL (Neon), JWT_SECRET, FRONTEND_URL=http://localhost:3000, Cloudinary
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Check: http://localhost:5000/api/health

### Frontend — http://localhost:3000

```bash
cd frontend
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev
```

Open: http://localhost:3000 → **Enter workspace** or **Sign in**

---

## Demo accounts (after `npm run db:seed`)

Password for all: **`Password123!`**

| Role | Email |
|------|--------|
| Admin | `admin@assetflow.local` |
| Asset Manager | `manager@assetflow.local` |
| Department Head | `head@assetflow.local` |
| Employee | `priya@assetflow.local` |
| Employee | `raj@assetflow.local` |

---

## Docs

| File | Purpose |
|------|---------|
| [`API_ENDPOINTS.md`](./API_ENDPOINTS.md) | Every API route to assign |
| [`TEAM.md`](./TEAM.md) | Ownership board |
| [`PROJECT_PLAN.md`](./PROJECT_PLAN.md) | Architecture & plan (updated) |
| [`IMPLEMENTATION_CHECKLIST.md`](./IMPLEMENTATION_CHECKLIST.md) | Progress checkboxes (updated) |
| [`AssetFlow_Architecture.md`](./AssetFlow_Architecture.md) | Architecture deep-dive |
| [`frontend/README.md`](./frontend/README.md) | Frontend run guide |
| [`backend/README.md`](./backend/README.md) | Backend run guide |

---

## Why this stack (for judges)

- **Postgres + Prisma** — real relational design, not Firebase/Supabase  
- **Express modules** — clear backend ownership for the team  
- **Next.js** — fast UI on Vercel  
- **JWT + Zod** — auth and validation we control  
- **Cloudinary** — only for images (host disks are ephemeral); core logic is ours  

---

## Git rules

- Never commit `.env` / `.env.local`
- Everyone pushes their own module commits
- Prefer `feature/...` branches, merge to `main`

Repo: https://github.com/Lodhi-ji/Odoo-2026
