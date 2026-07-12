# AssetFlow — Implementation Checklist

**How to use:** Change `[ ]` → `[x]` when a task is done.  
**Stack:** Next.js + TypeScript + Neon Postgres + Prisma + NextAuth + Zod + Cloudinary + Tailwind/shadcn  

**Related:** `PROJECT_PLAN.md` (strategy) · this file (day-to-day progress)

---

## Progress overview

Mark a step complete only when **all** its boxes are `[x]`.

| Step | Name | Priority | Status |
|------|------|----------|--------|
| 0 | Project bootstrap | P0 | [ ] |
| 1 | Prisma schema & seed | P0 | [ ] |
| 2 | Auth + RBAC | P0 | [ ] |
| 3 | App shell & layout | P0 | [ ] |
| 4 | Organization Setup | P0 | [ ] |
| 5 | Asset Registration & Directory | P0 | [ ] |
| 6 | Dashboard KPIs | P0 | [ ] |
| 7 | Allocation, Return & Overdue | P0 | [ ] |
| 8 | Transfer Workflow | P0 | [ ] |
| 9 | Resource Booking | P0 | [ ] |
| 10 | Maintenance Management | P0 | [ ] |
| 11 | Notifications & Activity Logs | P0 | [ ] |
| 12 | Asset Audit Cycles | P1 | [ ] |
| 13 | Reports & Analytics | P1 | [ ] |
| 14 | Polish, Demo & Deploy | P0 | [ ] |

**Overall:** `0 / 15` steps complete

---

## STEP 0 — Project bootstrap

**Goal:** App runs; Neon + Prisma + Tailwind + shadcn wired.

### Setup

- [ ] Create Next.js app (TypeScript, App Router, Tailwind, ESLint)
- [ ] Initialize Git repo (`git init`) if needed
- [ ] Create `.gitignore` (node_modules, .env, .next, etc.)
- [ ] Create Neon project (or Docker Postgres)
- [ ] Copy `DATABASE_URL` into `.env`
- [ ] Create `.env.example` (no secrets)
- [ ] Install deps: `prisma`, `@prisma/client`, `next-auth`, `bcryptjs`, `zod`, `@tanstack/react-query`, `cloudinary`, `recharts`, `date-fns`
- [ ] Confirm **no** Firebase / Supabase / Mongo SDKs installed
- [ ] Run `npx prisma init`
- [ ] Set Prisma provider to `postgresql`
- [ ] Create `src/lib/prisma.ts` (singleton client)
- [ ] Init shadcn/ui
- [ ] Add shadcn components: button, input, label, form, table, dialog, tabs, select, badge, card, calendar, sheet, dropdown-menu, toast/sonner, textarea, checkbox, separator, avatar
- [ ] Create Cloudinary account + `assetflow` folder
- [ ] Add Cloudinary env vars to `.env`
- [ ] Create `src/lib/cloudinary.ts` stub
- [ ] Verify `npm run dev` starts with no errors
- [ ] Verify Prisma can connect to Neon (`npx prisma db pull` or simple query)
- [ ] Render a test shadcn Button on home page

### Step 0 done when

- [ ] Dev server works
- [ ] DB connection works
- [ ] UI kit ready

---

## STEP 1 — Prisma schema & seed

**Goal:** Full relational model + demo data on Neon.

### Enums

- [ ] `UserRole` — ADMIN, ASSET_MANAGER, DEPARTMENT_HEAD, EMPLOYEE
- [ ] `AssetStatus` — AVAILABLE, ALLOCATED, RESERVED, UNDER_MAINTENANCE, LOST, RETIRED, DISPOSED
- [ ] `TransferStatus` — REQUESTED, APPROVED, REJECTED, COMPLETED
- [ ] `BookingStatus` — UPCOMING, ONGOING, COMPLETED, CANCELLED
- [ ] `MaintenanceStatus` — PENDING, APPROVED, REJECTED, TECHNICIAN_ASSIGNED, IN_PROGRESS, RESOLVED
- [ ] `MaintenancePriority` — LOW, MEDIUM, HIGH, CRITICAL
- [ ] `AuditLineResult` — VERIFIED, MISSING, DAMAGED
- [ ] `DepartmentStatus` / user active flags as needed

