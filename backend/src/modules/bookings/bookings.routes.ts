import { Router } from "express";
import { bookingsController } from "./bookings.controller.js";

/** OWNER: Resource booking + overlap */
export const bookingsRouter = Router();

bookingsRouter.get("/health", (_req, res) => {
  res.json({ module: "bookings", status: "skeleton" });
});

bookingsRouter.get("/", bookingsController.list);
bookingsRouter.post("/", bookingsController.create);
bookingsRouter.patch("/:id/cancel", bookingsController.cancel);
bookingsRouter.patch("/:id/reschedule", bookingsController.reschedule);
