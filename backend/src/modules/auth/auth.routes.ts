import { Router } from "express";
import { authController } from "./auth.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";

export const authRouter = Router();

authRouter.get("/health", (_req, res) => {
  res.json({ module: "auth", status: "implemented" });
});

// POST /api/auth/signup
authRouter.post("/signup", authController.signup);

// POST /api/auth/login  → email + password → JWT
authRouter.post("/login", authController.login);

// OTP endpoints kept for signup email verification (not used on login)
authRouter.post("/verify-otp", authController.verifyOtp);
authRouter.post("/resend-otp", authController.resendOtp);

// POST /api/auth/forgot-password
authRouter.post("/forgot-password", authController.forgotPassword);

// POST /api/auth/reset-password
authRouter.post("/reset-password", authController.resetPassword);

// GET /api/auth/me  (requires valid JWT)
authRouter.get("/me", authMiddleware, authController.me);