### Models

- [ ] `User` (name, email, passwordHash, role, departmentId, isActive, …)
- [ ] NextAuth tables: `Account`, `Session`, `VerificationToken` (if using adapter)
- [ ] `Department` (name, headId, parentId, status)
- [ ] `AssetCategory` (name, description, optionalFields JSON)
- [ ] `Asset` (assetTag, name, categoryId, serial, dates, cost, condition, location, photoUrl, isSharedBookable, status, …)
- [ ] `Allocation` (assetId, userId?, departmentId?, expectedReturnDate, returnedAt, conditionNotes, isOverdue, …)
- [ ] `TransferRequest` (assetId, fromUserId, toUserId, status, requestedBy, approvedBy, …)
- [ ] `Booking` (assetId, userId, startAt, endAt, status, …)
- [ ] `MaintenanceRequest` (assetId, raisedById, description, priority, photoUrl, status, technicianId, …)
- [ ] `AuditCycle` (title, scopeDeptId?, location?, startDate, endDate, status/closed, …)
- [ ] `AuditCycleAuditor` (cycleId, userId) or similar M2M
- [ ] `AuditLine` (cycleId, assetId, result, notes, markedById)
- [ ] `Notification` (userId, type, title, message, link?, isRead, createdAt)
- [ ] `ActivityLog` (required — append-only: actorId, action, entityType, entityId, before/after JSON, createdAt)
- [ ] `AssetTagCounter` or equivalent for `AF-0001` sequence
- [ ] Discrepancy report = query/view only (no writable DiscrepancyReport table)

### Constraints & indexes (required for judges)

- [ ] Unique: `User.email`
- [ ] Unique: `Asset.assetTag`
- [ ] **Partial unique index:** one active allocation per asset (`returned_at IS NULL` or `status = active`)
- [ ] **Exclusion constraint:** no overlapping bookings (`btree_gist` + `tsrange` on active statuses)
- [ ] Index: Asset status, category, location
- [ ] Index: Booking assetId + startAt/endAt
- [ ] Relations + `onDelete` rules documented

### Seed

- [ ] Create `prisma/seed.ts`
- [ ] Wire seed script in `package.json`
- [ ] Seed 1 Admin
- [ ] Seed 1 Asset Manager
- [ ] Seed 1 Department Head
- [ ] Seed 2–3 Employees
- [ ] Seed 2 Departments (with hierarchy optional)
- [ ] Seed 3 Categories (Electronics, Furniture, Vehicles or similar)
- [ ] Seed 5–8 Assets (mix allocatable + shared/bookable)
- [ ] Run `npx prisma db push`
- [ ] Run `npx prisma db seed`
- [ ] Confirm tables in Neon console
- [ ] Confirm seed users queryable
- [ ] Confirm tags like `AF-0001` exist
- [ ] Draw/export ER diagram screenshot for README later

### Step 1 done when

- [ ] Full schema on Neon
- [ ] Seed data ready for demo

---

## STEP 2 — Auth (NextAuth) + RBAC

**Goal:** Login/signup; signup = Employee only; role-protected routes.

### Backend / lib

