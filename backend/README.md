# AssetFlow Backend (Express + Prisma + Neon)

Deploy target: **Render**

## Stack
- Node.js + Express + TypeScript
- PostgreSQL (Neon) via Prisma
- JWT auth
- Zod validation
- Cloudinary uploads

## Quick start

```bash
cd backend
cp .env.example .env   # add DATABASE_URL, JWT_SECRET, Cloudinary
npm install
npx prisma generate
npx prisma db push
# optional: apply DB constraints
# npm run db:constraints
npm run db:seed
npm run dev
```

API: `http://localhost:5000/api/health`

## Modules (pick one — see each README)

| Module | Path | Status |
|--------|------|--------|
| Auth | `src/modules/auth` | skeleton |
| Organization | `src/modules/organization` | skeleton |
| Assets | `src/modules/assets` | skeleton |
| Allocation | `src/modules/allocation` | skeleton |
| Bookings | `src/modules/bookings` | skeleton |
| Maintenance | `src/modules/maintenance` | skeleton |
| Audit | `src/modules/audit` | skeleton |
| Reports | `src/modules/reports` | skeleton |
| Notifications | `src/modules/notifications` | skeleton |

Shared engines: `src/shared/workflow`, `notifications`, `activity-log`

## Pattern per module
`*.routes.ts` → `*.controller.ts` → `*.service.ts` → Prisma
