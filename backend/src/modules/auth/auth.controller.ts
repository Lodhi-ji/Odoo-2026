import type { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service.js";
import { AppError } from "../../middleware/error.middleware.js";
import { ZodError } from "zod";

function zodNext(err: unknown, next: NextFunction) {
  if (err instanceof ZodError) {
    return next(
      new AppError(400, err.errors[0]?.message ?? "Validation error", err.errors),
    );
  }
  next(err);
}

export const authController = {
  async signup(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.signup(req.body);
      res.status(201).json(result);
    } catch (err) {
      zodNext(err, next);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);
      res.json(result);
    } catch (err) {
      zodNext(err, next);
    }
  },

  async verifyOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.verifyOtp(req.body);
      res.json(result);
    } catch (err) {
      zodNext(err, next);
    }
  },

  async resendOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.resendOtp(req.body);
      res.json(result);
    } catch (err) {
      zodNext(err, next);
    }
  },

  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.forgotPassword(req.body);
      res.json(result);
    } catch (err) {
      zodNext(err, next);
    }
  },

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.resetPassword(req.body);
      res.json(result);
    } catch (err) {
      zodNext(err, next);
    }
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
