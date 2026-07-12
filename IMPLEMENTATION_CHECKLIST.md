# AssetFlow — Implementation Checklist

**How to use:** `[ ]` → `[x]` when done.  
**Stack (updated):** `frontend/` Next.js + `backend/` Express + Prisma + Neon + JWT + Zod + Cloudinary  

**Related:** `PROJECT_PLAN.md` · `API_ENDPOINTS.md` · `TEAM.md` · `frontend/README.md` · `backend/README.md`

---

## Progress overview

| Step | Name | Priority | Status |
|------|------|----------|--------|
| 0 | Project bootstrap (split FE/BE) | P0 | [x] |
| 1 | Prisma schema & seed | P0 | [x] |
| 2 | Auth JWT + RBAC | P0 | [ ] stubs only |
| 3 | App shell & all UI pages | P0 | [x] mock UI |
| 4 | Organization Setup | P0 | [ ] stubs + UI shell |
| 5 | Assets | P0 | [ ] stubs + UI shell |
| 6 | Dashboard KPIs | P0 | [ ] stubs + UI shell |
| 7 | Allocation & overdue | P0 | [ ] stubs + UI shell |
| 8 | Transfer workflow | P0 | [ ] stubs + UI shell |
| 9 | Resource booking | P0 | [ ] stubs + UI shell |
| 10 | Maintenance | P0 | [ ] stubs + UI shell |
| 11 | Notifications & activity | P0 | [ ] stubs + UI shell |
| 12 | Audits | P1 | [ ] stubs + UI shell |
| 13 | Reports | P1 | [ ] stubs + UI shell |
| 14 | Polish, remove mocks, deploy | P0 | [ ] |

**Legend:** `[x]` done · `[~]` partial · `[ ]` not started  
**Overall:** Skeleton shipped; feature implementation open for packs P1–P4

---

## STEP 0 — Project bootstrap `[x]`

- [x] Split repo into `frontend/` + `backend/`
- [x] Express app + module folders + middleware stubs
- [x] Next.js app + Tailwind + shadcn UI kit
- [x] GitHub remote: https://github.com/Lodhi-ji/Odoo-2026
- [x] Root docs: README, TEAM, API_ENDPOINTS, plans
- [x] `.gitignore` excludes `.env`
- [x] No Firebase / Supabase / Mongo SDKs

---

## STEP 1 — Prisma schema & seed `[x]`

- [x] Full schema in `backend/prisma/schema.prisma`
- [x] Enums for roles, asset status, booking, maintenance, audit
- [x] Models: User, Department, Category, Asset, Allocation, Transfer, Booking, Maintenance, Audit*, Notification, ActivityLog, AssetTagCounter
- [x] `backend/prisma/seed.ts` (demo users + assets)
- [x] `backend/prisma/sql/constraints.sql` (partial unique + booking exclusion)
- [x] Team Neon `DATABASE_URL` filled in `backend/.env`
- [x] `npx prisma db push` against Neon
- [x] `npm run db:seed` against Neon
- [x] Run constraints SQL against Neon
- [x] Confirm seed users created

---

## STEP 2 — Auth (JWT) + RBAC `[ ]` — Pack P1

### Backend

- [ ] `POST /api/auth/signup` — always `EMPLOYEE`, bcrypt, Zod
- [ ] `POST /api/auth/login` — JWT `{ id, email, role, departmentId, name }`
- [ ] `GET /api/auth/me` — Bearer required
- [ ] `POST /api/auth/forgot-password` (stub OK)
- [ ] Invalid email / short password → clear 400 errors
- [ ] Wire `authMiddleware` + `requireRole` on protected routes

### Frontend

- [ ] Login calls API, `setToken`, redirect `/dashboard`
- [ ] Signup calls API (no role picker)
- [ ] Show field errors from Zod/API
- [ ] Protect dashboard routes if no token (optional middleware)

---

## STEP 3 — App shell & UI pages `[x]`

- [x] Sidebar layout (dashboard group)
- [x] Landing, login, signup, forgot-password
- [x] Dashboard, org, assets, asset detail, allocations, bookings, maintenance, audits, reports, notifications
- [x] Mock data for visual demo (`src/lib/mock-data.ts`)
- [x] Status badges + page headers
- [ ] Replace mocks with live `api()` calls (per pack)

