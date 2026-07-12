# Reports module

## Endpoints (auth required)
- `GET /api/reports/dashboard` — role-scoped KPIs
- `GET /api/reports/utilization`
- `GET /api/reports/maintenance-frequency`
- `GET /api/reports/department-allocation`
- `GET /api/reports/booking-heatmap`
- `GET /api/reports/export.csv?type=utilization|maintenance|department`

Admin / Asset Manager: org-wide. Department Head: own department. Employee: personal dashboard only.
