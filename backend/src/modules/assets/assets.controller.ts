import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../middleware/error.middleware.js";

const ni =
  (msg: string) => (_req: Request, _res: Response, next: NextFunction) =>
    next(new AppError(501, msg));

export const assetsController = {
  list: ni("GET /assets"),
  create: ni("POST /assets — auto AF-XXXX tag, status AVAILABLE"),
  getById: ni("GET /assets/:id — include allocation + maintenance history"),
  update: ni("PATCH /assets/:id"),
  upload: ni("POST /assets/upload — Cloudinary"),
};
