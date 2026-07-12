import { Router } from "express";
import { bookingsController } from "./bookings.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";

export const bookingsRouter = Router();

bookingsRouter.get("/health", (_req, res) => {
  res.json({ module: "bookings", status: "implemented" });
});

bookingsRouter.get(
  "/resources",
  authMiddleware,
  bookingsController.listResources,
);

bookingsRouter.get("/", authMiddleware, bookingsController.list);

bookingsRouter.post("/", authMiddleware, bookingsController.create);

bookingsRouter.patch(
  "/:id/cancel",
  authMiddleware,
  bookingsController.cancel,
);

bookingsRouter.patch(
  "/:id/reschedule",
  authMiddleware,
  bookingsController.reschedule,
);
