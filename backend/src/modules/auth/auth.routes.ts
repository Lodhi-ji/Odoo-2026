import { Router } from "express";
import { authController } from "./auth.controller.js";

/**
 * OWNER: Team member — Auth module
 * TODO: signup (always EMPLOYEE), login (JWT), forgot-password
 */
export const authRouter = Router();

authRouter.get("/health", (_req, res) => {
  res.json({ module: "auth", status: "skeleton" });
});

authRouter.post("/signup", authController.signup);
authRouter.post("/login", authController.login);
authRouter.post("/forgot-password", authController.forgotPassword);
authRouter.get("/me", authController.me);
