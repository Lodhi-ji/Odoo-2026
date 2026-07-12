import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../middleware/error.middleware.js";

const ni =
  (msg: string) => (_req: Request, _res: Response, next: NextFunction) =>
    next(new AppError(501, msg));

export const reportsController = {
  dashboard: ni("GET /reports/dashboard — KPI cards"),
  utilization: ni("GET /reports/utilization"),
  maintenanceFrequency: ni("GET /reports/maintenance-frequency"),
  departmentAllocation: ni("GET /reports/department-allocation"),
  bookingHeatmap: ni("GET /reports/booking-heatmap"),
  exportCsv: ni("GET /reports/export.csv"),
};
