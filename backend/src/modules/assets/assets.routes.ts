import { Router } from "express";
import { assetsController, uploadMiddleware } from "./assets.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";

export const assetsRouter = Router();

assetsRouter.get("/health", (_req, res) => {
  res.json({ module: "assets", status: "implemented" });
});

assetsRouter.get("/", authMiddleware, assetsController.list);

assetsRouter.post(
  "/",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  assetsController.create,
);

assetsRouter.post(
  "/upload",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  uploadMiddleware,
  assetsController.upload,
);

assetsRouter.get("/:id", authMiddleware, assetsController.getById);

assetsRouter.patch(
  "/:id",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER"),
  assetsController.update,
);
