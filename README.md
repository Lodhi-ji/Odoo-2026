# AssetFlow

**Enterprise Asset & Resource Management System**

AssetFlow helps organizations track, allocate, book, and maintain physical assets and shared resources — departments, employees, lifecycle states, transfers, maintenance approvals, audits, and operational KPIs — without purchasing or accounting modules.

Built for a hackathon evaluation focused on **database design**, custom APIs, validation, Git teamwork, and clean UI.

---

## Tech stack

| Layer | Choice | Why |
|--------|--------|-----|
| App | **Next.js (App Router) + TypeScript** | Full-stack in one repo; type-safe UI + API routes |
| Database | **PostgreSQL (Neon)** | Relational model with FKs, constraints, transactions — not Firebase/Supabase/Mongo |
| ORM | **Prisma** | Clear schema, migrations, typed queries |
| Auth | **NextAuth (Auth.js)** | Email/password sessions + roles (library, not a BaaS) |
| Validation | **Zod** | Shared client/server validation with clear user errors |
| UI | **Tailwind CSS + shadcn/ui** | Fast, consistent, accessible components |
| Data fetching | **TanStack Query** | Live data, not static JSON |
| Media | **Cloudinary** | Persistent image storage for hosted demos (see note below) |
| Charts | **Recharts** | Reports from live DB aggregates |

### Why Cloudinary (not local uploads)?

Hosts like **Vercel** use an ephemeral filesystem — files saved under `public/uploads` are lost on redeploy. Cloudinary is used **only for media**. Schema, APIs, auth, and business rules are fully ours. In production, the same `/api/upload` adapter can be swapped for S3 or disk storage without redesigning core modules.

### What we deliberately avoid

- Firebase / Supabase / MongoDB Atlas  
- Static JSON as the final data source  
- Self-assigned admin roles at signup  

---

## Features (problem statement)

1. **Login / Signup** — Signup always creates an **Employee**; Admin promotes roles  
2. **Dashboard** — KPIs, overdue returns, quick actions  
3. **Organization Setup** (Admin) — Departments, asset categories, employee directory  
4. **Asset Directory** — Register, auto tag (`AF-0001`), lifecycle, search, photos  
5. **Allocation & Transfer** — Conflict blocking, return flow, transfer approval  
6. **Resource Booking** — Calendar + overlap validation  
7. **Maintenance** — Approval workflow before repair; status sync on assets  
8. **Audits** — Cycles, auditors, discrepancy report, close → Lost  
9. **Reports** — Utilization, maintenance frequency, dept summary, exports  
10. **Notifications & activity** — Assignments, approvals, overdue, bookings  

### Roles

| Role | Capabilities |
|------|----------------|
| **Admin** | Org setup, promote roles, audits, org-wide analytics |
| **Asset Manager** | Register/allocate assets; approve transfers, maintenance, returns |
| **Department Head** | Dept assets; approve dept transfers; book for dept |
| **Employee** | Own assets; book resources; raise maintenance; request return/transfer |

---

## Project docs

