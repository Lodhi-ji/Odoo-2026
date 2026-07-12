import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../middleware/error.middleware.js";

const ni =
  (msg: string) => (_req: Request, _res: Response, next: NextFunction) =>
    next(new AppError(501, msg));

export const allocationController = {
  list: ni("GET /allocations"),
  allocate: ni("POST /allocations — 409 if already held + holder info"),
  returnAsset: ni("POST /allocations/:id/return"),
  requestTransfer: ni("POST /allocations/transfers"),
  approveTransfer: ni("POST /allocations/transfers/:id/approve"),
  rejectTransfer: ni("POST /allocations/transfers/:id/reject"),
  markOverdue: ni("POST /allocations/cron/overdue"),
};
