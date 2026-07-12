# AssetFlow — API Endpoints (assign to teammates)

All routes return **501** with a `contract` object until implemented.  
Base URL: `http://localhost:5000/api` (Render in production).

---

## Auth — Owner: ___________ · Frontend: `/login` `/signup` `/forgot-password`

| Method | Endpoint | Notes |
|--------|----------|--------|
| POST | `/auth/signup` | Always EMPLOYEE |
| POST | `/auth/login` | Returns JWT |
| POST | `/auth/forgot-password` | Stub OK |
| GET | `/auth/me` | Bearer token |

---

## Organization — Owner: ___________ · Frontend: `/org`

| Method | Endpoint | Notes |
|--------|----------|--------|
| GET | `/organization/departments` | |
| POST | `/organization/departments` | Admin · no parent cycle |
| PATCH | `/organization/departments/:id` | Admin · deactivate 409 if allocations |
| GET | `/organization/categories` | |
| POST | `/organization/categories` | Admin |
| PATCH | `/organization/categories/:id` | Admin |
| GET | `/organization/employees` | Admin |
| PATCH | `/organization/employees/:id` | Promote role / assign dept |

---

## Assets — Owner: ___________ · Frontend: `/assets` `/assets/[id]`

| Method | Endpoint | Notes |
|--------|----------|--------|
| GET | `/assets` | Filters: search, category, status, dept, location |
| POST | `/assets` | Auto AF-XXXX · AVAILABLE |
| POST | `/assets/upload` | Cloudinary |
| GET | `/assets/:id` | + allocation & maintenance history |
| PATCH | `/assets/:id` | No free status edits |

---

## Allocations — Owner: ___________ · Frontend: `/allocations`

| Method | Endpoint | Notes |
|--------|----------|--------|
| GET | `/allocations` | active / overdue filters |
| POST | `/allocations` | **409** if held + holder info |
| POST | `/allocations/:id/return` | → AVAILABLE |
| GET | `/allocations/transfers` | |
| POST | `/allocations/transfers` | REQUESTED |
| POST | `/allocations/transfers/:id/approve` | Transaction re-allocate |
| POST | `/allocations/transfers/:id/reject` | |
| POST | `/allocations/cron/overdue` | Cron secret |

---

## Bookings — Owner: ___________ · Frontend: `/bookings`

| Method | Endpoint | Notes |
|--------|----------|--------|
| GET | `/bookings/resources` | Shared bookable assets |
| GET | `/bookings` | ?assetId & date |
| POST | `/bookings` | **409** overlap |
| PATCH | `/bookings/:id/cancel` | |
| PATCH | `/bookings/:id/reschedule` | |

---

## Maintenance — Owner: ___________ · Frontend: `/maintenance`

| Method | Endpoint | Notes |
|--------|----------|--------|
| GET | `/maintenance` | |
| POST | `/maintenance` | PENDING |
| POST | `/maintenance/:id/approve` | → UNDER_MAINTENANCE |
| POST | `/maintenance/:id/reject` | |
| POST | `/maintenance/:id/assign` | |
| POST | `/maintenance/:id/start` | |
| POST | `/maintenance/:id/resolve` | → AVAILABLE |

---

## Audits — Owner: ___________ · Frontend: `/audits`

| Method | Endpoint | Notes |
|--------|----------|--------|
| GET | `/audits` | |
| POST | `/audits` | Create cycle |
| GET | `/audits/:id` | |
| POST | `/audits/:id/auditors` | |
| PATCH | `/audits/:id/lines/:lineId` | VERIFIED/MISSING/DAMAGED |
| GET | `/audits/:id/discrepancies` | Derived query |
| POST | `/audits/:id/close` | Missing→LOST, Damaged→UNDER_MAINTENANCE |

---

## Reports — Owner: ___________ · Frontend: `/dashboard` `/reports`

| Method | Endpoint | Notes |
|--------|----------|--------|
| GET | `/reports/dashboard` | KPI cards |
| GET | `/reports/utilization` | |
| GET | `/reports/maintenance-frequency` | |
| GET | `/reports/department-allocation` | |
| GET | `/reports/booking-heatmap` | |
| GET | `/reports/export.csv` | |

---

## Notifications — Owner: ___________ · Frontend: `/notifications`

| Method | Endpoint | Notes |
|--------|----------|--------|
| GET | `/notifications` | Own only |
| PATCH | `/notifications/:id/read` | |
| POST | `/notifications/read-all` | |
| GET | `/notifications/activity` | Admin/Manager |

---

## How teammates work

1. Write your name in `TEAM.md` and in the blank Owner fields above  
2. Implement **backend** route (replace `stubHandler`)  
3. Wire matching **frontend** page to `api()` helper  
4. Commit on `feature/<module-name>`  