- [ ] Install/configure NextAuth v5
- [ ] Credentials provider (email + password)
- [ ] bcrypt hash on signup / compare on login
- [ ] JWT session includes `id`, `role`, `departmentId`, `name`, `email`
- [ ] `src/lib/auth.ts` (auth config + `auth()` helper)
- [ ] `src/lib/rbac.ts` — `requireAuth`, `requireRole`, `scopeToDepartment` (row-level)
- [ ] `src/lib/shared/workflow.ts` — transition tables stub
- [ ] `src/lib/shared/notifications.ts` — emit helper stub
- [ ] `src/lib/shared/activity-log.ts` — append-only write helper stub
- [ ] `src/lib/validations/auth.ts` — Zod: email, password min 8, name required
- [ ] `POST /api/auth/signup` — always `role = EMPLOYEE`
- [ ] Signup rejects duplicate email with clear message
- [ ] NextAuth route `app/api/auth/[...nextauth]/route.ts`
- [ ] `middleware.ts` — protect `(dashboard)` routes
- [ ] Redirect logged-in users away from login/signup

### UI

- [ ] `/login` page (email, password, errors, link to signup)
- [ ] `/signup` page (name, email, password — **no role picker**)
- [ ] `/forgot-password` page (stub or basic token flow)
- [ ] Show Zod field errors (invalid email, short password)
- [ ] Logout button in shell (can finish in Step 3)

### Verify

- [ ] Signup creates EMPLOYEE only
- [ ] Invalid email shows friendly error
- [ ] Login works with seed Admin / new user
- [ ] Wrong password fails cleanly
- [ ] Unauthenticated user blocked from `/dashboard`
- [ ] Session exposes role to client

### Step 2 done when

- [ ] Auth + RBAC foundation complete

---

## STEP 3 — App shell & layout

**Goal:** Role-aware nav + all route placeholders.

### Layout

- [ ] `(dashboard)/layout.tsx` — sidebar + topbar + main content
- [ ] User menu (name, role, logout)
- [ ] Unread notifications badge placeholder in topbar
- [ ] Mobile responsive sidebar (sheet/drawer)
- [ ] Consistent spacing, colors, typography (design tokens in CSS)

### Navigation (role-filtered)

- [ ] Dashboard — all roles
- [ ] Organization Setup — Admin only
- [ ] Assets — all (actions differ by role)
- [ ] Allocations — Manager / Admin / Head / Employee (scoped)
- [ ] Bookings — all
- [ ] Maintenance — all
- [ ] Audits — Admin / Manager / assigned auditors
- [ ] Reports — Admin / Manager / Head
- [ ] Notifications — all

### Placeholder pages

- [ ] `/dashboard` (or `(dashboard)/page.tsx`)
- [ ] `/org`
- [ ] `/assets` + `/assets/[id]` stub
- [ ] `/allocations`
- [ ] `/bookings`
- [ ] `/maintenance`
- [ ] `/audits`
- [ ] `/reports`
- [ ] `/notifications`
- [ ] Shared `Loading`, `EmptyState`, `ErrorState` components

### Verify

- [ ] Employee does **not** see Org Setup
- [ ] Admin sees all admin links
- [ ] All routes load without crash

### Step 3 done when

- [ ] Shell + nav + placeholders complete

---

## STEP 4 — Organization Setup (Admin only)

**Goal:** Departments, categories, employee directory + role promote.

### Zod schemas

- [ ] `validations/department.ts`
- [ ] `validations/category.ts`
- [ ] `validations/userAdmin.ts` (promote, assign dept, activate)

### APIs

- [ ] `GET/POST /api/departments`
- [ ] `PATCH/DELETE (soft) /api/departments/[id]`
- [ ] `GET/POST /api/categories`
- [ ] `PATCH /api/categories/[id]`
- [ ] `GET /api/users` (directory)
- [ ] `PATCH /api/users/[id]` — assign dept, promote role, activate/deactivate
- [ ] All org APIs return **403** for non-Admin

### UI — Tab A Departments

- [ ] List departments
- [ ] Create department form
- [ ] Edit department
- [ ] Assign Department Head
- [ ] Optional parent department
- [ ] Parent cycle check (no self/descendant as parent)
- [ ] Active / Inactive toggle
- [ ] Deactivate blocked with **409** if dept has active allocations
- [ ] Validation errors shown

### UI — Tab B Categories

