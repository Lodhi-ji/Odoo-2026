import { Router } from "express";
import { maintenanceController } from "./maintenance.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";

export const maintenanceRouter = Router();

maintenanceRouter.get("/health", (_req, res) => {
  res.json({ module: "maintenance", status: "implemented" });
});

maintenanceRouter.get("/", authMiddleware, maintenanceController.list);

maintenanceRouter.post("/", authMiddleware, maintenanceController.create);

maintenanceRouter.post(
  "/:id/approve",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  maintenanceController.approve,
);

maintenanceRouter.post(
  "/:id/reject",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  maintenanceController.reject,
);

maintenanceRouter.post(
  "/:id/assign",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  maintenanceController.assign,
);

maintenanceRouter.post(
  "/:id/start",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  maintenanceController.start,
);

maintenanceRouter.post(
  "/:id/resolve",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  maintenanceController.resolve,
);
