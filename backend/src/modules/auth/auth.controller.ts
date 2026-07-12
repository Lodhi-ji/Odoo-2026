import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../middleware/error.middleware.js";

/** Skeleton — implement with Zod + bcrypt + JWT */
export const authController = {
  async signup(_req: Request, _res: Response, next: NextFunction) {
    next(new AppError(501, "POST /auth/signup — not implemented yet"));
  },
  async login(_req: Request, _res: Response, next: NextFunction) {
    next(new AppError(501, "POST /auth/login — not implemented yet"));
  },
  async forgotPassword(_req: Request, _res: Response, next: NextFunction) {
    next(new AppError(501, "POST /auth/forgot-password — not implemented yet"));
  },
  async me(_req: Request, _res: Response, next: NextFunction) {
    next(new AppError(501, "GET /auth/me — not implemented yet (requires auth)"));
  },
};
