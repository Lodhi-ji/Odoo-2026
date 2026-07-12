import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../middleware/error.middleware.js";

const ni =
  (msg: string) => (_req: Request, _res: Response, next: NextFunction) =>
    next(new AppError(501, msg));

export const maintenanceController = {
  list: ni("GET /maintenance"),
  raise: ni("POST /maintenance"),
  approve: ni("POST /maintenance/:id/approve → asset UNDER_MAINTENANCE"),
  reject: ni("POST /maintenance/:id/reject"),
  assign: ni("POST /maintenance/:id/assign"),
  start: ni("POST /maintenance/:id/start"),
  resolve: ni("POST /maintenance/:id/resolve → asset AVAILABLE"),
};
