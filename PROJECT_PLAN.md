# AssetFlow — Complete Project Plan

**Enterprise Asset & Resource Management System**  
Hackathon build plan for a Next.js full-stack app.

---

## 0. Organizer Evaluation Alignment (IMPORTANT)

Judges hire for **real engineering**, not wrappers. Align every decision to this:

| Organizer expectation | Our approach |
|----------------------|--------------|
| Relational DB (MySQL/Postgres), **not** Firebase / Supabase / MongoDB Atlas | **PostgreSQL** via Neon (hosted Postgres only — **we** own schema + APIs). No Firebase/Supabase/Mongo. |
| Build from scratch; minimize third-party APIs | Own REST API routes + NextAuth (library, not BaaS). **Cloudinary only for media** (Vercel has no persistent disk) — justify in README; production can swap to S3/local. |
| Dynamic data, not static JSON | All screens read/write Neon via Prisma. Seed only for demo bootstrap. |
| Robust input validation | **Zod** on every form + every API; clear field-level errors (invalid email, etc.). |
| Whole team uses Git | Feature branches, everyone commits, PR/merge discipline (see §8b). |
| Clean interactive UI | Consistent layout, spacing, role-based nav, Tailwind + shadcn. |
| Shared presentation | Every member presents their module. |
| Trending tech only if it adds value | **No forced AI/blockchain.** Optional later only if it clearly helps (e.g. search). |
| Understand your tools | README “Why we chose X” section — be ready to explain Prisma, NextAuth, RBAC, **Cloudinary**. |
| DB design is most important | Strong FKs, enums, indexes, unique constraints, transactions for allocate/book/transfer. |

### Explicitly DO NOT use

- Firebase, Supabase, Appwrite, MongoDB Atlas  
- Static JSON as the final data source  
- Copy-paste architecture you cannot explain  

### Cloudinary — allowed exception (tell judges this)

**Why we use it:** Demo host (e.g. Vercel) has an **ephemeral filesystem** — local `public/uploads` files disappear on redeploy/restart, so photos would break in the live demo.

**What we still own:** Schema, APIs, auth, validation, business rules — all custom. Cloudinary is **only** blob storage for images.

**Production path:** Replace with self-hosted disk, S3-compatible storage, or object storage behind the same `/api/upload` interface — no redesign of core modules.

### Neon vs “local database”

Organizers want **real Postgres design**, not BaaS. Neon is fine because it is still PostgreSQL and we write our own API.  
**Even stronger option:** Docker Postgres locally for development + Neon for demo — same schema either way.

---

## 1. Locked Tech Stack

| Layer | Technology | Purpose |
|--------|------------|---------|
| Framework | **Next.js 15 (App Router) + TypeScript** | UI + custom API routes (our backend) |
| Database | **PostgreSQL (Neon)** | Relational DB we design ourselves |
| ORM | **Prisma** | Schema, migrations, type-safe queries |
| Auth | **NextAuth v5 (Auth.js)** | Email/password + sessions (not a BaaS) |
| Validation | **Zod** | Client + server input validation |
| UI | **Tailwind CSS + shadcn/ui** | Clean, consistent interactive UI |
| Data fetching | **TanStack Query** | Live refetch — dynamic, not static |
| Uploads | **Cloudinary** | Persistent media for hosted demo (swap-ready) |
| Charts | **Recharts** | Reports from live DB aggregates |
| Hosting (optional) | **Vercel + Neon** | Demo URL (APIs still ours) |

### Out of scope (per PS)

- Purchasing, invoicing, accounting
- Self-assigned admin roles at signup
- Firebase / Supabase / MongoDB Atlas

---

## 2. Roles & Permissions

| Role | Who creates it | Capabilities |
|------|----------------|--------------|
| **Employee** | Signup (default) | View own assets, book resources, raise maintenance, request return/transfer |
| **Department Head** | Admin promotes | Dept assets, approve transfers in dept, book for dept |
| **Asset Manager** | Admin promotes | Register/allocate assets, approve transfers/maintenance/returns |
| **Admin** | Seed / first user | Org setup, promote roles, audits, org-wide analytics |