- [ ] List categories
- [ ] Create / edit category
- [ ] Optional category-specific fields (e.g. warranty months)
- [ ] Validation errors shown

### UI — Tab C Employee Directory

- [ ] Table: name, email, department, role, status
- [ ] Assign department
- [ ] Promote Employee → Department Head / Asset Manager
- [ ] Cannot self-promote via signup (already Step 2)
- [ ] Activate / deactivate user
- [ ] Search/filter employees (nice)

### Verify

- [ ] Admin can create dept + category
- [ ] Admin can promote user
- [ ] Non-admin API calls get 403
- [ ] UI hidden from non-admin

### Step 4 done when

- [ ] Org Setup fully usable for demo

---

## STEP 5 — Asset Registration & Directory

**Goal:** Register, tag, upload photo, search, detail + history.

### Lib / API

- [ ] `lib/asset-tag.ts` — generate next `AF-XXXX`
- [ ] `validations/asset.ts` Zod schema
- [ ] `POST /api/upload` — auth required, type/size check, Cloudinary upload
- [ ] Upload rejects bad mime/size with clear error
- [ ] `GET/POST /api/assets`
- [ ] `GET/PATCH /api/assets/[id]`
- [ ] Only Admin / Asset Manager can create assets
- [ ] Role-scoped list visibility

### UI — Register

- [ ] Register form: name, category, serial, acquisition date, cost, condition, location, shared/bookable
- [ ] Photo upload control → Cloudinary URL
- [ ] Auto `assetTag` on create
- [ ] Default status `AVAILABLE`
- [ ] Field validation messages

### UI — Directory

- [ ] Asset list/table/kanban
- [ ] Filters: tag, serial, category, status, department, location
- [ ] Search box
- [ ] QR/tag field display (string OK for demo)

### UI — Detail `/assets/[id]`

- [ ] Show lifecycle status badge
- [ ] Show photo
- [ ] Allocation history section
- [ ] Maintenance history section
- [ ] Edit basic fields (Manager/Admin)

### Verify

- [ ] New asset gets next `AF-####` tag
- [ ] Photo appears from Cloudinary
- [ ] Bad file shows error
- [ ] Filters work
- [ ] History sections render

### Step 5 done when

- [ ] Assets module demo-ready

---

## STEP 6 — Dashboard KPIs + Quick Actions

**Goal:** Live operational snapshot.

### API

- [ ] `GET /api/dashboard/stats`
- [ ] Count: Assets Available
- [ ] Count: Assets Allocated
- [ ] Count: Maintenance Today
- [ ] Count: Active Bookings
- [ ] Count: Pending Transfers
- [ ] Count: Upcoming Returns
- [ ] Count: Overdue Returns (separate)
- [ ] Stats scoped by role (Employee = own; Head = dept; Manager/Admin = org)

### UI

- [ ] KPI cards grid
- [ ] Overdue card visually distinct (color/emphasis)
- [ ] Quick action: Register Asset
- [ ] Quick action: Book Resource
- [ ] Quick action: Raise Maintenance
- [ ] Cards link to relevant pages
- [ ] Loading skeletons for stats

### Verify

- [ ] Numbers match DB after seed + actions
- [ ] Overdue ≠ upcoming
- [ ] Quick actions navigate correctly

### Step 6 done when

- [ ] Dashboard usable in demo

---

## STEP 7 — Allocation, Return & Overdue

**Goal:** Who holds what; block double allocation; returns; overdue flags.

### Lib / API

- [ ] `validations/allocation.ts`
- [ ] `POST /api/allocations` — allocate to user and/or department
- [ ] Optional `expectedReturnDate`
- [ ] Conflict check: asset must be `AVAILABLE` (app pre-check)
- [ ] On conflict: **409** + holder name + suggest transfer
- [ ] Rely on partial unique index as final double-allocation guard
- [ ] On success: asset → `ALLOCATED`; create allocation row
- [ ] `POST /api/allocations/[id]/return` — condition notes → asset `AVAILABLE`
- [ ] `GET /api/allocations` — filtered list
- [ ] Overdue mark: `/api/cron/overdue` **or** compute on read/dashboard
- [ ] Notify on assign
- [ ] Notify on overdue
- [ ] Use Prisma **transaction** for allocate/return