---

## STEP 4 — Organization `[ ]` — Pack P1

### Backend `/api/organization/*`

- [ ] Departments CRUD + parent cycle check + deactivate 409
- [ ] Categories CRUD + customFields
- [ ] Employees list + promote role / assign dept (Admin only)
- [ ] Non-admin → 403

### Frontend `/org`

- [ ] Wire 3 tabs to APIs (remove static mock where live)

---

## STEP 5 — Assets `[ ]` — Pack P2

### Backend `/api/assets/*`

- [ ] List + filters
- [ ] Create + auto `AF-XXXX` + AVAILABLE
- [ ] Upload → Cloudinary
- [ ] Get by id + allocation/maintenance history
- [ ] Patch (no free status edits)

### Frontend `/assets`, `/assets/[id]`

- [ ] Wire register, table, detail, photo upload

---

## STEP 6 — Dashboard KPIs `[ ]` — Pack P4

- [ ] `GET /api/reports/dashboard` role-scoped counts
- [ ] Overdue list separate from upcoming
- [ ] Wire `/dashboard` cards + overdue section
- [ ] Quick actions already linked in UI

---

## STEP 7 — Allocation & overdue `[ ]` — Pack P2

- [ ] `POST /api/allocations` — 409 + holder on conflict
- [ ] Partial unique index enforced
- [ ] Return → AVAILABLE + notes
- [ ] Overdue cron/flag + notifications
- [ ] Wire `/allocations` tabs

---

## STEP 8 — Transfer `[ ]` — Pack P2

- [ ] Create / list transfers
- [ ] Approve (transaction re-allocate) / reject
- [ ] Wire transfer UI actions

---

## STEP 9 — Bookings `[ ]` — Pack P3

- [ ] List shared resources + bookings
- [ ] Create with overlap 409 (app + DB exclusion)
- [ ] Cancel / reschedule
- [ ] Wire `/bookings` calendar + table

---

## STEP 10 — Maintenance `[ ]` — Pack P3

- [ ] Raise / list
- [ ] Approve → UNDER_MAINTENANCE; reject
- [ ] Assign / start / resolve → AVAILABLE
- [ ] Use shared workflow transitions
- [ ] Wire `/maintenance`

---

## STEP 11 — Notifications & activity `[ ]` — Pack P3

- [ ] Emit from other modules via shared helpers
- [ ] List / mark read / read-all
- [ ] Activity log for Admin/Manager
- [ ] Wire `/notifications`

---

## STEP 12 — Audits `[ ]` — Pack P4 (P1 priority)

- [ ] Create cycle, assign auditors, mark lines
- [ ] Discrepancy query (not a table)
- [ ] Close: Missing→LOST, Damaged→UNDER_MAINTENANCE
- [ ] Wire `/audits`

---

## STEP 13 — Reports `[ ]` — Pack P4

- [ ] Utilization, maintenance frequency, dept allocation, heatmap
- [ ] CSV export
- [ ] Wire `/reports` (replace placeholder bars with API data)

---

## STEP 14 — Polish & deploy `[ ]`

- [ ] Remove mock-data from screens with live APIs
- [ ] Toasts, loading, empty states
- [ ] Deploy backend → Render
- [ ] Deploy frontend → Vercel (`NEXT_PUBLIC_API_URL`)
- [ ] Production smoke test (demo script)
- [ ] README demo accounts verified
- [ ] Every teammate has commits + presents their pack

---

## Cross-cutting

- [ ] Zod on every mutating API
- [ ] Transactions for allocate / transfer / booking / maintenance approve
- [ ] Row-level dept scoping for Department Head
- [ ] No secrets in Git
- [ ] Everyone uses `feature/*` branches

---

## Daily tracker

| Day | Focus | Done | Blockers |
|-----|--------|------|----------|
| | P1 Auth+Org | | |
| | P2 Assets+Alloc | | |
| | P3 Book+Maint+Notif | | |
| | P4 Dash+Audit+Reports+Deploy | | |
