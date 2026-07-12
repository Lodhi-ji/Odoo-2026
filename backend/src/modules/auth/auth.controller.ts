import type { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service.js";
import { AppError } from "../../middleware/error.middleware.js";
import { ZodError } from "zod";

export const authController = {
  async signup(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.signup(req.body);
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof ZodError) {
        return next(
          new AppError(400, err.errors[0]?.message ?? "Validation error", err.errors)
        );
      }
      next(err);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);
      res.json(result);
    } catch (err) {
      if (err instanceof ZodError) {
        return next(
          new AppError(400, err.errors[0]?.message ?? "Validation error", err.errors)
        );
      }
      next(err);
    }
  },

  async forgotPassword(_req: Request, res: Response) {
    // Stub — always returns success to avoid email enumeration
    res.json({ message: "If that email exists, a reset link has been sent." });
  },

  async me(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) return next(new AppError(401, "Authentication required"));
      const user = await authService.me(req.user.id);
      res.json(user);
    } catch (err) {
      next(err);
    }
  },
};
