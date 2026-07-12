# Organization module (Admin)

## Endpoints
- `GET /api/organization/departments` — authenticated
- `POST|PATCH /api/organization/departments` — **Admin**
- `GET /api/organization/categories` — authenticated
- `POST|PATCH /api/organization/categories` — **Admin**
- `GET /api/organization/employees` — **Admin** (optional `?role=&departmentId=&search=&isActive=`)
- `PATCH /api/organization/employees/:id` — **Admin** promote/demote role, assign dept, activate/deactivate

## Rules
- Signup always creates EMPLOYEE — roles only change here
- Roles: `ADMIN` | `ASSET_MANAGER` | `DEPARTMENT_HEAD` | `EMPLOYEE`
- Cannot demote/deactivate the last active Admin
- Department parent cycle rejected
- Deactivate department with active allocations → **409**
- Assigning a department head promotes that user to `DEPARTMENT_HEAD`
