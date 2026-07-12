import type { NextFunction, Request, Response } from "express";
import { AppError } from "./error.middleware.js";
import type { Role } from "../config/constants.js";

export function requireRole(...allowed: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError(401, "Authentication required"));
    if (!allowed.includes(req.user.role)) {
      return next(new AppError(403, "You do not have permission for this action"));
    }
    next();
  };
}

/** Attach department scope for Department Head / Employee queries */
export function scopeToDepartment(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  if (!req.user) return next(new AppError(401, "Authentication required"));
  if (req.user.role === "ADMIN" || req.user.role === "ASSET_MANAGER") {
    return next();
  }
  // Handlers should filter by req.user.departmentId
  next();
}
