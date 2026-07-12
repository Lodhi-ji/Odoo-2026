# AssetFlow — Complete Project Plan

**Enterprise Asset & Resource Management System**  
Odoo Hackathon 2026 — updated for **split frontend / backend**.

---

## Current architecture (locked)

```
Browser
  → frontend/ (Next.js on Vercel)
  → backend/  (Express + Prisma on Render)
  → Neon PostgreSQL
  → Cloudinary (photos only)
```

| Folder | Stack | Host |
|--------|--------|------|
| `frontend/` | Next.js App Router, TypeScript, Tailwind, shadcn | **Vercel** |
| `backend/` | Express, TypeScript, Prisma, JWT, Zod | **Render** |
| DB | PostgreSQL | **Neon** |
| Media | Cloudinary | Cloudinary |

**Auth:** JWT (Bearer) from Express — **not** NextAuth / Firebase / Supabase.  
**UI data today:** Mock data in frontend until APIs are implemented (replace with `api()` calls).  
**API stubs:** All routes exist and return `501` + contract JSON — see `API_ENDPOINTS.md`.

---

## 0. Organizer evaluation alignment

| Expectation | Our approach |
|-------------|--------------|
| Relational DB, not BaaS | Neon **PostgreSQL** + Prisma schema we design |
| Build from scratch | Custom Express modules + Next.js UI |
| Minimize third-party APIs | Only **Cloudinary** for media (ephemeral host disks) |
| Dynamic data | Live Prisma queries (mock UI is temporary) |
| Validation | **Zod** on API bodies + forms |
| Team Git | Everyone commits; `feature/<module>` branches |
| Clean UI | Teal ERP shell, shadcn, consistent screens |
| DB design matters | FKs, enums, partial unique allocation index, booking exclusion constraint |

### Do not use

Firebase · Supabase · MongoDB Atlas · static JSON as final backend

### Cloudinary justification (for judges)

Vercel/Render filesystems are ephemeral. Cloudinary stores asset/maintenance photos; URLs live in Postgres. Production can swap to S3 behind the same upload endpoint.

---

## 1. Roles

| Role | Created how | Capabilities |
|------|-------------|--------------|
| **Employee** | Signup default | Own assets, book, raise maintenance, request transfer/return |
| **Department Head** | Admin promotes | Dept assets, approve dept transfers, book for dept |
| **Asset Manager** | Admin promotes | Register/allocate, approve transfers/maintenance/returns |
| **Admin** | Seed | Org setup, promote roles, audits, org analytics |

Signup = **EMPLOYEE only**. Roles only in Employee Directory.

---

## 2. Screens (frontend routes)

| # | Screen | Route | Pack |
|---|--------|-------|------|
| 1 | Login / Signup / Forgot | `/login` `/signup` `/forgot-password` | P1 |
| 2 | Dashboard | `/dashboard` | P4 |
| 3 | Organization Setup | `/org` | P1 |
| 4 | Assets + detail | `/assets` `/assets/[id]` | P2 |
| 5 | Allocations & transfers | `/allocations` | P2 |
| 6 | Bookings | `/bookings` | P3 |
| 7 | Maintenance | `/maintenance` | P3 |
| 8 | Audits | `/audits` | P4 |
| 9 | Reports | `/reports` | P4 |
| 10 | Notifications | `/notifications` | P3 |

---

## 3. Database (Prisma in `backend/prisma`)

Models: `User`, `Department`, `AssetCategory`, `Asset`, `Allocation`, `TransferRequest`, `Booking`, `MaintenanceRequest`, `AuditCycle`, `AuditAuditor`, `AuditLine`, `Notification`, `ActivityLog`, `AssetTagCounter`

### Critical business rules

1. Double allocation → **409** + current holder + transfer CTA  
2. One active allocation per asset — **partial unique index**  
3. Booking overlap → **409**; adjacent slots OK — **exclusion constraint**  
4. Maintenance → `UNDER_MAINTENANCE` only after **approve**; resolve → `AVAILABLE`  
5. Audit close: Missing → `LOST`; Damaged → `UNDER_MAINTENANCE`  
6. Overdue allocations feed dashboard + notifications  
7. Asset tags: `AF-0001`… via counter  
8. Row-scoped RBAC (`scopeToDepartment`) — not menu-only  

