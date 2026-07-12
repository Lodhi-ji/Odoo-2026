import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/db.js";
import { AppError } from "../../middleware/error.middleware.js";
import { writeActivityLog } from "../../shared/activity-log/index.js";
import { emitNotification } from "../../shared/notifications/index.js";
import type { AuthUser } from "../../middleware/auth.middleware.js";

const roleEnum = z.enum([
  "ADMIN",
  "ASSET_MANAGER",
  "DEPARTMENT_HEAD",
  "EMPLOYEE",
]);

export const createDepartmentSchema = z.object({
  name: z.string().min(1).max(120),
  parentId: z.string().optional().nullable(),
  headId: z.string().optional().nullable(),
});

export const updateDepartmentSchema = z
  .object({
    name: z.string().min(1).max(120).optional(),
    parentId: z.string().nullable().optional(),
    headId: z.string().nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: "No fields to update" });

export const createCategorySchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(1000).optional(),
  customFields: z.record(z.unknown()).optional(),
});

export const updateCategorySchema = z
  .object({
    name: z.string().min(1).max(120).optional(),
    description: z.string().max(1000).nullable().optional(),
    customFields: z.record(z.unknown()).nullable().optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: "No fields to update" });

export const updateEmployeeSchema = z
  .object({
    name: z.string().min(1).max(100).optional(),
    role: roleEnum.optional(),
    departmentId: z.string().nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: "No fields to update" });

async function assertNoParentCycle(departmentId: string, parentId: string | null) {
  if (!parentId) return;
  if (parentId === departmentId) {
    throw new AppError(400, "A department cannot be its own parent.");
  }

  let current: string | null = parentId;
  const seen = new Set<string>([departmentId]);
  while (current) {
    if (seen.has(current)) {
      throw new AppError(400, "Invalid parent: would create a cycle.");
    }
    seen.add(current);
    const row: { parentId: string | null } | null =
      await prisma.department.findUnique({
        where: { id: current },
        select: { parentId: true },
      });
    if (!row) throw new AppError(404, "Parent department not found.");
    current = row.parentId;
  }
}

const departmentInclude = {
  head: { select: { id: true, name: true, email: true, role: true } },
  parent: { select: { id: true, name: true } },
  _count: { select: { members: true, assets: true } },
} satisfies Prisma.DepartmentInclude;

