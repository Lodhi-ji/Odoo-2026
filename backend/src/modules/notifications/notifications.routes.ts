import { Router } from "express";
import { notificationsController } from "./notifications.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";

export const notificationsRouter = Router();

notificationsRouter.get("/health", (_req, res) => {
  res.json({ module: "notifications", status: "implemented" });
});

notificationsRouter.get("/", authMiddleware, notificationsController.list);

notificationsRouter.post(
  "/read-all",
  authMiddleware,
  notificationsController.markAllRead,
);

notificationsRouter.get(
  "/activity",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  notificationsController.activity,
);

notificationsRouter.patch(
  "/:id/read",
  authMiddleware,
  notificationsController.markRead,
);
