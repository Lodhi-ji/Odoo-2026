import { Router } from "express";
import { allocationController } from "./allocation.controller.js";

/** OWNER: Allocation + Transfer + Return + Overdue */
export const allocationRouter = Router();

allocationRouter.get("/health", (_req, res) => {
  res.json({ module: "allocation", status: "skeleton" });
});

allocationRouter.get("/", allocationController.list);
allocationRouter.post("/", allocationController.allocate);
allocationRouter.post("/:id/return", allocationController.returnAsset);
allocationRouter.post("/transfers", allocationController.requestTransfer);
allocationRouter.post("/transfers/:id/approve", allocationController.approveTransfer);
allocationRouter.post("/transfers/:id/reject", allocationController.rejectTransfer);
allocationRouter.post("/cron/overdue", allocationController.markOverdue);
