import { Router } from "express";
import { stubHandler } from "../../shared/utils/stub.js";

export const organizationRouter = Router();

organizationRouter.get("/health", (_req, res) => {
  res.json({ module: "organization", status: "skeleton" });
});

organizationRouter.get(
  "/departments",
  stubHandler("GET", "/api/organization/departments", {
    auth: "ADMIN preferred; list for dropdowns may be broader",
  }),
);
organizationRouter.post(
  "/departments",
  stubHandler("POST", "/api/organization/departments", {
    auth: "ADMIN",
    body: { name: "string", parentId: "string?", headId: "string?" },
    rules: ["no parent cycle"],
  }),
);
organizationRouter.patch(
  "/departments/:id",
  stubHandler("PATCH", "/api/organization/departments/:id", {
    auth: "ADMIN",
    body: { name: "string?", parentId: "string?", headId: "string?", isActive: "boolean?" },
    rules: ["deactivate with active allocations → 409"],
  }),
);

organizationRouter.get(
  "/categories",
  stubHandler("GET", "/api/organization/categories"),
);
organizationRouter.post(
  "/categories",
  stubHandler("POST", "/api/organization/categories", {
    auth: "ADMIN",
    body: { name: "string", description: "string?", customFields: "object?" },
  }),
);
organizationRouter.patch(
  "/categories/:id",
  stubHandler("PATCH", "/api/organization/categories/:id", { auth: "ADMIN" }),
);

organizationRouter.get(
  "/employees",
  stubHandler("GET", "/api/organization/employees", { auth: "ADMIN" }),
);
organizationRouter.patch(
  "/employees/:id",
  stubHandler("PATCH", "/api/organization/employees/:id", {
    auth: "ADMIN",
    body: {
      role: "EMPLOYEE|DEPARTMENT_HEAD|ASSET_MANAGER?",
      departmentId: "string?",
      isActive: "boolean?",
    },
    rules: ["only place to promote roles"],
  }),
);