SQL: `backend/prisma/sql/constraints.sql`

### Shared engines (`backend/src/shared`)

- `workflow` — state transitions  
- `notifications` — emit in-app alerts  
- `activity-log` — append-only audit trail  

---

## 4. Repo layout

```
Odoo-2026/
├── frontend/          # Next.js → Vercel
├── backend/           # Express → Render
├── API_ENDPOINTS.md   # All routes to implement
├── TEAM.md            # Pack ownership
├── PROJECT_PLAN.md    # This file
├── IMPLEMENTATION_CHECKLIST.md
├── AssetFlow_Architecture.md
└── README.md
```

### Backend module pattern

`routes → controller → service → Prisma`  
Stubs use `stubHandler` until implemented.

### Frontend API helper

`frontend/src/lib/api.ts` — `NEXT_PUBLIC_API_URL` + Bearer JWT

---

## 5. Team packs

| Pack | Backend | Frontend |
|------|---------|----------|
| **P1** | `auth`, `organization` | Login, Signup, Org |
| **P2** | `assets`, `allocation` | Assets, Allocations |
| **P3** | `bookings`, `maintenance`, `notifications` | Bookings, Maintenance, Notifications |
| **P4** | `audit`, `reports` | Dashboard, Audits, Reports, Deploy |

Claim names in `TEAM.md`.

---

## 6. Build steps (updated)

| Step | Focus | Status |
|------|--------|--------|
| 0 | Repo split, FE/BE scaffold, GitHub | **Done** |
| 1 | Prisma schema + seed + constraints SQL | Schema/seed **done**; push to Neon when URL ready |
| 2 | Auth JWT + Zod + RBAC middleware | Stubbed — implement P1 |
| 3 | App shell + all UI pages (mock) | **Done** |
| 4 | Organization APIs + wire `/org` | Stubbed |
| 5 | Assets APIs + Cloudinary + wire UI | Stubbed |
| 6 | Dashboard KPIs API + wire | Stubbed |
| 7–8 | Allocation + transfer | Stubbed |
| 9 | Bookings + overlap | Stubbed |
| 10 | Maintenance workflow | Stubbed |
| 11 | Notifications + activity log | Stubbed |
| 12 | Audits | Stubbed (P1 priority) |
| 13 | Reports charts | Stubbed (P1) |
| 14 | Polish, remove mocks, deploy Vercel+Render | Pending |

Detailed checkboxes: `IMPLEMENTATION_CHECKLIST.md`  
Endpoint list: `API_ENDPOINTS.md`

---

## 7. Local run

**Backend**

```bash
cd backend
cp .env.example .env   # DATABASE_URL, JWT_SECRET, Cloudinary
npm install && npx prisma generate && npx prisma db push && npm run db:seed
npm run dev            # :5000
```

**Frontend**

```bash
cd frontend
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install && npm run dev   # :3000
```

Full guides: `backend/README.md`, `frontend/README.md`

---

## 8. Deploy

| Service | Root dir | Notes |
|---------|----------|--------|
| Render | `backend` | Env: DATABASE_URL, JWT_*, FRONTEND_URL, Cloudinary |
| Vercel | `frontend` | Env: NEXT_PUBLIC_API_URL → Render `/api` |
| Neon | — | Production DB |
| Cloudinary | — | Uploads |

---

## 9. Demo script (when APIs live)

1. Admin login → Org → promote manager  
2. Register asset + photo  
3. Allocate → conflict → transfer approve  
4. Book room → overlap rejected → valid slot  
5. Maintenance approve → Under Maintenance → resolve  
6. Show overdue + KPIs + notifications  

Seed password: **`Password123!`**

---

## 10. Definition of done

- [ ] All packs implemented (no 501 on demo path)  
- [ ] Mock data removed from critical screens  
- [ ] Neon constraints applied  
- [ ] Signup cannot self-promote  
- [ ] Double allocation + booking overlap enforced  
- [ ] Vercel + Render live  
- [ ] Whole team presents  

---

## References

- Problem statement PDF  
- Mockup: https://app.excalidraw.com/l/65VNwvy7c4X/5ceOBMjbDby  
- Architecture notes: `AssetFlow_Architecture.md`  
- Repo: https://github.com/Lodhi-ji/Odoo-2026  
