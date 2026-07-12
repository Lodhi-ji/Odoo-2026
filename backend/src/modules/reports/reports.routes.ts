import { Router } from "express";
import { stubHandler } from "../../shared/utils/stub.js";

export const reportsRouter = Router();

reportsRouter.get("/health", (_req, res) => {
  res.json({ module: "reports", status: "skeleton" });
});

reportsRouter.get(
  "/dashboard",
  stubHandler("GET", "/api/reports/dashboard", {
    response: {
      available: 0,
      allocated: 0,
      maintenanceToday: 0,
      activeBookings: 0,
      pendingTransfers: 0,
      upcomingReturns: 0,
      overdueReturns: 0,
      overdueAllocations: [],
    },
    rules: ["role-scoped counts"],
  }),
);

reportsRouter.get(
  "/utilization",
  stubHandler("GET", "/api/reports/utilization"),
);
reportsRouter.get(
  "/maintenance-frequency",
  stubHandler("GET", "/api/reports/maintenance-frequency"),
);
reportsRouter.get(
  "/department-allocation",
  stubHandler("GET", "/api/reports/department-allocation"),
);
reportsRouter.get(
  "/booking-heatmap",
  stubHandler("GET", "/api/reports/booking-heatmap"),
);
reportsRouter.get(
  "/export.csv",
  stubHandler("GET", "/api/reports/export.csv", {
    query: { type: "utilization|maintenance|department" },
  }),
);
