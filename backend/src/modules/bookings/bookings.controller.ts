import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../middleware/error.middleware.js";
import { bookingsService } from "./bookings.service.js";

const ni =
  (msg: string) => (_req: Request, _res: Response, next: NextFunction) =>
    next(new AppError(501, msg));

export const bookingsController = {
  availability: (req: Request, res: Response) => {
    const { resourceId, from, to } = req.query as { resourceId: string, from: string, to: string };
    if (!resourceId || !from || !to) {
      throw new AppError(400, "Missing resourceId, from, or to query parameters");
    }
    const overlap = bookingsService.getAvailability(resourceId, from, to);
    res.json(overlap);
  },
  
  create: (req: Request, res: Response) => {
    const { resourceId, startAt, endAt } = req.body;
    if (!resourceId || !startAt || !endAt) {
      throw new AppError(400, "Missing resourceId, startAt, or endAt body fields");
    }
    try {
      // Hardcode user for mock purposes, in real app comes from auth token
      const result = bookingsService.createBooking(resourceId, startAt, endAt, "Priya Shah");
      
      if (!result.success) {
        res.status(409).json({ message: "Overlap detected", conflict: result.conflict });
        return;
      }
      
      res.status(201).json(result.booking);
    } catch (err: any) {
      throw new AppError(400, err.message || "Failed to create booking");
    }
  },

  list: ni("GET /bookings"),
  cancel: ni("PATCH /bookings/:id/cancel"),
  reschedule: ni("PATCH /bookings/:id/reschedule"),
};
