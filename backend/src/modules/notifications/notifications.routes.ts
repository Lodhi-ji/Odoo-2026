import { Router } from "express";
import { stubHandler } from "../../shared/utils/stub.js";

export const notificationsRouter = Router();

notificationsRouter.get("/health", (_req, res) => {
  res.json({ module: "notifications", status: "skeleton" });
});

notificationsRouter.get(
  "/",
  stubHandler("GET", "/api/notifications", {
    rules: ["own user only"],
    query: { unreadOnly: "boolean?" },
  }),
);

notificationsRouter.patch(
  "/:id/read",
  stubHandler("PATCH", "/api/notifications/:id/read"),
);

notificationsRouter.post(
  "/read-all",
  stubHandler("POST", "/api/notifications/read-all"),
);

notificationsRouter.get(
  "/activity",
  stubHandler("GET", "/api/notifications/activity", {
    auth: "ADMIN | ASSET_MANAGER",
  }),
);
