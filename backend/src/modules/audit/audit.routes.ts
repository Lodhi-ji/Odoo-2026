import { Router } from "express";
import { auditController } from "./audit.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";

export const auditRouter = Router();

auditRouter.get("/health", (_req, res) => {
  res.json({ module: "audit", status: "implemented" });
});

auditRouter.get("/", authMiddleware, auditController.list);

auditRouter.post(
  "/",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  auditController.create,
);

auditRouter.get("/:id", authMiddleware, auditController.getById);

auditRouter.post(
  "/:id/auditors",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  auditController.addAuditors,
);

auditRouter.patch(
  "/:id/lines/:lineId",
  authMiddleware,
  auditController.markLine,
);

auditRouter.get(
  "/:id/discrepancies",
  authMiddleware,
  auditController.discrepancies,
);

auditRouter.post(
  "/:id/close",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  auditController.close,
);
