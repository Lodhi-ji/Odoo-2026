import type { Request, Response, NextFunction } from "express";
import { reportsService } from "./reports.service.js";
import { handleRouteError } from "../../shared/utils/http.js";
import { AppError } from "../../middleware/error.middleware.js";

export const reportsController = {
  async dashboard(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      res.json(await reportsService.dashboard(req.user));
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async utilization(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      res.json(await reportsService.utilization(req.user));
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async maintenanceFrequency(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      res.json(await reportsService.maintenanceFrequency(req.user));
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async departmentAllocation(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      res.json(await reportsService.departmentAllocation(req.user));
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async bookingHeatmap(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      res.json(await reportsService.bookingHeatmap(req.user));
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async exportCsv(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const type = String(req.query.type ?? "utilization");
      const { filename, csv } = await reportsService.exportCsv(type, req.user);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(csv);
    } catch (err) {
      handleRouteError(err, next);
    }
  },
};
