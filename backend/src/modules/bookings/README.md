# Bookings module

## Endpoints
- `GET /api/bookings/resources` — shared bookable assets
- `GET /api/bookings` — list (employees: own bookings; pass `?assetId=` for resource calendar)
- `POST /api/bookings` — create (auth any role)
- `PATCH /api/bookings/:id/cancel|reschedule` — owner or manager/admin

## Rules
- Only `isSharedBookable` assets
- Overlap → **409** (adjacent end===start is OK)
- Employees can only cancel/reschedule their own bookings
