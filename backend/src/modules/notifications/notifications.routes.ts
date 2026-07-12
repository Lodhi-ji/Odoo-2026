import { Router } from "express";
import { notificationsController } from "./notifications.controller.js";

/** OWNER: Notifications + activity logs */
export const notificationsRouter = Router();

notificationsRouter.get("/health", (_req, res) => {
  res.json({ module: "notifications", status: "skeleton" });
});

notificationsRouter.get("/", notificationsController.list);
notificationsRouter.patch("/:id/read", notificationsController.markRead);
notificationsRouter.post("/read-all", notificationsController.markAllRead);
notificationsRouter.get("/activity", notificationsController.activity);
