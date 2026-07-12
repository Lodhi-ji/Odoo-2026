import { Router } from "express";
import { stubHandler } from "../../shared/utils/stub.js";

export const assetsRouter = Router();

assetsRouter.get("/health", (_req, res) => {
  res.json({ module: "assets", status: "skeleton" });
});

assetsRouter.get(
  "/",
  stubHandler("GET", "/api/assets", {
    query: {
      search: "string?",
      categoryId: "string?",
      status: "AssetStatus?",
      departmentId: "string?",
      location: "string?",
      page: "number?",
    },
  }),
);

assetsRouter.post(
  "/",
  stubHandler("POST", "/api/assets", {
    auth: "ADMIN | ASSET_MANAGER",
    body: {
      name: "string",
      categoryId: "string",
      serialNumber: "string?",
      location: "string?",
      acquisitionDate: "ISO?",
      acquisitionCost: "number?",
      condition: "NEW|GOOD|FAIR|POOR?",
      isSharedBookable: "boolean?",
      photoUrl: "string?",
      departmentId: "string?",
    },
    rules: ["auto assetTag AF-XXXX", "status AVAILABLE"],
  }),
);

assetsRouter.post(
  "/upload",
  stubHandler("POST", "/api/assets/upload", {
    auth: "ADMIN | ASSET_MANAGER",
    body: "multipart file",
    response: { url: "Cloudinary secure_url" },
  }),
);

assetsRouter.get(
  "/:id",
  stubHandler("GET", "/api/assets/:id", {
    response: {
      asset: "Asset",
      allocations: "Allocation[]",
      maintenance: "MaintenanceRequest[]",
    },
  }),
);

assetsRouter.patch(
  "/:id",
  stubHandler("PATCH", "/api/assets/:id", {
    auth: "ADMIN | ASSET_MANAGER",
    rules: ["do not free-edit status — domain actions only"],
  }),
);
