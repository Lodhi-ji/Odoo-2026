import type { Request, Response, NextFunction } from "express";
import { organizationService } from "./organization.service.js";
import { handleRouteError } from "../../shared/utils/http.js";
import { AppError } from "../../middleware/error.middleware.js";

export const organizationController = {
  async listDepartmentsPublic(_req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await organizationService.listDepartmentsPublic());
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async listDepartments(_req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await organizationService.listDepartments());
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async createDepartment(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await organizationService.createDepartment(req.body, req.user);
      res.status(201).json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async updateDepartment(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await organizationService.updateDepartment(
        req.params.id as string,
        req.body,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async listCategories(_req: Request, res: Response, next: NextFunction) {
    try {
      res.json(await organizationService.listCategories());
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async createCategory(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await organizationService.createCategory(req.body, req.user);
      res.status(201).json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async updateCategory(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await organizationService.updateCategory(
        req.params.id as string,
        req.body,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async listEmployees(req: Request, res: Response, next: NextFunction) {
    try {
      const rows = await organizationService.listEmployees(
        req.query as Record<string, unknown>,
      );
      res.json(rows);
    } catch (err) {
      handleRouteError(err, next);
    }
  },

  async updateEmployee(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError(401, "Authentication required");
      const row = await organizationService.updateEmployee(
        req.params.id as string,
        req.body,
        req.user,
      );
      res.json(row);
    } catch (err) {
      handleRouteError(err, next);
    }
  },
};
