import type { Request, Response, NextFunction } from "express";
import { maintenanceService } from "./maintenance.service.js";
import { handleRouteError } from "../../shared/utils/http.js";
import { AppError } from "../../middleware/error.middleware.js";

export const maintenanceController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const rows = await maintenanceService.list(
        req.query as Record<string, unknown>,
        req.user,
      );
      res.json(rows);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await maintenanceService.create(req.body, req.user);
      res.status(201).json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async approve(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await maintenanceService.approve(req.params.id as string, req.user);
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async reject(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await maintenanceService.reject(req.params.id as string, req.user);
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async assign(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await maintenanceService.assign(
        req.params.id as string,
        req.body,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async start(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await maintenanceService.start(req.params.id as string, req.user);
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async resolve(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await maintenanceService.resolve(req.params.id as string, req.user);
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },
};
