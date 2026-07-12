import { Router } from "express";
import { stubHandler } from "../../shared/utils/stub.js";

export const auditRouter = Router();

auditRouter.get("/health", (_req, res) => {
  res.json({ module: "audit", status: "skeleton" });
});

auditRouter.get("/", stubHandler("GET", "/api/audits"));

auditRouter.post(
  "/",
  stubHandler("POST", "/api/audits", {
    auth: "ADMIN | ASSET_MANAGER",
    body: {
      title: "string",
      departmentId: "string?",
      location: "string?",
      startDate: "ISO",
      endDate: "ISO",
    },
  }),
);

auditRouter.get(
  "/:id",
  stubHandler("GET", "/api/audits/:id", {
    response: { cycle: "AuditCycle", auditors: [], lines: [] },
  }),
);

auditRouter.post(
  "/:id/auditors",
  stubHandler("POST", "/api/audits/:id/auditors", {
    body: { userIds: "string[]" },
  }),
);

auditRouter.patch(
  "/:id/lines/:lineId",
  stubHandler("PATCH", "/api/audits/:id/lines/:lineId", {
    body: { result: "VERIFIED|MISSING|DAMAGED", notes: "string?" },
  }),
);

auditRouter.get(
  "/:id/discrepancies",
  stubHandler("GET", "/api/audits/:id/discrepancies", {
    rules: ["derived query — not a writable table"],
  }),
);

auditRouter.post(
  "/:id/close",
  stubHandler("POST", "/api/audits/:id/close", {
    auth: "ADMIN | ASSET_MANAGER",
    rules: [
      "all lines must have result else 422",
      "MISSING → asset LOST",
      "DAMAGED → asset UNDER_MAINTENANCE",
      "lock cycle",
    ],
  }),
);
