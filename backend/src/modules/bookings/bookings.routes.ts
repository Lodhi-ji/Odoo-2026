import { Router } from "express";
import { stubHandler } from "../../shared/utils/stub.js";

export const bookingsRouter = Router();

bookingsRouter.get("/health", (_req, res) => {
  res.json({ module: "bookings", status: "skeleton" });
});

bookingsRouter.get(
  "/",
  stubHandler("GET", "/api/bookings", {
    query: { assetId: "string?", date: "YYYY-MM-DD?", userId: "string?" },
  }),
);

bookingsRouter.get(
  "/resources",
  stubHandler("GET", "/api/bookings/resources", {
    description: "List assets where isSharedBookable=true",
  }),
);

bookingsRouter.post(
  "/",
  stubHandler("POST", "/api/bookings", {
    body: { assetId: "string", startAt: "ISO", endAt: "ISO", notes: "string?" },
    errors: { 409: "overlap — include conflicting booking range" },
    rules: ["app pre-check + DB exclusion constraint", "adjacent OK"],
  }),
);

bookingsRouter.patch(
  "/:id/cancel",
  stubHandler("PATCH", "/api/bookings/:id/cancel"),
);

bookingsRouter.patch(
  "/:id/reschedule",
  stubHandler("PATCH", "/api/bookings/:id/reschedule", {
    body: { startAt: "ISO", endAt: "ISO" },
    errors: { 409: "overlap" },
  }),
);
