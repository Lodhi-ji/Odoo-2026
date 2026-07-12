import { Router } from "express";
import { stubHandler } from "../../shared/utils/stub.js";

export const allocationRouter = Router();

allocationRouter.get("/health", (_req, res) => {
  res.json({ module: "allocation", status: "skeleton" });
});

allocationRouter.get(
  "/",
  stubHandler("GET", "/api/allocations", {
    query: { active: "boolean?", overdue: "boolean?", userId: "string?" },
  }),
);

allocationRouter.post(
  "/",
  stubHandler("POST", "/api/allocations", {
    body: {
      assetId: "string",
      holderType: "EMPLOYEE|DEPARTMENT",
      userId: "string?",
      departmentId: "string?",
      expectedReturnDate: "ISO?",
    },
    errors: {
      409: {
        message: "Asset already allocated",
        currentHolder: "name",
        action: "transfer-request-available",
      },
    },
    rules: ["partial unique index is final guard", "use transaction"],
  }),
);

allocationRouter.post(
  "/:id/return",
  stubHandler("POST", "/api/allocations/:id/return", {
    body: { returnConditionNotes: "string?" },
    rules: ["asset → AVAILABLE"],
  }),
);

allocationRouter.post(
  "/transfers",
  stubHandler("POST", "/api/allocations/transfers", {
    body: { assetId: "string", toUserId: "string", reason: "string?" },
    status: "REQUESTED",
  }),
);

allocationRouter.get(
  "/transfers",
  stubHandler("GET", "/api/allocations/transfers", {
    query: { status: "REQUESTED|APPROVED|REJECTED|COMPLETED?" },
  }),
);

allocationRouter.post(
  "/transfers/:id/approve",
  stubHandler("POST", "/api/allocations/transfers/:id/approve", {
    auth: "ADMIN | ASSET_MANAGER | DEPARTMENT_HEAD (dept scope)",
    rules: ["close old allocation", "create new", "status COMPLETED", "transaction"],
  }),
);

allocationRouter.post(
  "/transfers/:id/reject",
  stubHandler("POST", "/api/allocations/transfers/:id/reject", {
    auth: "ADMIN | ASSET_MANAGER | DEPARTMENT_HEAD",
  }),
);

allocationRouter.post(
  "/cron/overdue",
  stubHandler("POST", "/api/allocations/cron/overdue", {
    headers: { "x-cron-secret": "CRON_SECRET" },
    rules: ["flag isOverdue", "emit notifications"],
  }),
);
