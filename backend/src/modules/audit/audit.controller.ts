import type { Request, Response, NextFunction } from "express";
import { auditService } from "./audit.service.js";
import { handleRouteError } from "../../shared/utils/http.js";
import { AppError } from "../../middleware/error.middleware.js";

export const auditController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await auditService.list());
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await auditService.create(req.body, req.user);
      res.status(201).json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await auditService.getById(req.params.id as string));
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async addAuditors(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await auditService.addAuditors(
        req.params.id as string,
        req.body,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async markLine(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await auditService.markLine(
        req.params.id as string,
        req.params.lineId as string,
        req.body,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async discrepancies(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await auditService.discrepancies(req.params.id as string));
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async close(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await auditService.close(req.params.id as string, req.user);
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },
};
