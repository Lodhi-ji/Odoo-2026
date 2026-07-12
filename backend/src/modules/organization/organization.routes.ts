import { Router } from "express";
import { organizationController } from "./organization.controller.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";

export const organizationRouter = Router();

organizationRouter.get("/health", (_req, res) => {
  res.json({ module: "organization", status: "implemented" });
});

// Public list for signup dropdown (active departments only)
organizationRouter.get(
  "/departments/public",
  organizationController.listDepartmentsPublic,
);

// Departments — list open to authenticated staff (dropdowns); writes Admin-only
organizationRouter.get(
  "/departments",
  authMiddleware,
  organizationController.listDepartments,
);
organizationRouter.post(
  "/departments",
  authMiddleware,
  requireRole("ADMIN"),
  organizationController.createDepartment,
);
organizationRouter.patch(
  "/departments/:id",
  authMiddleware,
  requireRole("ADMIN"),
  organizationController.updateDepartment,
);

// Categories — list for Asset Manager asset forms; writes Admin-only
organizationRouter.get(
  "/categories",
  authMiddleware,
  organizationController.listCategories,
);
organizationRouter.post(
  "/categories",
  authMiddleware,
  requireRole("ADMIN"),
  organizationController.createCategory,
);
organizationRouter.patch(
  "/categories/:id",
  authMiddleware,
  requireRole("ADMIN"),
  organizationController.updateCategory,
);

// Employees directory — readable by managers for allocation pickers; writes Admin-only
organizationRouter.get(
  "/employees",
  authMiddleware,
  requireRole("ADMIN", "ASSET_MANAGER", "DEPARTMENT_HEAD"),
  organizationController.listEmployees,
);
organizationRouter.patch(
  "/employees/:id",
  authMiddleware,
  requireRole("ADMIN"),
  organizationController.updateEmployee,
);