export const organizationService = {
  // ── Departments ──────────────────────────────────────────────────────────

  async listDepartmentsPublic() {
    return prisma.department.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    });
  },

  async listDepartments() {
    return prisma.department.findMany({
      orderBy: { name: "asc" },
      include: departmentInclude,
    });
  },

  async createDepartment(body: unknown, actor: AuthUser) {
    const data = createDepartmentSchema.parse(body);

    if (data.parentId) {
      const parent = await prisma.department.findUnique({
        where: { id: data.parentId },
      });
      if (!parent) throw new AppError(404, "Parent department not found.");
    }

    if (data.headId) {
      const head = await prisma.user.findUnique({ where: { id: data.headId } });
      if (!head || !head.isActive) throw new AppError(404, "Head user not found.");
    }

    try {
      const dept = await prisma.department.create({
        data: {
          name: data.name,
          parentId: data.parentId ?? null,
          headId: data.headId ?? null,
        },
        include: departmentInclude,
      });

      // Keep role in sync when assigning a head
      if (data.headId) {
        await prisma.user.update({
          where: { id: data.headId },
          data: {
            role: "DEPARTMENT_HEAD",
            departmentId: dept.id,
          },
        });
      }

      await writeActivityLog({
        actorId: actor.id,
        action: "DEPARTMENT_CREATED",
        entityType: "Department",
        entityId: dept.id,
        after: { name: dept.name },
      });

      return dept;
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new AppError(409, "A department with that name already exists.");
      }
      throw err;
    }
  },

  async updateDepartment(id: string, body: unknown, actor: AuthUser) {
    const data = updateDepartmentSchema.parse(body);
    const existing = await prisma.department.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, "Department not found.");

    if (data.isActive === false) {
      const activeAllocations = await prisma.allocation.count({
        where: { departmentId: id, returnedAt: null },
      });
      if (activeAllocations > 0) {
        throw new AppError(
          409,
          "Cannot deactivate department with active asset allocations.",
          { activeAllocations },
        );
      }
    }

    if (data.parentId !== undefined) {
      await assertNoParentCycle(id, data.parentId);
      if (data.parentId) {
        const parent = await prisma.department.findUnique({
          where: { id: data.parentId },
        });
        if (!parent) throw new AppError(404, "Parent department not found.");
      }
    }

    if (data.headId) {
      const head = await prisma.user.findUnique({ where: { id: data.headId } });
      if (!head || !head.isActive) throw new AppError(404, "Head user not found.");
    }

    try {
      const dept = await prisma.$transaction(async (tx) => {
        const updated = await tx.department.update({
          where: { id },
          data: {
            name: data.name,
            parentId: data.parentId === undefined ? undefined : data.parentId,
            headId: data.headId === undefined ? undefined : data.headId,
            isActive: data.isActive,
          },
          include: departmentInclude,
        });

        if (data.headId) {
          await tx.user.update({
            where: { id: data.headId },
            data: {
              role: "DEPARTMENT_HEAD",
              departmentId: id,
            },
          });
        }

        return updated;
      });

      await writeActivityLog({
        actorId: actor.id,
        action: "DEPARTMENT_UPDATED",
        entityType: "Department",
        entityId: id,
        before: {
          name: existing.name,
          isActive: existing.isActive,
          headId: existing.headId,
        },
        after: {
          name: dept.name,
          isActive: dept.isActive,
          headId: dept.headId,
        },
      });

      return dept;
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new AppError(409, "A department with that name already exists.");
      }
      throw err;
    }
  },

  // ── Categories ───────────────────────────────────────────────────────────

  async listCategories() {
    return prisma.assetCategory.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { assets: true } } },
    });
  },

  async createCategory(body: unknown, actor: AuthUser) {
    const data = createCategorySchema.parse(body);
    try {
      const category = await prisma.assetCategory.create({
        data: {
          name: data.name,
          description: data.description,
          customFields: data.customFields
            ? (data.customFields as Prisma.InputJsonValue)
            : undefined,
        },
      });

      await writeActivityLog({
        actorId: actor.id,
        action: "CATEGORY_CREATED",
        entityType: "AssetCategory",
        entityId: category.id,
        after: { name: category.name },
      });

      return category;
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new AppError(409, "A category with that name already exists.");
      }
      throw err;
    }
  },

  async updateCategory(id: string, body: unknown, actor: AuthUser) {
    const data = updateCategorySchema.parse(body);
    const existing = await prisma.assetCategory.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, "Category not found.");

    try {
      const category = await prisma.assetCategory.update({
        where: { id },
        data: {
          name: data.name,
          description:
            data.description === undefined ? undefined : data.description,
          customFields:
            data.customFields === undefined
              ? undefined
              : data.customFields === null
                ? Prisma.JsonNull
                : (data.customFields as Prisma.InputJsonValue),
        },
      });

      await writeActivityLog({
        actorId: actor.id,
        action: "CATEGORY_UPDATED",
        entityType: "AssetCategory",
        entityId: id,
        before: { name: existing.name },
        after: { name: category.name },
      });

      return category;
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new AppError(409, "A category with that name already exists.");
      }
      throw err;
    }
  },

  // ── Employees / roles ────────────────────────────────────────────────────

  async listEmployees(query: Record<string, unknown>) {
    const where: Prisma.UserWhereInput = {};
    if (typeof query.role === "string") {
      where.role = query.role as Prisma.EnumUserRoleFilter["equals"];
    }
    if (typeof query.departmentId === "string") {
      where.departmentId = query.departmentId;
    }
    if (query.isActive === "true") where.isActive = true;
    if (query.isActive === "false") where.isActive = false;
    if (typeof query.search === "string" && query.search.trim()) {
      const q = query.search.trim();
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ];
    }

    return prisma.user.findMany({
      where,
      orderBy: [{ role: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        departmentId: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        department: { select: { id: true, name: true } },
      },
    });
  },

  async updateEmployee(id: string, body: unknown, actor: AuthUser) {
    const data = updateEmployeeSchema.parse(body);
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new AppError(404, "Employee not found.");

    // Prevent locking yourself out of the last admin account
    if (
      user.role === "ADMIN" &&
      ((data.role && data.role !== "ADMIN") || data.isActive === false)
    ) {
      const adminCount = await prisma.user.count({
        where: { role: "ADMIN", isActive: true },
      });
      if (adminCount <= 1) {
        throw new AppError(
          409,
          "Cannot demote or deactivate the last active admin.",
        );
      }
    }

    if (data.departmentId) {
      const dept = await prisma.department.findUnique({
        where: { id: data.departmentId },
      });
      if (!dept) throw new AppError(404, "Department not found.");
    }

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.user.update({
        where: { id },
        data: {
          name: data.name,
          role: data.role,
          departmentId:
            data.departmentId === undefined ? undefined : data.departmentId,
          isActive: data.isActive,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          departmentId: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          department: { select: { id: true, name: true } },
        },
      });

      // If promoted to department head and has a department, set as head
      if (data.role === "DEPARTMENT_HEAD" && row.departmentId) {
        await tx.department.update({
          where: { id: row.departmentId },
          data: { headId: row.id },
        });
      }

      // If demoted from head, clear headId on departments they headed
      if (user.role === "DEPARTMENT_HEAD" && data.role && data.role !== "DEPARTMENT_HEAD") {
        await tx.department.updateMany({
          where: { headId: id },
          data: { headId: null },
        });
      }

      return row;
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "EMPLOYEE_UPDATED",
      entityType: "User",
      entityId: id,
      before: {
        role: user.role,
        departmentId: user.departmentId,
        isActive: user.isActive,
      },
      after: {
        role: updated.role,
        departmentId: updated.departmentId,
        isActive: updated.isActive,
      },
    });

    if (data.role && data.role !== user.role) {
      void emitNotification({
        userId: id,
        type: "ROLE_CHANGED",
        title: "Your role was updated",
        message: `An admin set your role to ${data.role.replace(/_/g, " ")}.`,
        link: "/org",
      });
    }

    return updated;
  },
};