| File | Purpose |
|------|---------|
| [`PROJECT_PLAN.md`](./PROJECT_PLAN.md) | Strategy, architecture, step plan |
| [`IMPLEMENTATION_CHECKLIST.md`](./IMPLEMENTATION_CHECKLIST.md) | Tick-box progress tracker |
| `AssetFlow problem statement.pdf` | Official PS |
| Mockup | [Excalidraw](https://app.excalidraw.com/l/65VNwvy7c4X/5ceOBMjbDby) |

---

## Getting started

> App scaffold may still be in progress. Commands below assume the Next.js app lives in this repo (or `asset-flow/` once created).

### Prerequisites

- Node.js 20+  
- npm (or pnpm/yarn)  
- Neon Postgres database  
- Cloudinary account (for photo uploads)  

### 1. Clone & install

```bash
git clone <your-repo-url>
cd "Asset Flow"
npm install
```

### 2. Environment variables

Copy the example file and fill in secrets:

```bash
cp .env.example .env
```

```env
# Neon PostgreSQL
DATABASE_URL="postgresql://USER:PASSWORD@HOST/dbname?sslmode=require"

# NextAuth
AUTH_SECRET="generate-a-long-random-string"
NEXTAUTH_URL="http://localhost:3000"

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Optional — protect cron/overdue job
CRON_SECRET=""
```

Generate `AUTH_SECRET`:

```bash
openssl rand -base64 32
```

### 3. Database

```bash
npx prisma db push
npx prisma db seed
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Demo accounts

Passwords will be set in `prisma/seed.ts` (update this table after seed is implemented).

| Role | Email | Password |
|------|--------|----------|
| Admin | `admin@assetflow.local` | *(see seed)* |
| Asset Manager | `manager@assetflow.local` | *(see seed)* |
| Department Head | `head@assetflow.local` | *(see seed)* |
| Employee | `employee@assetflow.local` | *(see seed)* |

**Rule:** Public signup always creates `EMPLOYEE`. Only Admin promotes users to Department Head or Asset Manager in Organization Setup.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Run production server |
| `npx prisma studio` | Browse Neon data visually |
| `npx prisma db push` | Sync schema to database |
| `npx prisma db seed` | Load demo data |

---

## Architecture (high level)

```
Browser (Next.js UI)
    ↓
API Routes (validation with Zod + RBAC)
    ↓
Prisma
    ↓
Neon PostgreSQL

Uploads → Cloudinary (URLs stored in Postgres)
Auth    → NextAuth (Credentials + JWT session with role)
```

### Core business rules

- Cannot allocate an asset that is not `AVAILABLE` → show current holder + offer transfer  
- Booking overlap rejected if intervals overlap (adjacent slots allowed)  
- Maintenance moves asset to `UNDER_MAINTENANCE` only after **approval**  
- Overdue allocations (past expected return) feed dashboard + notifications  
- Asset tags auto-generate: `AF-0001`, `AF-0002`, …  

---

## Folder structure (target)

```
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (auth)/          # login, signup
│   │   ├── (dashboard)/     # app screens
│   │   └── api/             # REST API routes
│   ├── components/
│   ├── lib/                 # prisma, auth, rbac, cloudinary, validations
│   └── middleware.ts
├── PROJECT_PLAN.md
├── IMPLEMENTATION_CHECKLIST.md
└── README.md
```

---

## Git & teamwork

Organizers expect **shared** version control:

- Work on `feature/<name>` branches  
- Every teammate commits their modules  
- Never commit `.env`  
- Clear commit messages (`feat:`, `fix:`, `chore:`)  

---

## Deployment (planned)

1. Push to GitHub  
2. Deploy on **Vercel**  
3. Set the same env vars (use Neon pooled URL if provided)  
4. Run migrate/push + seed against production DB  
5. Smoke-test the demo script  

---

## Demo script (5 minutes)

1. Admin login → Organization Setup → promote an Asset Manager  
2. Manager registers an asset + photo (Cloudinary)  
3. Allocate to Employee A → Employee B blocked → Transfer → approve  
4. Book a shared room → overlapping slot rejected → valid slot accepted  
5. Raise maintenance → approve → `UNDER_MAINTENANCE` → resolve → `AVAILABLE`  
6. Show overdue returns, dashboard KPIs, and notifications  
7. Show validation errors (invalid email / overlap) live  

---

## Evaluation focus (how we impress)

- **Database design** — normalized Postgres schema, constraints, indexes  
- **Custom backend** — Next.js API routes we own  
- **Validation** — Zod on forms and APIs  
- **Security** — role-based access; no self-elevating signup  
- **Modularity** — clear modules (assets, bookings, maintenance, audits)  
- **UI** — clean layout, consistent nav, role-aware menus  
- **Understanding tools** — we can explain every dependency we use  

---

## License

Hackathon / private team project — not licensed for public reuse unless the team decides otherwise.

---

## Status

Implementation checklist: see [`IMPLEMENTATION_CHECKLIST.md`](./IMPLEMENTATION_CHECKLIST.md).

**Next:** STEP 0 — scaffold Next.js + Prisma + auth foundation (env credentials to be provided by the team).
