import { Router } from "express";
import { maintenanceController } from "./maintenance.controller.js";

/** OWNER: Maintenance workflow */
export const maintenanceRouter = Router();

maintenanceRouter.get("/health", (_req, res) => {
  res.json({ module: "maintenance", status: "skeleton" });
});

maintenanceRouter.get("/", maintenanceController.list);
maintenanceRouter.post("/", maintenanceController.raise);
maintenanceRouter.post("/:id/approve", maintenanceController.approve);
maintenanceRouter.post("/:id/reject", maintenanceController.reject);
maintenanceRouter.post("/:id/assign", maintenanceController.assign);
maintenanceRouter.post("/:id/start", maintenanceController.start);
maintenanceRouter.post("/:id/resolve", maintenanceController.resolve);
