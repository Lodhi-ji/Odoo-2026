import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/db.js";
import { AppError } from "../../middleware/error.middleware.js";
import { writeActivityLog } from "../../shared/activity-log/index.js";
import { emitNotification } from "../../shared/notifications/index.js";
import {
  nextState,
  maintenanceTransitions,
} from "../../shared/workflow/index.js";
import type { AuthUser } from "../../middleware/auth.middleware.js";

export const createMaintenanceSchema = z.object({
  assetId: z.string().min(1),
  description: z.string().min(1).max(4000),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  photoUrl: z.string().optional(),
});

export const assignSchema = z.object({
  technicianId: z.string().min(1),
});

export const maintenanceService = {
  async list(query: Record<string, unknown>, actor: AuthUser) {
    const where: Prisma.MaintenanceRequestWhereInput = {};
    if (typeof query.status === "string") {
      where.status = query.status as Prisma.EnumMaintenanceStatusFilter["equals"];
    }
    if (typeof query.assetId === "string") where.assetId = query.assetId;
    if (actor.role === "EMPLOYEE") {
      where.raisedById = actor.id;
    } else if (actor.role === "DEPARTMENT_HEAD" && actor.departmentId) {
      where.asset = { departmentId: actor.departmentId };
    }

    return prisma.maintenanceRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        asset: { select: { id: true, assetTag: true, name: true, status: true } },
        raisedBy: { select: { id: true, name: true, email: true } },
        technician: { select: { id: true, name: true } },
        approvedBy: { select: { id: true, name: true } },
      },
    });
  },

  async create(body: unknown, actor: AuthUser) {
    const data = createMaintenanceSchema.parse(body);
    const asset = await prisma.asset.findUnique({ where: { id: data.assetId } });
    if (!asset) throw new AppError(404, "Asset not found.");

    if (actor.role === "EMPLOYEE") {
      const held = await prisma.allocation.findFirst({
        where: {
          assetId: data.assetId,
          userId: actor.id,
          returnedAt: null,
        },
      });
      if (!held) {
        throw new AppError(
          403,
          "You can only raise maintenance for assets currently allocated to you.",
        );
      }
    }

    const request = await prisma.maintenanceRequest.create({
      data: {
        assetId: data.assetId,
        raisedById: actor.id,
        description: data.description,
        priority: data.priority,
        photoUrl: data.photoUrl,
        status: "PENDING",
      },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
        raisedBy: { select: { id: true, name: true } },
      },
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "MAINTENANCE_RAISED",
      entityType: "MaintenanceRequest",
      entityId: request.id,
    });

    const managers = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "ASSET_MANAGER"] }, isActive: true },
      select: { id: true },
    });
    for (const m of managers) {
      void emitNotification({
        userId: m.id,
        type: "MAINTENANCE_PENDING",
        title: "New maintenance request",
        message: `${request.asset.assetTag}: ${data.description.slice(0, 80)}`,
        link: `/maintenance`,
      });
    }

    return request;
  },

  async approve(id: string, actor: AuthUser) {
    const row = await prisma.maintenanceRequest.findUnique({
      where: { id },
      include: { asset: true },
    });
    if (!row) throw new AppError(404, "Maintenance request not found.");

    const status = nextState(maintenanceTransitions, row.status, "approve") as
      | "APPROVED";

    const updated = await prisma.$transaction(async (tx) => {
      const req = await tx.maintenanceRequest.update({
        where: { id },
        data: { status, approvedById: actor.id },
        include: {
          asset: { select: { id: true, assetTag: true, name: true } },
          raisedBy: { select: { id: true, name: true } },
        },
      });
      await tx.asset.update({
        where: { id: row.assetId },
        data: { status: "UNDER_MAINTENANCE" },
      });
      return req;
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "MAINTENANCE_APPROVED",
      entityType: "MaintenanceRequest",
      entityId: id,
    });

    await emitNotification({
      userId: row.raisedById,
      type: "MAINTENANCE_APPROVED",
      title: "Maintenance approved",
      message: `Request for ${updated.asset.assetTag} was approved.`,
      link: `/maintenance`,
    });

    return updated;
  },

  async reject(id: string, actor: AuthUser) {
    const row = await prisma.maintenanceRequest.findUnique({ where: { id } });
    if (!row) throw new AppError(404, "Maintenance request not found.");

    const status = nextState(maintenanceTransitions, row.status, "reject");

    const updated = await prisma.maintenanceRequest.update({
      where: { id },
      data: { status: status as "REJECTED", approvedById: actor.id },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
        raisedBy: { select: { id: true, name: true } },
      },
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "MAINTENANCE_REJECTED",
      entityType: "MaintenanceRequest",
      entityId: id,
    });

    await emitNotification({
      userId: row.raisedById,
      type: "MAINTENANCE_REJECTED",
      title: "Maintenance rejected",
      message: `Request for ${updated.asset.assetTag} was rejected.`,
      link: `/maintenance`,
    });

    return updated;
  },

  async assign(id: string, body: unknown, actor: AuthUser) {
    const data = assignSchema.parse(body);
    const row = await prisma.maintenanceRequest.findUnique({ where: { id } });
    if (!row) throw new AppError(404, "Maintenance request not found.");

    const tech = await prisma.user.findUnique({ where: { id: data.technicianId } });
    if (!tech || !tech.isActive) throw new AppError(404, "Technician not found.");

    const status = nextState(
      maintenanceTransitions,
      row.status,
      "assignTechnician",
    );

    const updated = await prisma.maintenanceRequest.update({
      where: { id },
      data: {
        status: status as "TECHNICIAN_ASSIGNED",
        technicianId: data.technicianId,
      },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
        technician: { select: { id: true, name: true, email: true } },
      },
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "MAINTENANCE_ASSIGNED",
      entityType: "MaintenanceRequest",
      entityId: id,
      after: { technicianId: data.technicianId },
    });

    await emitNotification({
      userId: data.technicianId,
      type: "MAINTENANCE_ASSIGNED",
      title: "Maintenance assigned",
      message: `You were assigned to ${updated.asset.assetTag}.`,
      link: `/maintenance`,
    });

    return updated;
  },

  async start(id: string, actor: AuthUser) {
    const row = await prisma.maintenanceRequest.findUnique({ where: { id } });
    if (!row) throw new AppError(404, "Maintenance request not found.");

    const status = nextState(maintenanceTransitions, row.status, "start");

    const updated = await prisma.maintenanceRequest.update({
      where: { id },
      data: { status: status as "IN_PROGRESS" },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
      },
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "MAINTENANCE_STARTED",
      entityType: "MaintenanceRequest",
      entityId: id,
    });

    return updated;
  },

  async resolve(id: string, actor: AuthUser) {
    const row = await prisma.maintenanceRequest.findUnique({ where: { id } });
    if (!row) throw new AppError(404, "Maintenance request not found.");
    if (row.status === "RESOLVED" || row.status === "REJECTED") {
      throw new AppError(400, `Request is already ${row.status}.`);
    }

    let status: "RESOLVED";
    try {
      status = nextState(maintenanceTransitions, row.status, "resolve") as "RESOLVED";
    } catch {
      throw new AppError(
        400,
        `Cannot mark maintenance done from status ${row.status}.`,
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const req = await tx.maintenanceRequest.update({
        where: { id },
        data: {
          status,
          resolvedAt: new Date(),
          approvedById: row.approvedById ?? actor.id,
        },
        include: {
          asset: { select: { id: true, assetTag: true, name: true } },
          raisedBy: { select: { id: true, name: true } },
        },
      });

      const activeAlloc = await tx.allocation.findFirst({
        where: { assetId: row.assetId, returnedAt: null },
      });

      await tx.asset.update({
        where: { id: row.assetId },
        data: { status: activeAlloc ? "ALLOCATED" : "AVAILABLE" },
      });

      return req;
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "MAINTENANCE_RESOLVED",
      entityType: "MaintenanceRequest",
      entityId: id,
    });

    await emitNotification({
      userId: row.raisedById,
      type: "MAINTENANCE_RESOLVED",
      title: "Maintenance completed",
      message: `${updated.asset.assetTag} — maintenance marked as done.`,
      link: `/assets/${updated.asset.id}`,
    });

    return updated;
  },
};
