import { Router } from "express";
import { stubHandler } from "../../shared/utils/stub.js";

export const authRouter = Router();

authRouter.get("/health", (_req, res) => {
  res.json({ module: "auth", status: "skeleton" });
});

authRouter.post(
  "/signup",
  stubHandler("POST", "/api/auth/signup", {
    body: { name: "string", email: "string", password: "string" },
    rules: ["role ALWAYS EMPLOYEE", "Zod email + password min 8 + number"],
    response: { user: "User", token: "JWT optional after signup" },
  }),
);

authRouter.post(
  "/login",
  stubHandler("POST", "/api/auth/login", {
    body: { email: "string", password: "string" },
    response: {
      token: "JWT",
      user: { id: "", name: "", email: "", role: "", departmentId: null },
    },
  }),
);

authRouter.post(
  "/forgot-password",
  stubHandler("POST", "/api/auth/forgot-password", {
    body: { email: "string" },
    response: { message: "If email exists, reset sent" },
  }),
);

authRouter.get(
  "/me",
  stubHandler("GET", "/api/auth/me", {
    headers: { Authorization: "Bearer <token>" },
    response: { id: "", name: "", email: "", role: "", departmentId: null },
  }),
);
