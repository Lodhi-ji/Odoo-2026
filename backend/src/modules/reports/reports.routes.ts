import { Router } from "express";
import { reportsController } from "./reports.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";

export const reportsRouter = Router();

reportsRouter.get("/health", (_req, res) => {
  res.json({ module: "reports", status: "implemented" });
});

reportsRouter.get("/dashboard", authMiddleware, reportsController.dashboard);

reportsRouter.get(
  "/utilization",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"),
  reportsController.utilization,
);

reportsRouter.get(
  "/maintenance-frequency",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"),
  reportsController.maintenanceFrequency,
);

reportsRouter.get(
  "/department-allocation",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"),
  reportsController.departmentAllocation,
);

reportsRouter.get(
  "/booking-heatmap",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"),
  reportsController.bookingHeatmap,
);

reportsRouter.get(
  "/export.csv",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"),
  reportsController.exportCsv,
);
