import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../middleware/error.middleware.js";

const ni =
  (msg: string) => (_req: Request, _res: Response, next: NextFunction) =>
    next(new AppError(501, msg));

export const notificationsController = {
  list: ni("GET /notifications — own user only"),
  markRead: ni("PATCH /notifications/:id/read"),
  markAllRead: ni("POST /notifications/read-all"),
  activity: ni("GET /notifications/activity — Admin/Manager"),
};
