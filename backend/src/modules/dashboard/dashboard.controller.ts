import { Request, Response, NextFunction } from "express";
import { DashboardService } from "./dashboard.service.js";

const dashboardService = new DashboardService();

export class DashboardController {
  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await dashboardService.getStats();
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }

  async getOverdueReturns(req: Request, res: Response, next: NextFunction) {
    try {
      const overdue = await dashboardService.getOverdueReturns();
      res.json(overdue);
    } catch (error) {
      next(error);
    }
  }

  async getRecentActivity(req: Request, res: Response, next: NextFunction) {
    try {
      const activity = await dashboardService.getRecentActivity();
      res.json(activity);
    } catch (error) {
      next(error);
    }
  }
}