### UI

- [ ] Allocate form (asset, employee/dept, return date)
- [ ] Conflict UI: “Currently held by X” + Transfer Request button
- [ ] Allocations list (active / overdue / returned)
- [ ] Return dialog with condition check-in notes
- [ ] Overdue badge on rows

### Verify

- [ ] Cannot double-allocate
- [ ] Return restores AVAILABLE
- [ ] Overdue shows on dashboard + list

### Step 7 done when

- [ ] Allocation happy path + conflict path work

---

## STEP 8 — Transfer Workflow

**Goal:** Requested → Approved/Rejected → Re-allocated.

### API

- [ ] `validations/transfer.ts`
- [ ] `POST /api/transfers` — create REQUESTED
- [ ] `GET /api/transfers`
- [ ] `POST /api/transfers/[id]/approve`
- [ ] `POST /api/transfers/[id]/reject`
- [ ] Approve allowed: Asset Manager / Department Head (per rules)
- [ ] On approve (transaction): close old allocation, create new, update asset, status COMPLETED
- [ ] On reject: leave holder unchanged; status REJECTED
- [ ] Notifications on approve/reject

### UI

- [ ] Transfer request form / CTA from conflict screen
- [ ] Pending transfers list
- [ ] Approve / Reject actions
- [ ] Transfer history visible on asset detail

### Verify

- [ ] Full approve path works
- [ ] Reject keeps original holder
- [ ] History shows both holders

### Step 8 done when

- [ ] Transfer workflow demo-ready

---

## STEP 9 — Resource Booking (Calendar + Overlap)

**Goal:** Shared resources; no overlapping slots.

### Lib / API

- [ ] `lib/booking-overlap.ts` — UX pre-check (adjacent OK)
- [ ] Confirm DB exclusion constraint rejects overlaps under race
- [ ] `validations/booking.ts`
- [ ] `GET /api/bookings` (by asset, date range)
- [ ] `POST /api/bookings` — reject overlaps with **409** + conflicting slot
- [ ] `PATCH /api/bookings/[id]` — cancel / reschedule
- [ ] List only `isSharedBookable` assets for booking
- [ ] Status: UPCOMING / ONGOING / COMPLETED / CANCELLED
- [ ] Notify on confirm / cancel
- [ ] Reminder job or approximate pre-slot notification (best effort)

### UI

- [ ] Resource picker (shared assets)
- [ ] Calendar view (day/week)
- [ ] Create booking dialog (start/end)
- [ ] Overlap error message shown
- [ ] Cancel booking
- [ ] Reschedule booking
- [ ] My bookings list

### Verify

- [ ] 9:00–10:00 blocks 9:30–10:30
- [ ] 10:00–11:00 after 9:00–10:00 allowed
- [ ] Calendar shows bookings

### Step 9 done when

- [ ] Booking module demo-ready

---

## STEP 10 — Maintenance Management

**Goal:** Approval before work; status sync on asset.

### API

- [ ] `validations/maintenance.ts`
- [ ] `POST /api/maintenance` — raise request + optional Cloudinary photo
- [ ] `GET /api/maintenance`
- [ ] `POST /api/maintenance/[id]/approve` — asset → UNDER_MAINTENANCE
- [ ] `POST /api/maintenance/[id]/reject`
- [ ] `POST /api/maintenance/[id]/assign` — technician
- [ ] `POST /api/maintenance/[id]/start` — IN_PROGRESS
- [ ] `POST /api/maintenance/[id]/resolve` — asset back to AVAILABLE (or agreed rule)
- [ ] Only Asset Manager (or Admin) approves
- [ ] Cannot skip to IN_PROGRESS without APPROVED
- [ ] Notifications on approve/reject
- [ ] Zod: description required + min length; priority enum