**Rule:** Signup always creates `employee`. Roles are assigned only in Employee Directory (Admin).

---

## 3. App Screens (from PS)

1. Login / Signup  
2. Dashboard / Home  
3. Organization Setup (Admin — 3 tabs)  
4. Asset Registration & Directory  
5. Asset Allocation & Transfer  
6. Resource Booking  
7. Maintenance Management  
8. Asset Audit  
9. Reports & Analytics  
10. Activity Logs & Notifications  

---

## 4. Database Models (Prisma + Neon)

```
User
Department
AssetCategory
Asset
Allocation
TransferRequest
Booking
MaintenanceRequest
AuditCycle
AuditLine
Notification
Account / Session / VerificationToken   ← NextAuth tables
```

### Key enums

- **UserRole:** `ADMIN` | `ASSET_MANAGER` | `DEPARTMENT_HEAD` | `EMPLOYEE`
- **AssetStatus:** `AVAILABLE` | `ALLOCATED` | `RESERVED` | `UNDER_MAINTENANCE` | `LOST` | `RETIRED` | `DISPOSED`
- **TransferStatus:** `REQUESTED` | `APPROVED` | `REJECTED` | `COMPLETED`
- **BookingStatus:** `UPCOMING` | `ONGOING` | `COMPLETED` | `CANCELLED`
- **MaintenanceStatus:** `PENDING` | `APPROVED` | `REJECTED` | `TECHNICIAN_ASSIGNED` | `IN_PROGRESS` | `RESOLVED`
- **AuditLineResult:** `VERIFIED` | `MISSING` | `DAMAGED`
- **Priority:** `LOW` | `MEDIUM` | `HIGH` | `CRITICAL`

### Critical business rules (enforce in API + DB)

1. Cannot allocate an asset that is not `AVAILABLE` → **409** with current holder + offer Transfer Request.  
2. Booking overlap rejected if intervals overlap (adjacent slots OK).  
3. Maintenance flips asset to `UNDER_MAINTENANCE` only on **approve**; back to `AVAILABLE` on **resolve**.  
4. Overdue = `expectedReturnDate < today` and still allocated → flag for dashboard + notifications.  
5. Asset tag auto-generated: `AF-0001`, `AF-0002`, …  
6. Shared/bookable assets are booked by time slot, not permanently allocated to one person.  
7. Audit close: **Missing → `LOST`**; **Damaged → `UNDER_MAINTENANCE`**.  
8. Department parent cannot create a cycle; deactivating a dept with active allocations → **409**.  
9. Asset status changes only via domain actions (allocate/return/maintenance/audit) — not free-form client edits.  

### DB constraints to impress judges (from Architecture doc — required)

Push conflict rules into PostgreSQL, not only JavaScript:

```sql
-- Only one active allocation per asset
CREATE UNIQUE INDEX one_active_allocation_per_asset
  ON allocations (asset_id)
  WHERE returned_at IS NULL;   -- or status = 'active'

-- No overlapping bookings (requires btree_gist)
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings ADD CONSTRAINT no_overlapping_bookings
  EXCLUDE USING gist (
    asset_id WITH =,
    tsrange(start_at, end_at) WITH &&
  ) WHERE (status IN ('UPCOMING', 'ONGOING'));
```

App layer still pre-checks for friendly UX; DB is the final guard under concurrency.

### Shared engines (required reuse — keep thin)

Do **not** copy-paste approval/notify/log logic four times. Add small shared helpers:

| Engine | Path | Used by |
|--------|------|---------|
| Workflow / state transitions | `src/lib/shared/workflow.ts` | Transfer, Maintenance, Audit close, Asset lifecycle |
| Notifications | `src/lib/shared/notifications.ts` | Allocation, Booking, Maintenance, Transfer, Audit |
| Activity log (append-only) | `src/lib/shared/activity-log.ts` | Every mutating service |

