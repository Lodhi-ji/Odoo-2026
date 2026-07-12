import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../middleware/error.middleware.js";

const notImplemented =
  (msg: string) => (_req: Request, _res: Response, next: NextFunction) =>
    next(new AppError(501, msg));

export const organizationController = {
  listDepartments: notImplemented("GET /organization/departments"),
  createDepartment: notImplemented("POST /organization/departments"),
  updateDepartment: notImplemented("PATCH /organization/departments/:id"),
  listCategories: notImplemented("GET /organization/categories"),
  createCategory: notImplemented("POST /organization/categories"),
  updateCategory: notImplemented("PATCH /organization/categories/:id"),
  listEmployees: notImplemented("GET /organization/employees"),
  updateEmployee: notImplemented("PATCH /organization/employees/:id — promote role / assign dept"),
};
