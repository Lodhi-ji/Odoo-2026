import type { Request, Response, NextFunction } from "express";
import { allocationService } from "./allocation.service.js";
import { handleRouteError } from "../../shared/utils/http.js";
import { AppError } from "../../middleware/error.middleware.js";
import { env } from "../../config/env.js";

export const allocationController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const rows = await allocationService.list(
        req.query as Record<string, unknown>,
        req.user,
      );
      res.json(rows);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async allocate(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await allocationService.allocate(req.body, req.user);
      res.status(201).json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async returnAllocation(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await allocationService.returnAllocation(
        req.params.id as string,
        req.body,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async createTransfer(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await allocationService.createTransfer(req.body, req.user);
      res.status(201).json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async listTransfers(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const rows = await allocationService.listTransfers(
        req.query as Record<string, unknown>,
        req.user,
      );
      res.json(rows);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async approveTransfer(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await allocationService.approveTransfer(
        req.params.id as string,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async rejectTransfer(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await allocationService.rejectTransfer(
        req.params.id as string,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async requestReturn(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await allocationService.requestReturn(
        req.params.id as string,
        req.body,
        req.user,
      );
      res.status(201).json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async listReturnRequests(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const rows = await allocationService.listReturnRequests(
        req.query as Record<string, unknown>,
        req.user,
      );
      res.json(rows);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async approveReturnRequest(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await allocationService.approveReturnRequest(
        req.params.id as string,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async rejectReturnRequest(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await allocationService.rejectReturnRequest(
        req.params.id as string,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async createAllocationRequest(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await allocationService.createAllocationRequest(
        req.body,
        req.user,
      );
      res.status(201).json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async listAllocationRequests(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const rows = await allocationService.listAllocationRequests(
        req.query as Record<string, unknown>,
        req.user,
      );
      res.json(rows);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async approveAllocationRequest(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await allocationService.approveAllocationRequest(
        req.params.id as string,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async rejectAllocationRequest(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await allocationService.rejectAllocationRequest(
        req.params.id as string,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async cronOverdue(req: Request, res: Response, next: NextFunction) {
    try {
      const secret = req.headers["x-cron-secret"];
      if (!env.cronSecret || secret !== env.cronSecret) {
        throw new AppError(401, "Invalid cron secret");
      }
      const result = await allocationService.flagOverdue();
      res.json(result);
    } catch (err) {
      handleRouteError(err, next);
    }
  },
};
