# Team ownership board

Fill your name, then implement that page **and** its APIs together (or pair FE/BE).

## Suggested packs (assign one pack per person)

### Pack P1 — Auth + Org
**Name:** ________________

| Frontend pages | Backend endpoints |
|----------------|-------------------|
| `/login` | `POST /api/auth/login` |
| `/signup` | `POST /api/auth/signup` |
| `/forgot-password` | `POST /api/auth/forgot-password` |
| | `GET /api/auth/me` |
| `/org` | all `/api/organization/*` |

---

### Pack P2 — Assets + Allocations
**Name:** ________________

| Frontend pages | Backend endpoints |
|----------------|-------------------|
| `/assets` | `GET/POST /api/assets`, `POST /api/assets/upload` |
| `/assets/[id]` | `GET/PATCH /api/assets/:id` |
| `/allocations` | all `/api/allocations/*` |

---

### Pack P3 — Bookings + Maintenance + Notifications
**Name:** ________________

| Frontend pages | Backend endpoints |
|----------------|-------------------|
| `/bookings` | all `/api/bookings/*` |
| `/maintenance` | all `/api/maintenance/*` |
| `/notifications` | all `/api/notifications/*` |

---

### Pack P4 — Dashboard + Audits + Reports + Deploy
**Name:** ________________

| Frontend pages | Backend endpoints |
|----------------|-------------------|
| `/dashboard` | `GET /api/reports/dashboard` |
| `/reports` | remaining `/api/reports/*` |
| `/audits` | all `/api/audits/*` |
| Deploy Vercel + Render + Neon | |

---

## Shared (anyone / lead)

- `backend/prisma/schema.prisma` + seed + constraints.sql  
- `backend/src/shared/*` (workflow, notifications, activity-log)  
- `frontend/src/lib/api.ts`  

Full endpoint list: [`API_ENDPOINTS.md`](./API_ENDPOINTS.md)
