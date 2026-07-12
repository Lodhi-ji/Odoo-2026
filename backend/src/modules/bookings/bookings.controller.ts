import type { Request, Response, NextFunction } from "express";
import { bookingsService } from "./bookings.service.js";
import { handleRouteError } from "../../shared/utils/http.js";
import { AppError } from "../../middleware/error.middleware.js";

export const bookingsController = {
  async listResources(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await bookingsService.listResources(req.user));
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const rows = await bookingsService.list(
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
      const row = await bookingsService.create(req.body, req.user);
      res.status(201).json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async cancel(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await bookingsService.cancel(req.params.id as string, req.user);
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async reschedule(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await bookingsService.reschedule(
        req.params.id as string,
        req.body,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },
};