### RBAC note (required)

Menu hiding is not enough. **Row-scope** queries: Department Head filtered by `departmentId`; Employee sees own allocations/bookings; enforce in API/`rbac.ts`, not only UI.

---

## 5. Folder Structure

```
asset-flow/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   └── forgot-password/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                 # Dashboard
│   │   │   ├── org/page.tsx             # Organization Setup
│   │   │   ├── assets/
│   │   │   ├── allocations/
│   │   │   ├── bookings/
│   │   │   ├── maintenance/
│   │   │   ├── audits/
│   │   │   ├── reports/
│   │   │   └── notifications/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/
│   │   │   ├── departments/
│   │   │   ├── categories/
│   │   │   ├── users/
│   │   │   ├── assets/
│   │   │   ├── allocations/
│   │   │   ├── transfers/
│   │   │   ├── bookings/
│   │   │   ├── maintenance/
│   │   │   ├── audits/
│   │   │   ├── reports/
│   │   │   ├── notifications/
│   │   │   ├── upload/                  # Cloudinary signed/upload API
│   │   │   └── cron/overdue/            # Overdue flagging
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                          # shadcn
│   │   ├── layout/
│   │   ├── dashboard/
│   │   ├── assets/
│   │   ├── bookings/
│   │   └── ...
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   ├── rbac.ts                      # requireRole + scopeToDepartment
│   │   ├── cloudinary.ts
│   │   ├── validations/
│   │   ├── asset-tag.ts
│   │   ├── booking-overlap.ts           # UX pre-check; DB exclusion is final
│   │   └── shared/
│   │       ├── workflow.ts              # state transition tables
│   │       ├── notifications.ts
│   │       └── activity-log.ts          # append-only
│   ├── types/
│   └── middleware.ts                    # Auth + role route guards
├── .env.example
├── PROJECT_PLAN.md
└── package.json
```

---

## 6. Environment Variables

```env
# Neon PostgreSQL (or local Docker Postgres)
DATABASE_URL="postgresql://...@ep-xxxx.neon.tech/assetflow?sslmode=require"

# NextAuth
AUTH_SECRET="generate-a-long-random-string"
NEXTAUTH_URL="http://localhost:3000"

# Cloudinary (media only — see §0 justification)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Optional cron secret (protect overdue job)
CRON_SECRET=""
```
---

## 7. Step-by-Step Build Plan

Each step = what to build, files involved, and a **done when** checklist.  
Complete steps in order. Do not skip foundations.

---

### STEP 0 — Project bootstrap (Day 0 / Morning)

**Goal:** Runnable empty Next.js app wired to Neon + Prisma + Tailwind.

**Do:**

1. Create Next.js app with TypeScript, App Router, Tailwind, ESLint.  
2. Init Git (if not already).  
3. Create Neon project (or local Docker Postgres) → copy `DATABASE_URL`.  
4. Install: `prisma`, `@prisma/client`, `next-auth@beta`, `bcryptjs`, `zod`, `@tanstack/react-query`, `cloudinary`, `recharts`, `date-fns`. **Do not** install Firebase/Supabase/Mongo SDKs.  
5. Init Prisma → provider `postgresql` → `prisma db push`.  
6. Add shadcn/ui (`button`, `input`, `form`, `table`, `dialog`, `tabs`, `select`, `badge`, `card`, `calendar`, `sheet`, `dropdown-menu`, `toast`).  
7. Create `.env` + `.env.example`.  
8. Add `lib/prisma.ts` singleton.  
9. Create Cloudinary account + folder `assetflow`; wire `lib/cloudinary.ts`.  

**Done when:**

- [ ] `npm run dev` opens without errors  
- [ ] Prisma connects to Postgres (Neon or local)  
- [ ] shadcn Button renders on a test page  

---

### STEP 1 — Prisma schema & seed (Foundation)

**Goal:** Full data model + demo users for the pitch.

**Do:**