### UI

- [ ] Raise maintenance form (asset, issue, priority, photo)
- [ ] Requests list with status badges
- [ ] Approve / Reject controls (Manager)
- [ ] Assign technician + progress actions
- [ ] Resolve action
- [ ] History on asset detail updates

### Verify

- [ ] Work cannot start without approval
- [ ] Approve flips asset UNDER_MAINTENANCE
- [ ] Resolve restores AVAILABLE
- [ ] Photo on request works

### Step 10 done when

- [ ] Maintenance workflow demo-ready

---

## STEP 11 — Notifications & Activity Logs

**Goal:** In-app alerts + audit trail of actions.

### API / lib

- [ ] `lib/notifications.ts` — `createNotification(...)` helper
- [ ] Wire helper into: allocate, overdue, transfer, booking, maintenance, audit
- [ ] `GET /api/notifications` — current user only
- [ ] `PATCH /api/notifications/[id]/read`
- [ ] `POST /api/notifications/read-all`
- [ ] `ActivityLog` writes on major actions (or reuse structured notifications)
- [ ] `GET /api/activity` (Admin/Manager) optional

### Notification types wired

- [ ] Asset Assigned
- [ ] Maintenance Approved / Rejected
- [ ] Booking Confirmed / Cancelled / Reminder
- [ ] Transfer Approved / Rejected
- [ ] Overdue Return Alert
- [ ] Audit Discrepancy Flagged (can finish in Step 12)

### UI

- [ ] `/notifications` page (list, unread filter)
- [ ] Topbar badge with unread count
- [ ] Click → mark read + deep link
- [ ] Mark all as read
- [ ] Activity log page or section (Admin/Manager)

### Verify

- [ ] Actions create notifications
- [ ] Users only see their own
- [ ] Mark as read works

### Step 11 done when

- [ ] Notifications usable in demo

---

## STEP 12 — Asset Audit Cycles (P1)

**Goal:** Cycle → assign auditors → mark → discrepancy report → close.

### API

- [ ] `validations/audit.ts`
- [ ] `POST /api/audits` — create cycle (scope dept/location, dates)
- [ ] Assign auditors
- [ ] `GET /api/audits` / `[id]`
- [ ] `POST /api/audits/[id]/lines` — mark Verified / Missing / Damaged
- [ ] `GET /api/audits/[id]/discrepancies` — auto report
- [ ] `POST /api/audits/[id]/close` — lock cycle; Missing → LOST; Damaged → UNDER_MAINTENANCE
- [ ] Discrepancy list from query (not a separate table)
- [ ] Closed cycle rejects edits
- [ ] Notify on discrepancy flagged

### UI

- [ ] Create audit cycle form
- [ ] Assign auditors UI
- [ ] Auditor checklist of in-scope assets
- [ ] Mark Verified / Missing / Damaged
- [ ] Discrepancy report view
- [ ] Close cycle button (Admin/Manager)
- [ ] Read-only view after close
- [ ] Audit history list

### Verify

- [ ] Full cycle path works
- [ ] Closed is read-only
- [ ] Missing → LOST; Damaged → UNDER_MAINTENANCE

### Step 12 done when

- [ ] Audits demo-ready (or explicitly deferred if time-crunched)

---

## STEP 13 — Reports & Analytics (P1)

**Goal:** Live charts + export from Postgres aggregates.

### API

- [ ] `GET /api/reports/utilization`
- [ ] `GET /api/reports/maintenance-frequency`
- [ ] `GET /api/reports/due-retirement` (or due maintenance)
- [ ] `GET /api/reports/department-allocation`
- [ ] `GET /api/reports/booking-heatmap`
- [ ] `GET /api/reports/export.csv` (at least one report)
- [ ] Role gate: Admin / Asset Manager / Department Head

