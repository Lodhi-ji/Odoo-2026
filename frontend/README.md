# AssetFlow Frontend (Next.js)

Deploy target: **Vercel**

## Stack
- Next.js App Router + TypeScript
- Tailwind + shadcn/ui
- Calls Express API via `NEXT_PUBLIC_API_URL`

## Quick start

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

App: `http://localhost:3000`

## Screens (skeletons)

| Route | Screen |
|-------|--------|
| `/login` `/signup` | Auth |
| `/dashboard` | KPIs |
| `/org` | Organization Setup |
| `/assets` | Asset directory |
| `/allocations` | Allocation & transfer |
| `/bookings` | Resource booking |
| `/maintenance` | Maintenance |
| `/audits` | Audits |
| `/reports` | Reports |
| `/notifications` | Notifications |

API helper: `src/lib/api.ts`
