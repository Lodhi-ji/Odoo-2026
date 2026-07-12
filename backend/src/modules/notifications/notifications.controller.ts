import type { Request, Response, NextFunction } from "express";
import { notificationsService } from "./notifications.service.js";
import { handleRouteError } from "../../shared/utils/http.js";
import { AppError } from "../../middleware/error.middleware.js";

export const notificationsController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const unreadOnly =
        req.query.unreadOnly === "true" || req.query.unreadOnly === "1";
      const rows = await notificationsService.list(req.user.id, unreadOnly);
      res.json(rows);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async markRead(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await notificationsService.markRead(
        req.params.id as string,
        req.user.id,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async markAllRead(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const result = await notificationsService.markAllRead(req.user.id);
      res.json(result);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async activity(req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await notificationsService.activity());
    } catch (err) {
      handleRouteError(err, next);
    }
  },
};
