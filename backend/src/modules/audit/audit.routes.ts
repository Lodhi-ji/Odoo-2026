import { Router } from "express";
import { auditController } from "./audit.controller.js";

/** OWNER: Audit cycles */
export const auditRouter = Router();

auditRouter.get("/health", (_req, res) => {
  res.json({ module: "audit", status: "skeleton" });
});

auditRouter.get("/", auditController.list);
auditRouter.post("/", auditController.create);
auditRouter.post("/:id/auditors", auditController.assignAuditors);
auditRouter.patch("/:id/lines/:lineId", auditController.markLine);
auditRouter.get("/:id/discrepancies", auditController.discrepancies);
auditRouter.post("/:id/close", auditController.close);
