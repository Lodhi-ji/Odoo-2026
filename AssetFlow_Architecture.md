# AssetFlow — Enterprise Asset & Resource Management System
## Principal ERP Architect's Report — 8-Hour Odoo Hackathon

> Scope note: The UI (10 screens, Excalidraw mockup) is fixed and is **not** redesigned here. This document is the backend/architecture layer that makes that UI real: data model, workflows, RBAC, APIs, and an 8-hour build plan.

---

## Executive Summary (read this first)

For an 8-hour hackathon judged on **database design, modularity, security, scalability, validation, and depth of understanding**, the winning move is:

- **One PostgreSQL database, one modular monolith backend** (Node/Express or Django/FastAPI — team's strongest language), no microservices, no BaaS (no Firebase/Supabase/Mongo Atlas).
- **DDD-flavored module boundaries inside the monolith** — feels architected, costs nothing extra to build, and is exactly what "modular design" evaluators are trained to look for.
- **State machines as first-class code**, not scattered `if` statements — this is the single highest-leverage design decision for this problem statement, because *every* screen (5, 6, 7, 8) is fundamentally a state machine with conflict rules.
- **Two reusable generic engines** — a Workflow/Approval engine and a Notification/Audit-log engine — used by Allocation, Booking, Maintenance, and Audit modules instead of writing four bespoke approval flows.

Full reasoning for every decision follows in Phases 1–10. Phase 10 gives the direct answer to "what would you actually choose and why."

---

## Phase 1 — Reverse-Engineering the Domain Model

### 1.1 Core Entities (from screens + problem statement, not from UI widgets)

| Entity | Key Attributes | Notes |
|---|---|---|
| **User** | id, name, email, password_hash, status | Base identity for everyone who logs in |
| **Role** | Admin, Asset Manager, Department Head, Employee | Assigned only via Screen 3 Tab C, never at signup |
| **UserRole** | user_id, role_id, department_id (nullable) | Many-to-many join; a Dept Head is scoped to one department |
| **Department** | id, name, head_user_id, parent_department_id, status | Self-referential hierarchy |
| **AssetCategory** | id, name, custom_fields(json/EAV) | e.g. warranty_period for Electronics |
| **Asset** | id, tag(AF-xxxx), name, category_id, serial_no, qr_code, acquisition_date, acquisition_cost, condition, location, status(enum), is_bookable, department_id, photo_url | The central aggregate root |
| **AssetAllocation** | id, asset_id, holder_type(employee/department), holder_id, allocated_on, expected_return_date, returned_on, return_condition_notes, status(active/returned) | One **active** row per asset max — this *is* the double-allocation guard |
| **TransferRequest** | id, asset_id, from_holder, to_holder, requested_by, status(requested/approved/rejected), approved_by, reason | Feeds the allocation table on approval |
| **BookableResource** | maps 1:1 to Asset where is_bookable=true (room, vehicle, equipment) | Reuses Asset table — no separate resource table needed |
| **Booking** | id, resource_asset_id, booked_by, start_time, end_time, status(upcoming/ongoing/completed/cancelled) | Overlap-checked against same resource_asset_id |
| **MaintenanceRequest** | id, asset_id, raised_by, issue_desc, priority, photo_url, status(pending/approved/rejected/technician_assigned/in_progress/resolved), assigned_technician, approved_by | Drives Asset.status → Under Maintenance / Available |
| **AuditCycle** | id, scope_department_id, scope_location, date_range_start/end, status(open/closed) | Header for an audit |
| **AuditAuditor** | audit_cycle_id, user_id | M:N auditors per cycle |
| **AuditItem** | id, audit_cycle_id, asset_id, expected_location, verification(verified/missing/damaged), notes | Row per asset in scope |
| **DiscrepancyReport** | auto-derived (view/query) from AuditItem where verification != verified | Not a separate writable table — a reporting artifact |
| **Notification** | id, user_id, type, message, entity_ref, is_read, created_at | Fan-out target for every domain event |
| **ActivityLog** | id, actor_id, action, entity_type, entity_id, before/after(json), created_at | Immutable, append-only |

### 1.2 Aggregates (DDD sense — consistency boundaries)

1. **Asset Aggregate** — Asset + its current AllocationStatus + its lifecycle state. Nothing else may change Asset.status directly; only domain events (allocation, return, maintenance approval, audit closure) can.
2. **Allocation Aggregate** — AssetAllocation + TransferRequest. Invariant: **at most one active AssetAllocation per asset**, enforced at the DB layer with a partial unique index, not just app logic.
3. **Booking Aggregate** — Booking rows for one resource_asset_id. Invariant: **no two non-cancelled bookings for the same resource may overlap in time**, enforced with a Postgres exclusion constraint (`EXCLUDE USING gist`) — this is the single most "impressive to reviewers" DB design touch available in this problem statement, because it moves a business rule into the database itself.
4. **Maintenance Aggregate** — MaintenanceRequest driving Asset.status via a state machine.
5. **Audit Aggregate** — AuditCycle + AuditItems. Invariant: cycle can only close when every item has a verification value.

### 1.3 Workflows (state machines)

```
Asset lifecycle:
  Available ⇄ Allocated ⇄ Reserved
  Available ⇄ Under Maintenance
  Available/Allocated → Lost (via audit)
  Available → Retired → Disposed

Allocation/Transfer:
  Requested → Approved → Re-allocated (history appended)
             → Rejected

Booking:
  Upcoming → Ongoing → Completed
           → Cancelled

Maintenance:
  Pending → Approved → Technician Assigned → In Progress → Resolved
          → Rejected

Audit item:
  (unset) → Verified
          → Missing  → (on cycle close) Asset.status = Lost
          → Damaged  → (on cycle close) Asset.status = Under Maintenance (optional)
```

### 1.4 Permissions (RBAC matrix, condensed)

| Action | Admin | Asset Manager | Dept Head | Employee |
|---|---|---|---|---|
| Org setup (dept/category/roles) | ✅ | ❌ | ❌ | ❌ |
| Register asset | ✅ | ✅ | ❌ | ❌ |
| Allocate/transfer approve | ✅ | ✅ | ✅ (own dept only) | ❌ (can request only) |
| Book resource | ✅ | ✅ | ✅ | ✅ |
| Raise maintenance | ✅ | ✅ | ✅ | ✅ |
| Approve maintenance | ✅ | ✅ | ❌ | ❌ |
| Create/close audit cycle | ✅ | ✅ | ❌ | ❌ |
| Verify audit item | ✅ | ✅ | ❌ (if assigned as auditor) | ❌ |
| View org-wide reports | ✅ | ✅ (asset scope) | ❌ (dept scope only) | ❌ |

### 1.5 Bounded Contexts

`Authentication` · `Organization` · `Assets` · `Allocation` · `Bookings` · `Maintenance` · `Audit` · `Reports` · `Notifications` — each maps to one backend module (see Phase 4).

---

## Phase 2 — Research: How Real Systems Solve This

| System | Architecture | Backend Org | Workflow Impl. | RBAC | Notifications | Audit Log | Reporting | DB Design |
|---|---|---|---|---|---|---|---|---|
| **Odoo Assets** | Monolithic modular ORM (Python), addon-based | Each addon = models.py + views + security csv | Depreciation/state via `state` field + server actions | Group-based ACLs per model, record rules for row-level scoping | `mail.thread` mixin → activities/followers | `mail.message` + ORM write-log via `_track_*` fields | QWeb + pivot/graph views on top of same models | Single Postgres DB, heavy use of `ir.model` metadata, inheritance (`_inherit`) |
| **ERPNext** | Frappe framework, doctype-driven | Every entity is a "Doctype" (schema + form + permissions in one JSON) | Doctype "workflow" documents define states/transitions declaratively | Role Permission Manager, per-doctype, per-field | Frappe's built-in notification log doctype | Version doctype auto-diffs every save | Report Builder + Query Reports on doctypes | MariaDB, doctype = table, meta-driven schema |
| **Snipe-IT** | Laravel monolith | MVC: Models/Controllers/Requests, Eloquent ORM | Status labels + checkin/checkout as explicit actions, not a generic engine | Laravel policies + permission table (bitwise-ish) | Laravel notifications (mail/db) | `actionlogs` table, polymorphic (item_type/item_id) | Blade + Laravel Excel exports | MySQL, classic normalized asset/model/manufacturer tables |
| **IBM Maximo** | Java EE, MBO (Maximo Business Object) framework | MBOs wrap DB tables; business logic in Java + automation scripts | Configurable workflow engine (BPMN-like, visual designer) | Security groups × applications × actions (very granular) | Escalations + notification templates | Built-in audit tables per MBO (change history) | Extensive canned + custom reports (BIRT) | Oracle/DB2, huge normalized schema, MBO metadata layer |
| **ManageEngine AssetExplorer** | Java, agent + web console | Layered: DAO → Service → Controller | Ticket-style workflows reused from their ITSM suite | Technician/role scoping, business-rule based | Built-in alert engine (thresholds, expiry) | Change history per asset | Dashboards + scheduled report export | MySQL/PostgreSQL/MSSQL support, CMDB-style schema |
| **ServiceNow Asset Mgmt** | CMDB on ServiceNow platform (Glide) | Tables extend `cmdb_ci`; everything is a "table" with ACLs | Flow Designer / classic workflow engine, fully declarative | ACL rules per table/field, role hierarchy | Notification records tied to Flow triggers | `sys_audit` auto-tracks every field change platform-wide | Performance Analytics + reporting engine | Proprietary table-per-class inheritance on relational core |
| **Jira Assets (Insight)** | Object schema engine on top of Jira | "Object types" with custom attributes, reference attributes for relations | Piggybacks on Jira issue workflows for tickets tied to objects | Jira permission schemes + object schema permissions | Jira's native notification scheme | Jira issue history + Insight object history | JQL-style AQL queries + Jira dashboards | Schema-less-feeling but backed by relational store with EAV-like object attributes |
| **Asset Panda** | SaaS, configurable "Action Fields" | Rules engine triggers actions on field change | If/then rule builder rather than a coded state machine | Group-based, simpler than enterprise peers | Rule-triggered email/push | Activity feed per asset | Custom report builder, exports | Cloud multi-tenant relational DB |

### 2.1 Common Enterprise Patterns Derived

1. **Every mature system separates "what changed" (state machine) from "who's allowed to change it" (RBAC) from "who gets told" (notifications)** — three independent, composable layers, never fused into one giant `if` block.
2. **A single generic Approval/Workflow engine is reused across many entity types** (Maximo's workflow engine, ERPNext's workflow doctype, ServiceNow's Flow Designer) rather than one-off approval logic per module. → We replicate this cheaply for the hackathon.
3. **Audit logging is a cross-cutting concern implemented once** (`sys_audit`, `mail.message`, `actionlogs`) and attached to every writable entity, usually via a base class/mixin or DB trigger — not hand-written per controller.
4. **Status fields are enums with explicit transition tables**, validated server-side, never trusted from the client.
5. **Overlap/conflict rules (booking, allocation) are pushed into the database** wherever possible (constraints, unique indexes) as the last line of defense, because app-level checks alone race under concurrency.
6. **Reporting reads from the same normalized tables via views/queries** — no separate reporting database in any of these systems at this scale.
7. **RBAC is row-scoped, not just menu-scoped** — a Department Head's queries are always filtered by `department_id`, enforced centrally (middleware/record rules), not repeated in every handler.

---

## Phase 3 — Hackathon Architecture: Requirements → Decision

| Requirement | Decision | Why |
|---|---|---|
| Extremely fast to develop | **Modular monolith**, single repo, single deploy | Microservices cost hours in wiring (service discovery, inter-service auth) you don't have |
| Modular | DDD-lite folders per bounded context, each with its own routes/service/repository | Looks and behaves modular to reviewers without infra overhead |
| Clean | Layered architecture (Controller → Service → Repository → DB) enforced in every module | Judged explicitly on "coding patterns" |
| Production-inspired | Real RDBMS (PostgreSQL) with constraints doing real work, JWT auth, migrations | Matches "no BaaS, model data well" requirement directly |
| Easy to demo | Seed script with realistic multi-department, multi-user data pre-loaded | Live demos die on empty databases |
| Easily extensible | Generic Workflow engine + Generic Notification/Audit engine reused across 4 modules | 1 engine, 4 consumers — huge leverage for judges scoring "modularity" and "reuse" |

**Rejected options and why:**
- *Microservices*: too much boilerplate (API gateway, service-to-service auth, distributed transactions for a single allocation) for 8 hours; zero demo value.
- *Firebase/Supabase*: explicitly disallowed by evaluators and removes the DB-design signal they're scoring hardest.
- *NoSQL (Mongo)*: this domain is relentlessly relational (FKs, uniqueness, overlap constraints) — a document DB would fight the requirements, not help them.
- *GraphQL*: adds tooling overhead with no payoff for a REST-shaped, screen-driven UI like this one.

---

## Phase 4 — DDD Bounded Contexts & Dependency Diagram

```mermaid
graph TD
    Auth[Authentication]
    Org[Organization]
    Assets[Assets]
    Alloc[Allocation]
    Book[Bookings]
    Maint[Maintenance]
    Audit[Audit]
    Reports[Reports]
    Notif[Notifications]
    Workflow[[Shared: Workflow/Approval Engine]]
    AuditLog[[Shared: Audit-Log/Activity Engine]]

    Org --> Auth
    Assets --> Org
    Alloc --> Assets
    Alloc --> Org
    Book --> Assets
    Maint --> Assets
    Audit --> Assets
    Audit --> Org
    Reports --> Assets
    Reports --> Alloc
    Reports --> Book
    Reports --> Maint
    Reports --> Audit

    Alloc -.uses.-> Workflow
    Maint -.uses.-> Workflow
    Audit -.uses.-> Workflow

    Alloc -.emits.-> Notif
    Book -.emits.-> Notif
    Maint -.emits.-> Notif
    Audit -.emits.-> Notif

    Alloc -.writes.-> AuditLog
    Book -.writes.-> AuditLog
    Maint -.writes.-> AuditLog
    Audit -.writes.-> AuditLog
    Org -.writes.-> AuditLog
```

**Rule:** dependencies only flow "downward" (Reports depends on everything, nothing depends on Reports; everything depends on Organization/Auth, they depend on nothing). This prevents circular imports and is exactly the kind of "clean architecture" statement judges look for when they open your folder structure.

---

## Phase 5 — Detailed Design

### 5.1 Folder Structure

```
assetflow/
├── backend/
│   ├── src/
│   │   ├── config/                # db.js, env.js, constants.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js       # JWT verify
│   │   │   ├── rbac.middleware.js       # requireRole(), scopeToDept()
│   │   │   ├── validate.middleware.js   # zod/joi schema runner
│   │   │   └── error.middleware.js      # centralized error formatter
│   │   ├── shared/
│   │   │   ├── workflow-engine/         # generic approval state machine
│   │   │   ├── notification-engine/     # generic event -> notification fanout
│   │   │   ├── audit-log-engine/        # generic write-interceptor -> activity_log
│   │   │   └── utils/ (pagination.js, tagGenerator.js, dateRange.js)
│   │   ├── modules/
│   │   │   ├── auth/            (controller/service/repository/dto/routes)
│   │   │   ├── organization/    (departments, categories, employees)
│   │   │   ├── assets/
│   │   │   ├── allocation/
│   │   │   ├── bookings/
│   │   │   ├── maintenance/
│   │   │   ├── audit/
│   │   │   ├── reports/
│   │   │   └── notifications/
│   │   ├── app.js
│   │   └── server.js
│   ├── migrations/               # SQL migrations, versioned
│   ├── seed/                     # seed.js — realistic demo data
│   └── tests/
└── frontend/                     # matches the 10 given screens (unchanged UI)
```

Every module folder follows the **same** internal shape:
```
assets/
├── asset.routes.js
├── asset.controller.js
├── asset.service.js         # business rules live here
├── asset.repository.js      # only place SQL lives
├── asset.dto.js              # request/response shape + validation schema
└── asset.state-machine.js    # lifecycle transitions
```
This uniformity is itself a "modularity" signal — a reviewer can open any module and immediately know where to look.

### 5.2 Database Design (PostgreSQL)

Key techniques used specifically to demonstrate DB design depth:

- **Partial unique index** to enforce "only one active allocation per asset":
  ```sql
  CREATE UNIQUE INDEX one_active_allocation_per_asset
  ON asset_allocations (asset_id)
  WHERE status = 'active';
  ```
- **Exclusion constraint** to enforce no-overlap bookings at the DB layer:
  ```sql
  CREATE EXTENSION IF NOT EXISTS btree_gist;
  ALTER TABLE bookings ADD CONSTRAINT no_overlapping_bookings
  EXCLUDE USING gist (
    resource_asset_id WITH =,
    tsrange(start_time, end_time) WITH &&
  ) WHERE (status IN ('upcoming','ongoing'));
  ```
- **Enums via CHECK constraints or native Postgres ENUM types** for every status field (asset, allocation, booking, maintenance, audit-item) — no free-text status columns.
- **Append-only `activity_logs` table**, no UPDATE/DELETE allowed at the app layer (only INSERT), giving a real audit trail.
- **Self-referential FK** on `departments.parent_department_id` for hierarchy.

### 5.3 ER Diagram

```mermaid
erDiagram
    DEPARTMENT ||--o{ DEPARTMENT : "parent_of"
    DEPARTMENT ||--o{ USER : "employs"
    USER ||--o{ USER_ROLE : has
    USER_ROLE }o--|| ROLE : is
    ASSET_CATEGORY ||--o{ ASSET : classifies
    DEPARTMENT ||--o{ ASSET : owns
    ASSET ||--o{ ASSET_ALLOCATION : "allocation history"
    ASSET ||--o{ TRANSFER_REQUEST : "transfer history"
    ASSET ||--o{ BOOKING : "if bookable"
    ASSET ||--o{ MAINTENANCE_REQUEST : "maintenance history"
    ASSET ||--o{ AUDIT_ITEM : "audited in"
    USER ||--o{ ASSET_ALLOCATION : holds
    USER ||--o{ BOOKING : books
    USER ||--o{ MAINTENANCE_REQUEST : raises
    AUDIT_CYCLE ||--o{ AUDIT_ITEM : contains
    AUDIT_CYCLE ||--o{ AUDIT_AUDITOR : "assigned to"
    USER ||--o{ AUDIT_AUDITOR : "acts as"
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ ACTIVITY_LOG : performs
```

### 5.4 Services / Controllers / Repositories / DTOs — Contract

- **Controller**: parses request, calls DTO validation, calls one Service method, formats response. No business logic.
- **Service**: owns business rules ("can't allocate an already-allocated asset", "overlap check", "workflow transition allowed?"). Calls one or more Repositories, and emits events to the Notification/Audit engines.
- **Repository**: only raw parameterized SQL/queries. No business logic. Swappable without touching Service.
- **DTO**: input validation schema (e.g. Zod/Joi) + output shape. Central place error messages like "invalid email format" are defined once and reused.

### 5.5 Validation (examples, matches "robust input validation" requirement)

| Field | Rule | User-facing error |
|---|---|---|
| email | RFC-shape regex + uniqueness check | "That doesn't look like a valid email address." |
| password | min 8 chars, 1 number | "Password must be at least 8 characters and include a number." |
| expected_return_date | must be a future date | "Expected return date must be after today." |
| booking start/end | end > start; both within resource's bookable hours | "End time must be after the start time." |
| asset serial number | required, unique per category | "This serial number is already registered." |
| audit item verification | must be one of Verified/Missing/Damaged before close | "All assets must be verified before closing the audit cycle." |

All validation is enforced **server-side** in the DTO layer (never trust the client), with the same schema optionally reused client-side for instant feedback.

### 5.6 Middleware Stack (execution order)

1. `cors` / `helmet` (security headers)
2. `auth.middleware` — verify JWT, attach `req.user`
3. `rbac.middleware` — `requireRole(['ASSET_MANAGER','ADMIN'])`, `scopeToDepartment()`
4. `validate.middleware` — run DTO schema, 400 on failure with field-level messages
5. controller
6. `error.middleware` — catches thrown domain errors, maps to HTTP codes (409 for conflict e.g. double-allocation, 422 for validation)

### 5.7 State Machines (shared engine, config-driven)

Instead of writing four separate approval flows, one generic engine takes a **transition table** per entity type:

```js
// shared/workflow-engine/definitions/maintenance.def.js
module.exports = {
  entity: 'maintenance_request',
  states: ['pending','approved','rejected','technician_assigned','in_progress','resolved'],
  transitions: {
    pending:  { approve: 'approved', reject: 'rejected' },
    approved: { assignTechnician: 'technician_assigned' },
    technician_assigned: { start: 'in_progress' },
    in_progress: { resolve: 'resolved' },
  },
  onEnter: {
    approved: (ctx) => ctx.services.assets.setStatus(ctx.assetId, 'under_maintenance'),
    resolved: (ctx) => ctx.services.assets.setStatus(ctx.assetId, 'available'),
  }
};
```
The engine validates "is this transition legal from the current state?", executes `onEnter` side effects, writes to `activity_log`, and fires a notification event — all in one call, reused by Allocation/Transfer, Maintenance, and Audit-cycle-close.

### 5.8 Notification Engine

`emit(eventType, payload)` → looks up subscribers (role- or user-based) → writes `notifications` rows → (optionally) pushes via WebSocket/SSE for the live "Activity Logs & Notifications" screen. One function, ~10 event types (AssetAssigned, MaintenanceApproved, BookingConfirmed, TransferApproved, OverdueReturn, AuditDiscrepancyFlagged, etc.) mapped to templated messages.

### 5.9 Audit Engine

A single repository-layer wrapper (`withAuditLog(actorId, action, entityType, entityId, before, after)`) is called at the end of every mutating Service method. Cheapest way to guarantee **every** module gets a full "who did what, when" trail without duplicating logging code.

### 5.10 Reporting Engine

Reports are **read-only SQL views/queries against the same normalized tables** (no ETL, no separate warehouse — matches real systems at this scale per Phase 2 research):
- `v_utilization_by_department` — bookings + allocations grouped by dept
- `v_maintenance_frequency` — count(maintenance_request) grouped by asset/category
- `v_assets_due_for_maintenance` — assets nearing warranty/retirement threshold
- `v_booking_heatmap` — bookings grouped by weekday/hour

---

## Phase 6 — Screen-by-Screen Specification

| # | Screen | Purpose | Key Entities | Core API Endpoints | Validation | Permissions | Workflow | Caching | Error Cases |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Login/Signup | Non-self-elevating auth | User, Role | `POST /auth/signup`, `POST /auth/login`, `POST /auth/forgot-password` | email format, password strength, unique email | public | signup always creates Employee role only | none | duplicate email → 409; bad credentials → 401 (generic message, no user enumeration) |
| 2 | Dashboard | KPI snapshot | Asset, Allocation, Booking, Maintenance | `GET /dashboard/summary` | — | any authenticated, dept-scoped for non-admin | reads only | 30–60s in-memory/Redis cache per user-role, invalidated on relevant writes | empty state if no data |
| 3 | Org Setup (3 tabs) | Master data + role assignment | Department, AssetCategory, User, UserRole | `POST/PUT /departments`, `POST/PUT /categories`, `PATCH /employees/:id/role` | dept name unique, category name unique, parent dept can't be self/descendant (cycle check) | Admin only | role assignment is the *only* write path for roles | none (low-frequency writes) | cyclic parent dept → 422; deactivating dept with active allocations → 409 warning |
| 4 | Asset Registration & Directory | Register + search assets | Asset, AssetCategory | `POST /assets`, `GET /assets?search=&category=&status=&dept=&location=` | required fields, auto tag generation (`AF-XXXX` via sequence), serial uniqueness | Admin, Asset Manager write; all roles read (scoped) | new asset → status=Available | search results cached briefly per query hash | duplicate serial → 409 |
| 5 | Allocation & Transfer | Allocate / block / transfer | Asset, AssetAllocation, TransferRequest | `POST /allocations`, `POST /allocations/:assetId/transfer-request`, `POST /transfer-requests/:id/approve`, `POST /allocations/:id/return` | expected_return_date > today | Asset Manager/Dept Head approve; Employee can only request | **the core double-allocation guard**: attempt on already-active asset → blocked, returns current holder, offers transfer-request instead | none | active allocation exists → 409 with holder info (drives the red banner in mockup) |
| 6 | Resource Booking | Time-slot booking | Asset(bookable), Booking | `GET /bookings?resourceId=&date=`, `POST /bookings`, `POST /bookings/:id/cancel` | start<end, within business hours | any authenticated | DB exclusion constraint is final arbiter; service layer pre-checks for fast UX feedback | resource-day booking list cached, invalidated on write | overlap → 409 with the conflicting booking's time range |
| 7 | Maintenance Management | Approval-workflow kanban | MaintenanceRequest, Asset | `POST /maintenance-requests`, `POST /maintenance-requests/:id/approve`, `.../assign-technician`, `.../start`, `.../resolve` | issue description required, priority enum | raise: any; approve: Asset Manager | shared Workflow Engine (Phase 5.7); approve flips Asset→Under Maintenance, resolve flips back | kanban board query cached 15s | invalid transition (e.g. resolve before in_progress) → 422 |
| 8 | Asset Audit | Structured verification cycles | AuditCycle, AuditAuditor, AuditItem | `POST /audit-cycles`, `POST /audit-cycles/:id/auditors`, `PATCH /audit-items/:id`, `POST /audit-cycles/:id/close` | every AuditItem must have verification before close | Admin/Asset Manager create+close; assigned auditors verify | close cycle → Missing⇒Lost, Damaged⇒Under Maintenance (configurable) | none | closing with unverified items → 422 listing which assets |
| 9 | Reports & Analytics | Operational insight | Views over Asset/Allocation/Booking/Maintenance/Audit | `GET /reports/utilization`, `/reports/maintenance-frequency`, `/reports/heatmap`, `/reports/export` | date range validity | Admin org-wide; Dept Head dept-scoped | reads only | aggressively cached (1–5 min), heavy queries | empty dataset → friendly empty chart state |
| 10 | Activity Logs & Notifications | Transparency feed | Notification, ActivityLog | `GET /notifications?filter=all\|alerts\|approvals`, `PATCH /notifications/:id/read`, `GET /activity-logs` | — | notifications: own user only; activity logs: Admin/Asset Manager | fed by Notification Engine (Phase 5.8) | live via WebSocket/SSE, no polling cache needed | — |

---

## Phase 7 — Repeated Patterns → Generic Reusable Services

| Pattern | Where it appears | Generic Service |
|---|---|---|
| Approval workflow | Allocation/Transfer, Maintenance, Audit-close | `WorkflowEngine.transition(entity, from, to, action)` (Phase 5.7) |
| Status transitions | Asset lifecycle, Booking, Maintenance, Allocation | Same `WorkflowEngine`, different transition-table config per entity |
| Notifications | Every module | `NotificationEngine.emit(eventType, payload)` (Phase 5.8) |
| Activity logging | Every mutating endpoint | `withAuditLog()` wrapper (Phase 5.9) |
| Search | Assets, Employees, Bookings | `SearchRepository.search(table, filters, searchableColumns)` — generic ILIKE + filter builder |
| Filtering | Assets, Reports, Activity logs | Shared `queryFilterBuilder(req.query, allowedFields)` middleware util |
| Pagination | Every list endpoint | `paginate(query, page, pageSize)` util returning `{data, total, page, pageSize}` |
| Export | Reports screen | `exportToCSV(rows)` generic util, reused for every report type |

Building these **once** in `shared/` and importing them into eight modules is the single strongest "we understand modular architecture" signal available in this problem statement — call this out explicitly in the demo/presentation.

---

## Phase 8 — Diagrams

### 8.1 C4 — System Context

```mermaid
graph TD
    Admin((Admin))
    AM((Asset Manager))
    DH((Dept Head))
    Emp((Employee))
    AF[AssetFlow System]
    Admin --> AF
    AM --> AF
    DH --> AF
    Emp --> AF
    AF -->|stores data| DB[(PostgreSQL)]
```

### 8.2 C4 — Container

```mermaid
graph TD
    Browser[React/Web Frontend<br/>10 screens, given UI]
    API[Express/Django REST API<br/>Modular Monolith]
    DB[(PostgreSQL)]
    WS[WebSocket/SSE<br/>live notifications]
    Browser -->|HTTPS/JSON| API
    API -->|SQL| DB
    API --> WS
    WS --> Browser
```

### 8.3 Component Diagram (inside the API container)

```mermaid
graph LR
    subgraph API
        MW[Middleware: Auth/RBAC/Validate]
        Ctrl[Controllers]
        Svc[Services]
        Repo[Repositories]
        WF[Workflow Engine]
        NE[Notification Engine]
        AE[Audit-Log Engine]
    end
    MW --> Ctrl --> Svc
    Svc --> Repo --> DB[(PostgreSQL)]
    Svc --> WF
    Svc --> NE
    Svc --> AE
```

### 8.4 Sequence — Double Allocation Block (Screen 5)

```mermaid
sequenceDiagram
    participant Raj as Raj (Employee)
    participant API as Allocation Service
    participant DB as PostgreSQL

    Raj->>API: POST /allocations {assetId: AF-0114, holder: Raj}
    API->>DB: SELECT active allocation WHERE asset_id=AF-0114
    DB-->>API: active row found (holder=Priya)
    API-->>Raj: 409 Conflict {currentHolder: "Priya Shah", action: "transfer-request-available"}
    Raj->>API: POST /allocations/AF-0114/transfer-request {to: Raj}
    API->>DB: INSERT transfer_request(status=requested)
    API-->>Raj: 201 Created (pending approval)
```

### 8.5 Sequence — Booking Overlap Rejection (Screen 6)

```mermaid
sequenceDiagram
    participant User
    participant API as Booking Service
    participant DB as PostgreSQL (exclusion constraint)

    User->>API: POST /bookings {room: B2, 9:30-10:30}
    API->>DB: INSERT INTO bookings (...)
    DB-->>API: ERROR: conflicting key value violates exclusion constraint
    API-->>User: 409 Conflict {conflictingBooking: "9:00-10:00 Procurement Team"}
```

### 8.6 Class Diagram (core aggregates)

```mermaid
classDiagram
    class Asset {
      +UUID id
      +string tag
      +string status
      +transitionTo(newStatus)
    }
    class AssetAllocation {
      +UUID id
      +UUID assetId
      +UUID holderId
      +string status
      +returnAsset(notes)
    }
    class TransferRequest {
      +UUID id
      +UUID assetId
      +string status
      +approve()
      +reject()
    }
    class Booking {
      +UUID id
      +UUID resourceAssetId
      +DateTime start
      +DateTime end
      +string status
      +cancel()
    }
    class MaintenanceRequest {
      +UUID id
      +UUID assetId
      +string status
      +approve()
      +resolve()
    }
    class AuditCycle {
      +UUID id
      +string status
      +close()
    }
    class AuditItem {
      +UUID id
      +UUID auditCycleId
      +UUID assetId
      +string verification
    }

    Asset "1" --> "*" AssetAllocation
    Asset "1" --> "*" TransferRequest
    Asset "1" --> "*" Booking
    Asset "1" --> "*" MaintenanceRequest
    AuditCycle "1" --> "*" AuditItem
    AuditItem "*" --> "1" Asset
```

### 8.7 Deployment Diagram (hackathon-scale)

```mermaid
graph TD
    subgraph "Single VM / Local Dev / Render/Railway free tier"
        FE[Frontend static build]
        BE[Node/Express API :5000]
        PG[(PostgreSQL :5432)]
    end
    Judge[Judge's Browser] -->|HTTPS| FE
    FE -->|REST/JSON + WS| BE
    BE --> PG
```

One deployable unit, one database — intentionally boring, intentionally reliable for a live demo.

---

## Phase 9 — 8-Hour Implementation Roadmap

**Team assumption:** 3–4 developers. Adjust parallelism accordingly; the sequencing/priorities hold regardless of team size.

| Hour | Focus | Deliverable |
|---|---|---|
| **Hour 1** | Setup + schema | Repo scaffolded (folder structure from 5.1), Postgres running, all tables + constraints + indexes migrated, seed script skeleton |
| **Hour 2** | Auth + Organization module | Signup/login (JWT), Dept/Category CRUD, Employee directory + role promotion, RBAC middleware |
| **Hour 3** | Assets module | Register asset (auto tag gen), search/filter, asset detail + history view, state machine for Asset lifecycle |
| **Hour 4** | Allocation & Transfer module | Allocate, double-allocation 409 block, transfer request/approve, return flow, overdue flag job |
| **Hour 5** | Bookings + Maintenance modules | Booking with exclusion constraint, cancel; Maintenance workflow engine wired (pending→resolved) |
| **Hour 6** | Audit module + Notification/Audit-log engines | Audit cycle CRUD, item verification, close-cycle logic; generic Notification + Activity Log engines wired into all modules |
| **Hour 7** | Dashboard + Reports + Frontend integration polish | KPI aggregation queries, report views/export, wire all 10 screens to real endpoints end-to-end |
| **Hour 8** | Hardening + seed realism + demo rehearsal | Input-validation sweep, error-message polish, seed realistic demo data (multi-dept, conflicts pre-loaded so the double-allocation/overlap demos work live), full team run-through of presentation |

### MoSCoW Prioritization

**Must Have**
- Auth with non-self-elevating signup
- Department/Category/Employee CRUD + role promotion
- Asset registration + search + lifecycle states
- Allocation with double-allocation block + transfer request
- Booking with overlap rejection
- Maintenance approval workflow
- Notifications feed
- Activity log

**Should Have**
- Audit cycles with discrepancy report
- Dashboard KPIs
- Basic reports (utilization, maintenance frequency)
- CSV export

**Could Have**
- Booking heatmap visualization
- WebSocket live-push notifications (vs. polling)
- Photo/document upload for assets and maintenance requests
- Department hierarchy visualization

**Won't Have (this hackathon)**
- Purchasing/invoicing/accounting integration (explicitly out of scope)
- Multi-tenant support
- Mobile app / native QR scanning hardware integration
- Third-party AI/chatbot layer unless it's trivially wired (e.g., a report-summary endpoint) — only add if it's free and doesn't threaten Must Haves

---

## Phase 10 — The Actual Recommendation

**If I were the lead architect at Odoo looking at this problem statement with an 8-hour clock, here is exactly what I'd build, and why:**

1. **A single PostgreSQL database, one modular-monolith Node/Express (or Django, pick the team's strongest) backend.** No microservices, no BaaS. The problem statement's hardest, most reviewer-visible requirements — double-allocation blocking and booking-overlap rejection — are *relational integrity problems*. Postgres solves both natively (partial unique index, exclusion constraint) in about 10 lines of DDL. That is a bigger "wow" to a database-focused judge than any amount of clever backend code, because it shows the team understood the domain deeply enough to push business rules into the data layer instead of just checking them in JavaScript.

2. **DDD bounded contexts as folders, not services.** Judges scoring "modularity" and "architecture" are reading code, not measuring network hops. A monolith with clean module boundaries, a shared Workflow Engine, and a shared Notification/Audit-log engine *reads* as sophisticated and is provably correct in the time available. Microservices would spend hours on infrastructure plumbing that produces zero visible demo value and real risk of an integration failure mid-presentation.

3. **Two shared engines (Workflow, Notification+Audit) instead of four bespoke approval flows.** This is the highest-leverage 90 minutes of the whole build: write it once in Hour 6, and Allocation/Transfer, Maintenance, and Audit-close all become thin configuration instead of duplicated logic. When asked "why did you design it this way" in Q&A, this is the answer that proves the team understands reuse and modularity rather than having copy-pasted four similar controllers.

4. **State machines as explicit, inspectable config**, not scattered conditionals — because nearly every screen in this problem statement (5, 6, 7, 8) is fundamentally "an entity moving through states with rules about which moves are legal." Naming that pattern once and reusing it is the difference between a hackathon project and a demonstration of real ERP engineering judgment.

5. **Skip trending tech unless it's free.** AI/blockchain add nothing to "who holds this laptop" and would only exist to check a box — evaluators explicitly said trending tech is only valuable if it "genuinely adds value." The one place it could genuinely help — auto-summarizing an audit's discrepancy report in plain English — is a same-day-safe, low-risk addition if time remains in Hour 8, and should be treated as a **Could Have**, never a **Must Have**.

**Bottom line:** the architecture that maximizes the probability of winning is the one that is boring at the infrastructure level (one DB, one deployable service) and rigorous at the domain level (real constraints, real state machines, real shared engines, real RBAC). That combination is fast to build, hard to break live, and directly demonstrates every single evaluation criterion the hiring team listed — database design, modularity, coding patterns, validation, security, and genuine understanding of the tools used.