1. Write complete `schema.prisma` (all models + enums + relations + indexes).  
2. Add unique constraints: `Asset.assetTag`, `User.email`, active allocation uniqueness strategy.  
3. Create `prisma/seed.ts`:
   - 1 Admin  
   - 1 Asset Manager  
   - 1 Department Head  
   - 2–3 Employees  
   - 2 Departments, 3 Categories  
   - 5–8 sample Assets (mix of allocatable + shared/bookable)  
4. Run `npx prisma db push` + `npx prisma db seed`.  

**Done when:**

- [ ] All tables visible in Neon console  
- [ ] Seed users can be queried  
- [ ] Asset tags exist like `AF-0001`  

---

### STEP 2 — Auth (NextAuth) + RBAC

**Goal:** Realistic signup/login; no self-elevating roles.

**Do:**

1. Configure NextAuth Credentials provider (email + password, bcrypt).  
2. Prisma adapter + JWT session with `id`, `role`, `departmentId`.  
3. Pages: `/signup`, `/login`, `/forgot-password` (reset can be stubbed or basic token flow).  
4. Signup API: always `role = EMPLOYEE`; **Zod** validates email format, password strength, required name — return field errors.  
5. `middleware.ts`: protect dashboard routes; redirect unauthenticated users.  
6. `lib/rbac.ts`: helpers `requireRole(...)`, `canApproveTransfer(...)`, etc.  
7. Seed Admin used for first login (document password in README for demo).  

**Screens:** Login / Signup  

**Done when:**

- [ ] Signup creates Employee only  
- [ ] Invalid email shows clear validation message  
- [ ] Login sets session with role  
- [ ] Unauthenticated user cannot open `/dashboard`  
- [ ] Wrong password fails cleanly  

---

### STEP 3 — App shell & layout

**Goal:** Role-aware navigation and empty pages for all screens.

**Do:**

1. Dashboard layout: sidebar + topbar + user menu.  
2. Menu items filtered by role (Admin sees Org Setup; Employee does not).  
3. Placeholder pages for all 10 screens.  
4. Shared loading / empty / error UI patterns.  

**Done when:**

- [ ] Each role sees correct nav  
- [ ] All routes exist and load  

---

### STEP 4 — Organization Setup (Admin only)

**Goal:** Master data everything else depends on.

**Tab A — Departments**

- Create / edit / deactivate  
- Assign Department Head  
- Optional parent department  
- Status Active / Inactive  

**Tab B — Asset Categories**

- Create / edit categories (Electronics, Furniture, Vehicles, …)  
- Optional category-specific fields (e.g. warranty months for Electronics)  

**Tab C — Employee Directory**

- List users: name, email, department, role, status  
- Assign department  
- **Promote** Employee → Department Head / Asset Manager (Admin only)  
- Activate / deactivate  

**APIs:** `/api/departments`, `/api/categories`, `/api/users`  

**Done when:**

- [ ] Admin can create dept + category  
- [ ] Admin can promote a user  
- [ ] Non-admin gets 403 on these APIs  

---

### STEP 5 — Asset Registration & Directory

**Goal:** Register assets and search/track them.

**Do:**

1. Register form: name, category, serial, acquisition date/cost, condition, location, shared/bookable flag.  
2. Auto-generate `assetTag` (`AF-XXXX`) via counter or DB sequence helper.  
3. Photo/document upload → **Cloudinary via `/api/upload`** → store secure URL on Asset.  
4. Validate file type (jpg/png/webp/pdf) + size before upload; return clear errors.  
5. List + filters: tag, serial, category, status, department, location (QR field can store tag string for demo).  
6. Detail page: lifecycle status, allocation history, maintenance history.  
7. Status transitions helpers (Available ↔ Under Maintenance, Allocated → Available, etc.).  

**Roles:** Asset Manager + Admin register; others view per rules.  

**Done when:**

- [ ] New asset gets `AF-0009`-style tag and status `AVAILABLE`  
- [ ] Photo uploads to Cloudinary and shows on detail  
- [ ] Invalid file type/size shows user-friendly error  
- [ ] Filters work  
- [ ] History sections render (even if empty)  

