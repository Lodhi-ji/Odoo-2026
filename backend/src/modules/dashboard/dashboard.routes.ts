import { Router } from "express";
import { DashboardController } from "./dashboard.controller.js";

const router = Router();
const controller = new DashboardController();

// We are assuming authentication middleware will be applied either at the app level or here.
// For now, these are simple endpoints.
router.get("/stats", controller.getStats);
router.get("/overdue-returns", controller.getOverdueReturns);
router.get("/activity", controller.getRecentActivity);

export { router as dashboardRouter };
