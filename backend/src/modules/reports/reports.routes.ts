import { Router } from "express";
import { reportsController } from "./reports.controller.js";

/** OWNER: Reports & dashboard stats */
export const reportsRouter = Router();

reportsRouter.get("/health", (_req, res) => {
  res.json({ module: "reports", status: "skeleton" });
});

reportsRouter.get("/dashboard", reportsController.dashboard);
reportsRouter.get("/utilization", reportsController.utilization);
reportsRouter.get("/maintenance-frequency", reportsController.maintenanceFrequency);
reportsRouter.get("/department-allocation", reportsController.departmentAllocation);
reportsRouter.get("/booking-heatmap", reportsController.bookingHeatmap);
reportsRouter.get("/export.csv", reportsController.exportCsv);
