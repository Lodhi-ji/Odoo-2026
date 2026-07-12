import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../middleware/error.middleware.js";

const ni =
  (msg: string) => (_req: Request, _res: Response, next: NextFunction) =>
    next(new AppError(501, msg));

export const auditController = {
  list: ni("GET /audits"),
  create: ni("POST /audits"),
  assignAuditors: ni("POST /audits/:id/auditors"),
  markLine: ni("PATCH /audits/:id/lines/:lineId"),
  discrepancies: ni("GET /audits/:id/discrepancies — derived query"),
  close: ni("POST /audits/:id/close — Missing→LOST, Damaged→UNDER_MAINTENANCE"),
};