---

### STEP 6 — Dashboard KPIs + Quick Actions

**Goal:** Real-time operational snapshot per role.

**KPI cards:**

- Assets Available  
- Assets Allocated  
- Maintenance Today  
- Active Bookings  
- Pending Transfers  
- Upcoming Returns  
- Overdue Returns (highlighted separately)  

**Quick actions:** Register Asset · Book Resource · Raise Maintenance  

**Do:**

1. `/api/dashboard/stats` aggregates with Prisma.  
2. Role-scoped stats (Employee sees own; Admin/Manager see org/dept).  
3. Wire cards + links to relevant screens.  

**Done when:**

- [ ] Numbers match seeded + live data  
- [ ] Overdue section distinct from upcoming  
- [ ] Quick actions navigate correctly  

---

### STEP 7 — Allocation, Return & Overdue

**Goal:** Who holds what, with conflict rules.

**Do:**

1. Allocate asset → employee or department + optional Expected Return Date.  
2. Conflict: if not available, block + show “currently held by X” + **Transfer Request** CTA.  
3. Return flow: condition check-in notes → status back to `AVAILABLE`.  
4. Mark allocations overdue via cron/API `/api/cron/overdue` (or check on dashboard load).  
5. Create notifications for assign + overdue.  

**Done when:**

- [ ] Double allocation blocked with clear message  
- [ ] Return restores `AVAILABLE`  
- [ ] Overdue appears on dashboard  

---

### STEP 8 — Transfer Workflow

**Goal:** Requested → Approved → Re-allocated.

**Do:**

1. Create transfer request (from current holder / requester).  
2. Approve/reject by Asset Manager or Department Head (per rules).  
3. On approve: close old allocation, create new allocation, update asset history.  
4. Notify requester + parties.  

**Done when:**

- [ ] Full transfer happy path works  
- [ ] Reject leaves original holder unchanged  
- [ ] History shows both holders  

---

### STEP 9 — Resource Booking (Calendar + Overlap)

**Goal:** Time-slot booking of shared resources with no overlaps.

**Do:**

1. List only assets with `isSharedBookable = true`.  
2. Calendar view of existing bookings (day/week).  
3. Create booking with start/end; run overlap validation helper.  
4. Status: Upcoming / Ongoing / Completed / Cancelled (compute or cron).  
5. Cancel / reschedule.  
6. Reminder notification before slot (cron or “T-30 min” job).  

**Done when:**

- [ ] Overlapping booking rejected  
- [ ] Adjacent booking (10:00 after 9:00–10:00) accepted  
- [ ] Calendar shows bookings  

---

### STEP 10 — Maintenance Management

**Goal:** Approval before repair work starts.

**Workflow:**  
`PENDING → APPROVED/REJECTED → TECHNICIAN_ASSIGNED → IN_PROGRESS → RESOLVED`

**Do:**

1. Raise request: asset, description, priority, Cloudinary photo.  
2. Asset Manager approve/reject.  
3. On approve → asset status `UNDER_MAINTENANCE`.  
4. Assign technician (name/user), progress, resolve.  
5. On resolve → asset `AVAILABLE` (or previous logical state if still allocated — decide: prefer Available unless still allocated).  
6. Keep maintenance history on asset.  
7. Zod-validate description (required, min length) and priority enum.  

**Done when:**

- [ ] Cannot start work without approval  
- [ ] Status sync on approve/resolve  
- [ ] Photo attached via Cloudinary  

---

### STEP 11 — Notifications & Activity Logs

**Goal:** Keep every role informed.

**Notification types:**

- Asset Assigned  
- Maintenance Approved / Rejected  
- Booking Confirmed / Cancelled / Reminder  
- Transfer Approved  
- Overdue Return Alert  
- Audit Discrepancy Flagged  

**Do:**

1. `Notification` model + create helper used by all modules.  
2. In-app notifications page + unread badge in topbar.  
3. Activity log: store important actions (who, what, when) — can use Notification + optional `ActivityLog` table or asset chatter-style timeline.  

