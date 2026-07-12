import { Router } from "express";
import { allocationController } from "./allocation.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";

export const allocationRouter = Router();

allocationRouter.get("/health", (_req, res) => {
  res.json({ module: "allocation", status: "implemented" });
});

allocationRouter.get("/", authMiddleware, allocationController.list);

allocationRouter.post(
  "/",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  allocationController.allocate,
);

// Static paths before /:id
allocationRouter.post(
  "/transfers",
  authMiddleware,
  allocationController.createTransfer,
);

allocationRouter.get(
  "/transfers",
  authMiddleware,
  allocationController.listTransfers,
);

allocationRouter.post(
  "/transfers/:id/approve",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"),
  allocationController.approveTransfer,
);

allocationRouter.post(
  "/transfers/:id/reject",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"),
  allocationController.rejectTransfer,
);

allocationRouter.get(
  "/return-requests",
  authMiddleware,
  allocationController.listReturnRequests,
);

allocationRouter.post(
  "/return-requests/:id/approve",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  allocationController.approveReturnRequest,
);

allocationRouter.post(
  "/return-requests/:id/reject",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  allocationController.rejectReturnRequest,
);

allocationRouter.get(
  "/asset-requests",
  authMiddleware,
  allocationController.listAllocationRequests,
);

allocationRouter.post(
  "/asset-requests",
  authMiddleware,
  allocationController.createAllocationRequest,
);

allocationRouter.post(
  "/asset-requests/:id/approve",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  allocationController.approveAllocationRequest,
);

allocationRouter.post(
  "/asset-requests/:id/reject",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  allocationController.rejectAllocationRequest,
);

allocationRouter.post("/cron/overdue", allocationController.cronOverdue);

allocationRouter.post(
  "/:id/return-request",
  authMiddleware,
  allocationController.requestReturn,
);

allocationRouter.post(
  "/:id/return",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  allocationController.returnAllocation,
);
