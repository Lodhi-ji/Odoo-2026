import { Router } from "express";
import { organizationController } from "./organization.controller.js";

/** OWNER: Org Setup — departments, categories, employee promote */
export const organizationRouter = Router();

organizationRouter.get("/health", (_req, res) => {
  res.json({ module: "organization", status: "skeleton" });
});

organizationRouter.get("/departments", organizationController.listDepartments);
organizationRouter.post("/departments", organizationController.createDepartment);
organizationRouter.patch("/departments/:id", organizationController.updateDepartment);

organizationRouter.get("/categories", organizationController.listCategories);
organizationRouter.post("/categories", organizationController.createCategory);
organizationRouter.patch("/categories/:id", organizationController.updateCategory);

organizationRouter.get("/employees", organizationController.listEmployees);
organizationRouter.patch("/employees/:id", organizationController.updateEmployee);