**Done when:**

- [ ] Key actions create notifications  
- [ ] User sees only their notifications  
- [ ] Mark as read works  

---

### STEP 12 — Asset Audit Cycles

**Goal:** Structured verification, not a single form.

**Do:**

1. Admin creates Audit Cycle (scope: department/location, date range).  
2. Assign one or more auditors.  
3. Auditor marks each in-scope asset: Verified / Missing / Damaged.  
4. Auto-generate discrepancy report (list Missing/Damaged).  
5. Close cycle → lock edits; Missing → `LOST`; Damaged → `UNDER_MAINTENANCE`.  
6. Discrepancy report is a **derived query/view** (not a separate writable table).  
7. Retain audit history.  

**Done when:**

- [ ] Cycle create → assign → mark → report → close works  
- [ ] Closed cycle is read-only  
- [ ] Missing → `LOST`; Damaged → `UNDER_MAINTENANCE`  

---

### STEP 13 — Reports & Analytics

**Goal:** Actionable insight for managers.

**Reports:**

- Asset utilization (most-used vs idle)  
- Maintenance frequency by asset/category  
- Assets due for maintenance / nearing retirement  
- Department-wise allocation summary  
- Resource booking heatmap (peak windows)  
- Export CSV (and PDF if time)  

**Do:**

1. `/api/reports/*` aggregation endpoints.  
2. Recharts on `/reports` page.  
3. Role gate: Admin / Asset Manager / Dept Head.  

**Done when:**

- [ ] At least 3 charts render with real data  
- [ ] One CSV export works  

---

### STEP 14 — Polish, seed demo script & deploy

**Goal:** Stable demo for judges.

**Do:**

1. Loading states, toasts, empty states, mobile-friendly layout.  
2. Write `DEMO_SCRIPT.md` (exact click path for 5-minute pitch).  
3. Reset/seed button or documented `prisma db seed`.  
4. Deploy: Vercel + Neon + Cloudinary env vars.  
5. Write README: setup, demo accounts, **why each tool** (including Cloudinary vs local uploads).  
6. Smoke-test all critical paths on production URL.  
7. Rehearse **team presentation** — every member speaks for their module.  

**Demo script (must work live):**

1. Admin login → Org Setup → promote manager  
2. Manager registers asset + photo (Cloudinary)  
3. Allocate to Emp A → Emp B blocked → Transfer → approve  
4. Book shared room → overlap rejected → valid slot OK  
5. Maintenance raise → approve → Under Maintenance → resolve  
6. Show overdue + dashboard KPIs + notifications  
7. Show invalid email/overlap validation errors live  

**Done when:**

- [ ] Full demo script runs without crashes  
- [ ] Production URL works  
- [ ] README has setup + demo accounts + “why we chose”  
- [ ] Every teammate can present their part  

---

## 8. Suggested Timeline (Hackathon)

Assuming ~2–3 days / parallel teammates:

| Phase | Steps | Focus |
|--------|--------|--------|
| **Day 1 AM** | 0–2 | Bootstrap, schema, auth + Zod |
| **Day 1 PM** | 3–5 | Shell, org setup, assets + Cloudinary |
| **Day 2 AM** | 6–8 | Dashboard, allocation, transfer |
| **Day 2 PM** | 9–11 | Bookings, maintenance, notifications |
| **Day 3 AM** | 12–13 | Audits, reports |
| **Day 3 PM** | 14 | Polish, deploy, team demo rehearsal |

### Team split (if 3–4 people)

| Person | Ownership |
|--------|-----------|
| **P1** | Auth, RBAC, Org Setup, Users, Zod auth schemas |
| **P2** | Assets, Cloudinary upload API, Allocation, Transfer |
| **P3** | Bookings, Maintenance, Notifications |
| **P4** | Dashboard, Audits, Reports, Deploy, README |

Share Prisma schema early; merge often. **Every person commits to Git.**

---

## 8b. Git Collaboration Rules (organizer requirement)