### UI

- [ ] `/reports` page layout
- [ ] Chart: utilization (most-used vs idle)
- [ ] Chart: maintenance frequency
- [ ] Chart: department allocation summary
- [ ] Chart or table: booking heatmap / peak windows
- [ ] Export CSV button
- [ ] Loading / empty states

### Verify

- [ ] ≥ 3 charts with real DB data
- [ ] CSV downloads

### Step 13 done when

- [ ] Reports impress in demo (or deferred if needed)

---

## STEP 14 — Polish, demo script & deploy

**Goal:** Stable live demo; team ready to present.

### UX polish

- [ ] Toasts on success/error across modules
- [ ] Loading states on tables/forms
- [ ] Empty states with CTAs
- [ ] Mobile layout check (sidebar, tables)
- [ ] Consistent status badges/colors
- [ ] Disable double-submit on forms

### Docs

- [ ] `README.md` — setup, env vars, scripts
- [ ] Demo accounts + passwords listed
- [ ] “Why we chose” section (Next.js, Prisma, Neon, NextAuth, Zod, Cloudinary)
- [ ] Cloudinary justification paragraph for judges
- [ ] ER diagram image
- [ ] `DEMO_SCRIPT.md` — minute-by-minute click path
- [ ] Document seed reset: `npx prisma db seed`

### Deploy

- [ ] Push repo to GitHub (all teammates have commits)
- [ ] Create Vercel project
- [ ] Set env: `DATABASE_URL`, `AUTH_SECRET`, `NEXTAUTH_URL`, Cloudinary keys
- [ ] Deploy production URL
- [ ] Smoke-test production: login → asset → allocate → book → maintenance
- [ ] Fix any prod-only bugs

### Demo rehearsal

- [ ] Admin → Org Setup → promote manager
- [ ] Manager registers asset + Cloudinary photo
- [ ] Allocate Emp A → Emp B blocked → Transfer → approve
- [ ] Book shared room → overlap rejected → valid slot OK
- [ ] Maintenance raise → approve → Under Maintenance → resolve
- [ ] Show overdue + dashboard KPIs + notifications
- [ ] Show invalid email / validation errors live
- [ ] Every teammate practices their speaking part
- [ ] Time full demo under 5 minutes

### Git / team (organizer requirement)

- [ ] Each member has multiple meaningful commits
- [ ] Feature branches used
- [ ] `.env` never committed
- [ ] Presentation roles assigned (who speaks what)

### Step 14 done when

- [ ] Live demo is reliable
- [ ] Docs + team presentation ready

---

## Cross-cutting checklist (do throughout)

### Security & quality

- [ ] No secrets in client bundle
- [ ] All mutating APIs check session + role
- [ ] Zod on every POST/PATCH body
- [ ] Prisma transactions on allocate / transfer / booking / maintenance approve
- [ ] Helpful API error messages (no stack traces to client)

### Organizer alignment

- [ ] PostgreSQL schema is the star of the presentation
- [ ] No Firebase / Supabase / Mongo
- [ ] Dynamic data only (no fake JSON for final flows)
- [ ] Team Git history looks collaborative
- [ ] Everyone presents

### Optional stretch (P2 — only if free time)

- [ ] PDF export for discrepancy report
- [ ] Real QR scanner
- [ ] Email for forgot-password / booking reminder
- [ ] Dark mode (skip if it slows you)

---

## Daily standup tracker (optional)

| Day | Focus steps | Completed today | Blockers |
|-----|-------------|-----------------|----------|
| Day 1 | 0–5 | | |
| Day 2 | 6–11 | | |
| Day 3 | 12–14 | | |

---

## Final sign-off

- [ ] All **P0** steps (0–11, 14) complete
- [ ] P1 (12–13) complete **or** consciously deferred
- [ ] Demo script rehearsed once end-to-end
- [ ] Production URL (or stable local) ready for judges

**Ship it.**
