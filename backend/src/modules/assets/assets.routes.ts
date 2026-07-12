import { Router } from "express";
import { assetsController } from "./assets.controller.js";

/** OWNER: Assets — register, search, detail, Cloudinary photo */
export const assetsRouter = Router();

assetsRouter.get("/health", (_req, res) => {
  res.json({ module: "assets", status: "skeleton" });
});

assetsRouter.get("/", assetsController.list);
assetsRouter.post("/", assetsController.create);
assetsRouter.get("/:id", assetsController.getById);
assetsRouter.patch("/:id", assetsController.update);
assetsRouter.post("/upload", assetsController.upload);