Version control is a **team** effort — not one person’s job.

1. `main` protected; work on `feature/<name>` branches.  
2. Each member opens PRs / merges for **their** modules.  
3. Commit often with clear messages (`feat: allocate asset with conflict check`).  
4. No force-push to `main`.  
5. At least one commit per member per day of the hackathon.  
6. Keep `.env` out of Git; commit `.env.example` only.  

---

## 8c. Validation Standard (organizer requirement)

Every user-facing input must fail gracefully:

| Example | Expected feedback |
|---------|-------------------|
| Invalid email on signup | “Enter a valid email address” |
| Short password | “Password must be at least 8 characters” |
| Overlapping booking | “This slot overlaps an existing booking” |
| Allocate taken asset | “Currently held by Priya” + Transfer CTA |
| Empty required field | Field-level error, form does not submit |
| Bad file type | “Only JPG, PNG, WEBP, or PDF allowed” |

**Pattern:** Zod schema in `lib/validations/*` → reuse in API route **and** client form.

---

## 9. Priority Labels

| Priority | Steps | Meaning |
|----------|--------|---------|
| **P0 — Must ship** | 0–11 | Judges will check these |
| **P1 — Strong** | 12–13 | Differentiator |
| **P2 — Nice** | Extra PDF exports, QR scanner, email sending | Only if time left |

If behind schedule: **skip Audits heatmaps polish**, keep P0 solid.  
**Do not** add AI/blockchain unless it clearly solves a PS need — organizers prefer solid DB + logic over trend-chasing.

---

## 10. Cloudinary Usage Plan

| Feature | What to upload |
|---------|----------------|
| Asset registration | Asset photo / document |
| Maintenance request | Issue photo |
| Return check-in | Optional condition photo |

**Flow:**

1. Client requests upload via `/api/upload` (auth required).  
2. Server validates mime type + size, uploads to Cloudinary.  
3. API returns `secure_url`; client stores that URL on the record.  

**Judge pitch (memorize):**

> “We use Cloudinary only for media because our demo host has no persistent disk. Core system — Postgres schema, APIs, auth, workflows — is built by us. In production we’d swap this adapter for S3 or local storage without changing business logic.”

Wrap Cloudinary in `lib/cloudinary.ts` so swapping later is one module change.

Never store binary blobs in Postgres.

---

## 11. Neon / Postgres Usage Plan

- **Primary:** Neon PostgreSQL for shared team DB + demo.  
- **Optional local:** Docker `postgres:16` with same `schema.prisma` for offline work.  
- We design tables, FKs, indexes, constraints — not a BaaS.  
- Prefer `prisma migrate` if time; `db push` OK early in hackathon.  
- Document ER diagram for reviewers (database design is heavily weighted).  

---

## 12. Definition of Done (Whole Project)

- [ ] All 4 roles work with correct permissions  
- [ ] Signup cannot self-assign Admin/Manager  
- [ ] Asset lifecycle states work end-to-end  
- [ ] No double allocation  
- [ ] No overlapping bookings  
- [ ] Maintenance requires approval before status change  
- [ ] Dashboard KPIs accurate (live DB, not static JSON)  
- [ ] Notifications for core events  
- [ ] Photos via **Cloudinary** (justified for hosting)  
- [ ] Data on **PostgreSQL** (Neon/local) with solid schema  
- [ ] Zod validation with clear user errors on core forms  
- [ ] Multiple teammates have meaningful Git commits  
- [ ] Demo script runnable in under 5 minutes  
- [ ] Whole team can present  

---

## 13. Reference

- Problem statement: `AssetFlow problem statement.pdf`  
- Mockup: https://app.excalidraw.com/l/65VNwvy7c4X/5ceOBMjbDby  
- Organizer brief: relational DB from scratch, validation, Git teamwork, clean UI, explain your tools  

---

## Next action

After this plan is agreed: **start STEP 0** — scaffold Next.js + Prisma + Neon/Postgres + NextAuth + Zod + Cloudinary uploads.
