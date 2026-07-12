import { Router } from "express";
import { stubHandler } from "../../shared/utils/stub.js";

export const maintenanceRouter = Router();

maintenanceRouter.get("/health", (_req, res) => {
  res.json({ module: "maintenance", status: "skeleton" });
});

maintenanceRouter.get(
  "/",
  stubHandler("GET", "/api/maintenance", {
    query: { status: "MaintenanceStatus?", assetId: "string?" },
  }),
);

maintenanceRouter.post(
  "/",
  stubHandler("POST", "/api/maintenance", {
    body: {
      assetId: "string",
      description: "string",
      priority: "LOW|MEDIUM|HIGH|CRITICAL",
      photoUrl: "string?",
    },
    status: "PENDING",
  }),
);

maintenanceRouter.post(
  "/:id/approve",
  stubHandler("POST", "/api/maintenance/:id/approve", {
    auth: "ADMIN | ASSET_MANAGER",
    rules: ["asset → UNDER_MAINTENANCE", "use workflow engine"],
  }),
);

maintenanceRouter.post(
  "/:id/reject",
  stubHandler("POST", "/api/maintenance/:id/reject", {
    auth: "ADMIN | ASSET_MANAGER",
  }),
);

maintenanceRouter.post(
  "/:id/assign",
  stubHandler("POST", "/api/maintenance/:id/assign", {
    body: { technicianId: "string" },
    next: "TECHNICIAN_ASSIGNED",
  }),
);

maintenanceRouter.post(
  "/:id/start",
  stubHandler("POST", "/api/maintenance/:id/start", {
    next: "IN_PROGRESS",
    rules: ["only from TECHNICIAN_ASSIGNED"],
  }),
);

maintenanceRouter.post(
  "/:id/resolve",
  stubHandler("POST", "/api/maintenance/:id/resolve", {
    next: "RESOLVED",
    rules: ["asset → AVAILABLE"],
  }),
);
