import type { Request, Response, NextFunction } from "express";
import { assetsService } from "./assets.service.js";
import { handleRouteError } from "../../shared/utils/http.js";
import { AppError } from "../../middleware/error.middleware.js";
import { env } from "../../config/env.js";
import { v2 as cloudinary } from "cloudinary";
import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const uploadMiddleware = upload.single("file");

if (env.cloudinary.cloudName) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

export const assetsController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await assetsService.list(
        req.query as Record<string, unknown>,
        req.user,
      );
      res.json(result);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const asset = await assetsService.create(req.body, req.user.id);
      res.status(201).json(asset);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await assetsService.getById(
        req.params.id as string,
        req.user,
      );
      res.json(result);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const asset = await assetsService.update(
        req.params.id as string,
        req.body,
        req.user.id,
      );
      res.json(asset);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async upload(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) throw new AppError(400, "file is required");
      if (!env.cloudinary.cloudName || !env.cloudinary.apiKey) {
        throw new AppError(
          503,
          "Cloudinary is not configured. Pass photoUrl on asset create instead.",
        );
      }

      const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "assetflow" },
          (error, uploaded) => {
            if (error || !uploaded) reject(error ?? new Error("Upload failed"));
            else resolve(uploaded as { secure_url: string });
          },
        );
        stream.end(req.file!.buffer);
      });

      res.json({ url: result.secure_url });
    } catch (err) {
      handleRouteError(err, next);
    }
  },
};
