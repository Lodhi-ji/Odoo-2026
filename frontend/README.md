# AssetFlow — Frontend

Next.js UI for AssetFlow. Deploy on **Vercel**. Talks to the Express API on Render / localhost.

---

## Prerequisites

- Node.js **20+**
- npm
- Backend running (for live API) — see [`../backend/README.md`](../backend/README.md)  
  UI still opens with **mock data** if the API is down.

---

## Run locally (teammates)

### 1. Clone & enter folder

```bash
git clone https://github.com/Lodhi-ji/Odoo-2026.git
cd Odoo-2026/frontend
```

### 2. Environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL="http://localhost:5000/api"
```

| Variable | What it is |
|----------|------------|
| `NEXT_PUBLIC_API_URL` | Backend base URL (must include `/api`) |

For production (after Render deploy):

```env
NEXT_PUBLIC_API_URL="https://YOUR-RENDER-SERVICE.onrender.com/api"
```

### 3. Install & start

```bash
npm install
npm run dev
```

Open: **http://localhost:3000**

| Page | URL |
|------|-----|
| Landing | http://localhost:3000 |
| Login | http://localhost:3000/login |
| Dashboard | http://localhost:3000/dashboard |

Login form currently redirects to dashboard for UI demo. Wire to `POST /api/auth/login` when auth is ready.

---

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server (port 3000) |
| `npm run build` | Production build |
| `npm run start` | Run production build |
| `npm run lint` | ESLint |

---

## Project structure

```
frontend/
├── src/app/
│   ├── page.tsx                 # Landing
│   ├── login / signup / forgot-password
│   └── (dashboard)/             # App screens + sidebar
│       ├── dashboard/
│       ├── org/
│       ├── assets/ + [id]/
│       ├── allocations/
│       ├── bookings/
│       ├── maintenance/
│       ├── audits/
│       ├── reports/
│       └── notifications/
├── src/components/              # UI + layout
├── src/lib/api.ts               # fetch helper (JWT from localStorage)
└── src/lib/mock-data.ts         # Demo data until APIs are live
```

---

## How to work on a screen

1. Claim your pack in root [`TEAM.md`](../TEAM.md)
2. Edit the page under `src/app/(dashboard)/...`
3. Call the API with:

```ts
import { api, setToken } from "@/lib/api";

// example
const data = await api("/assets");
```

4. Match endpoints in root [`API_ENDPOINTS.md`](../API_ENDPOINTS.md)
5. Branch: `feature/fe-<screen-name>`

---

## Screens map

| Route | Screen | Suggested owner |
|-------|--------|-----------------|
| `/login` `/signup` `/forgot-password` | Auth | P1 |
| `/org` | Organization Setup | P1 |
| `/assets` `/assets/[id]` | Assets | P2 |
| `/allocations` | Allocations & transfers | P2 |
| `/bookings` | Resource booking | P3 |
| `/maintenance` | Maintenance | P3 |
| `/notifications` | Notifications | P3 |
| `/dashboard` | KPIs | P4 |
| `/reports` | Analytics | P4 |
| `/audits` | Audit cycles | P4 |

---

## Common issues

| Problem | Fix |
|---------|-----|
| Port 3000 busy | `npx next dev -p 3001` |
| API calls fail / CORS | Start backend on 5000; check `FRONTEND_URL` in backend `.env` |
| Blank / old UI | Hard refresh; restart `npm run dev` |
| `shadcn/tailwind.css` error | Pull latest; `globals.css` should not import missing shadcn CSS |

---

## Deploy (Vercel)

1. Import repo → set **Root Directory** to `frontend`
2. Add env: `NEXT_PUBLIC_API_URL` = your Render API URL + `/api`
3. Deploy

---

## Do not commit

- `.env` / `.env.local`
- `node_modules/`
