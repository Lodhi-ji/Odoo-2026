import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../middleware/error.middleware.js";

const ni =
  (msg: string) => (_req: Request, _res: Response, next: NextFunction) =>
    next(new AppError(501, msg));

export const bookingsController = {
  list: ni("GET /bookings"),
  create: ni("POST /bookings — 409 on overlap; DB exclusion constraint"),
  cancel: ni("PATCH /bookings/:id/cancel"),
  reschedule: ni("PATCH /bookings/:id/reschedule"),
};
