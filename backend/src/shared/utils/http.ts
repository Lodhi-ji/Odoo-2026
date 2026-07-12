import type { NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../../middleware/error.middleware.js";

export function handleRouteError(err: unknown, next: NextFunction) {
  if (err instanceof ZodError) {
    return next(
      new AppError(400, err.errors[0]?.message ?? "Validation error", err.errors),
    );
  }
  if (err instanceof Error && err.message.startsWith("Invalid transition:")) {
    return next(new AppError(400, err.message));
  }
  return next(err);
}
