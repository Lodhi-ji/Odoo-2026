# AssetFlow — Backend

Express + Prisma API for AssetFlow. Deploy on **Render**. Database: **Neon (PostgreSQL)**.

---

## Prerequisites

- Node.js **20+**
- npm
- Neon Postgres connection string (ask team lead)
- Cloudinary account (for photo upload — Assets / Maintenance)

---

## Run locally (teammates)

### 1. Clone & enter folder

```bash
git clone https://github.com/Lodhi-ji/Odoo-2026.git
cd Odoo-2026/backend
```

### 2. Environment

```bash
cp .env.example .env
```

Edit `.env` (get secrets from team lead — **never commit `.env`**):

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/dbname?sslmode=require"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
JWT_SECRET="any-long-random-string"
JWT_EXPIRES_IN="7d"
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
CRON_SECRET=""
```

| Variable | Required? | Purpose |
|----------|-----------|---------|
| `DATABASE_URL` | Yes | Neon Postgres |
| `JWT_SECRET` | Yes | Sign login tokens |
| `FRONTEND_URL` | Yes | CORS allowlist (frontend origin) |
| `PORT` | No | Default `5000` |
| Cloudinary keys | For uploads | Asset / maintenance photos |

### 3. Install, DB, seed, run

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

### 4. Verify

Open: **http://localhost:5000/api/health**

You should see:

```json
{ "ok": true, "service": "assetflow-backend", ... }
```

Also useful:

- http://localhost:5000/api → module list  
- Unimplemented routes return **501** + a `contract` object (your todo)

---

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | API with hot reload (`tsx watch`) |
| `npm run build` | `prisma generate` + compile TypeScript |
| `npm start` | Run compiled `dist/server.js` |
| `npx prisma generate` | Generate Prisma Client |
| `npx prisma db push` | Sync schema to Neon |
| `npm run db:seed` | Load demo users & assets |
| `npx prisma studio` | Browse DB in browser |

---

## Demo accounts (after seed)

Password for **all**: `Password123!`

| Role | Email |
|------|--------|
| Admin | `admin@assetflow.local` |
| Asset Manager | `manager@assetflow.local` |
| Department Head | `head@assetflow.local` |
| Employee | `priya@assetflow.local` |
| Employee | `raj@assetflow.local` |

---

## Optional: DB conflict constraints

After `db push`, run the SQL in Neon SQL Editor:

`prisma/sql/constraints.sql`

- One active allocation per asset  
- No overlapping bookings  

---

## Project structure

```
backend/
├── prisma/
│   ├── schema.prisma          # All models
│   ├── seed.ts
│   └── sql/constraints.sql
├── src/
│   ├── server.ts              # Entry
│   ├── app.ts                 # Express app + routes
│   ├── config/                # env, db
│   ├── middleware/            # auth, rbac, validate, errors
│   ├── shared/                # workflow, notifications, activity-log
│   └── modules/               # ONE FOLDER PER FEATURE
│       ├── auth/
│       ├── organization/
│       ├── assets/
│       ├── allocation/
│       ├── bookings/
│       ├── maintenance/
│       ├── audit/
│       ├── reports/
│       └── notifications/
└── .env.example
```

### Pattern per module

```
*.routes.ts  →  *.controller.ts  →  *.service.ts  →  Prisma
```

Replace `stubHandler(...)` with real logic. Keep request validation with **Zod**.

---

## How to work on a module

1. Claim pack in root [`TEAM.md`](../TEAM.md)
2. Read endpoint contracts in [`API_ENDPOINTS.md`](../API_ENDPOINTS.md)
3. Open `src/modules/<your-module>/`
4. Implement service + controller; keep route paths the same
5. Branch: `feature/be-<module-name>`
6. Test with Thunder Client / Postman / curl

Example:

```bash
curl http://localhost:5000/api/assets
```

Until implemented, expect `501` with a JSON `contract`.

---

## Modules map

| Module | Path prefix | Suggested owner |
|--------|-------------|-----------------|
| Auth | `/api/auth` | P1 |
| Organization | `/api/organization` | P1 |
| Assets | `/api/assets` | P2 |
| Allocations | `/api/allocations` | P2 |
| Bookings | `/api/bookings` | P3 |
| Maintenance | `/api/maintenance` | P3 |
| Notifications | `/api/notifications` | P3 |
| Audits | `/api/audits` | P4 |
| Reports | `/api/reports` | P4 |

Shared (ask before big changes): `src/shared/*`, `prisma/schema.prisma`

---

## Common issues

| Problem | Fix |
|---------|-----|
| `DATABASE_URL` / P1012 | Copy real Neon URL into `.env` |
| Prisma Client missing | `npx prisma generate` |
| CORS errors from frontend | Set `FRONTEND_URL=http://localhost:3000` |
| Port 5000 in use | Change `PORT=5001` in `.env` |
| Seed fails | Run `db push` first; check Neon allows connections |

---

## Deploy (Render)

1. New **Web Service** → connect repo  
2. **Root Directory:** `backend`  
3. Build: `npm install && npx prisma generate && npm run build`  
4. Start: `npm start`  
5. Add env vars from `.env.example` (use Neon + JWT + Cloudinary + `FRONTEND_URL` = Vercel URL)  
6. After first deploy: run seed once (`npm run db:seed` via Render shell or locally against prod DB carefully)

---

## Do not commit

- `.env`
- `node_modules/`
- `dist/`
