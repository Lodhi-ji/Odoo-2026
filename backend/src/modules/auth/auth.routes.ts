import { Router } from "express";
import { authController } from "./auth.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";

export const authRouter = Router();

authRouter.get("/health", (_req, res) => {
  res.json({ module: "auth", status: "implemented" });
});

// POST /api/auth/signup
authRouter.post("/signup", authController.signup);

// POST /api/auth/login
authRouter.post("/login", authController.login);

// POST /api/auth/forgot-password  (stub — no email infra)
authRouter.post("/forgot-password", authController.forgotPassword);

// GET /api/auth/me  (requires valid JWT)
authRouter.get("/me", authMiddleware, authController.me);
