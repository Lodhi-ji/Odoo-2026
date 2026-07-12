import { z } from "zod";
import { prisma } from "../../config/db.js";
import { AppError } from "../../middleware/error.middleware.js";
import { writeActivityLog } from "../../shared/activity-log/index.js";
import { emitNotification } from "../../shared/notifications/index.js";
import type { AuthUser } from "../../middleware/auth.middleware.js";

export const createAuditSchema = z.object({
  title: z.string().min(1).max(200),
  departmentId: z.string().optional(),
  location: z.string().max(200).optional(),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
});

export const auditorsSchema = z.object({
  userIds: z.array(z.string().min(1)).min(1),
});

export const lineSchema = z.object({
  result: z.enum(["VERIFIED", "MISSING", "DAMAGED"]),
  notes: z.string().max(2000).optional(),
});

export const auditService = {
  async list() {
    return prisma.auditCycle.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        department: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
        _count: { select: { lines: true, auditors: true } },
      },
    });
  },

  async create(body: unknown, actor: AuthUser) {
    const data = createAuditSchema.parse(body);
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      throw new AppError(400, "Invalid startDate or endDate.");
    }
    if (endDate < startDate) {
      throw new AppError(400, "endDate must be on or after startDate.");
    }

    const cycle = await prisma.$transaction(async (tx) => {
      const created = await tx.auditCycle.create({
        data: {
          title: data.title,
          departmentId: data.departmentId,
          location: data.location,
          startDate,
          endDate,
          createdById: actor.id,
          status: "OPEN",
        },
      });

      const assets = await tx.asset.findMany({
        where: {
          ...(data.departmentId ? { departmentId: data.departmentId } : {}),
          ...(data.location
            ? { location: { contains: data.location, mode: "insensitive" } }
            : {}),
          status: { notIn: ["DISPOSED", "RETIRED"] },
        },
        select: { id: true },
      });

      if (assets.length > 0) {
        await tx.auditLine.createMany({
          data: assets.map((a) => ({
            cycleId: created.id,
            assetId: a.id,
          })),
        });
      }

      return created;
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "AUDIT_CREATED",
      entityType: "AuditCycle",
      entityId: cycle.id,
      after: { title: cycle.title },
    });

    return this.getById(cycle.id);
  },

  async getById(id: string) {
    const cycle = await prisma.auditCycle.findUnique({
      where: { id },
      include: {
        department: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
        auditors: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        lines: {
          include: {
            asset: {
              select: {
                id: true,
                assetTag: true,
                name: true,
                location: true,
                status: true,
              },
            },
            markedBy: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });
    if (!cycle) throw new AppError(404, "Audit cycle not found.");
    return {
      cycle,
      auditors: cycle.auditors,
      lines: cycle.lines,
    };
  },

  async addAuditors(id: string, body: unknown, actor: AuthUser) {
    const data = auditorsSchema.parse(body);
    const cycle = await prisma.auditCycle.findUnique({ where: { id } });
    if (!cycle) throw new AppError(404, "Audit cycle not found.");
    if (cycle.status === "CLOSED") {
      throw new AppError(400, "Cannot modify a closed audit cycle.");
    }

    const users = await prisma.user.findMany({
      where: { id: { in: data.userIds }, isActive: true },
      select: { id: true },
    });
    if (users.length === 0) throw new AppError(400, "No valid users to assign.");

    await prisma.auditAuditor.createMany({
      data: users.map((u) => ({ cycleId: id, userId: u.id })),
      skipDuplicates: true,
    });

    for (const u of users) {
      void emitNotification({
        userId: u.id,
        type: "AUDIT_ASSIGNED",
        title: "Audit assignment",
        message: `You were assigned to audit: ${cycle.title}`,
        link: `/audits`,
      });
    }

    await writeActivityLog({
      actorId: actor.id,
      action: "AUDIT_AUDITORS_ADDED",
      entityType: "AuditCycle",
      entityId: id,
      after: { userIds: users.map((u) => u.id) },
    });

    return this.getById(id);
  },

  async markLine(cycleId: string, lineId: string, body: unknown, actor: AuthUser) {
    const data = lineSchema.parse(body);
    const cycle = await prisma.auditCycle.findUnique({ where: { id: cycleId } });
    if (!cycle) throw new AppError(404, "Audit cycle not found.");
    if (cycle.status === "CLOSED") {
      throw new AppError(400, "Audit cycle is closed.");
    }

    const line = await prisma.auditLine.findFirst({
      where: { id: lineId, cycleId },
    });
    if (!line) throw new AppError(404, "Audit line not found.");

    const updated = await prisma.auditLine.update({
      where: { id: lineId },
      data: {
        result: data.result,
        notes: data.notes,
        markedById: actor.id,
        markedAt: new Date(),
      },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
      },
    });

    return updated;
  },

  async discrepancies(id: string) {
    await this.getById(id);
    return prisma.auditLine.findMany({
      where: {
        cycleId: id,
        result: { in: ["MISSING", "DAMAGED"] },
      },
      include: {
        asset: {
          select: {
            id: true,
            assetTag: true,
            name: true,
            status: true,
            location: true,
          },
        },
        markedBy: { select: { id: true, name: true } },
      },
    });
  },

  async close(id: string, actor: AuthUser) {
    const detail = await this.getById(id);
    if (detail.cycle.status === "CLOSED") {
      throw new AppError(400, "Audit cycle already closed.");
    }

    const unmarked = detail.lines.filter((l) => !l.result);
    if (unmarked.length > 0) {
      throw new AppError(
        422,
        `Cannot close: ${unmarked.length} asset(s) still unmarked.`,
        { unmarkedCount: unmarked.length },
      );
    }

    await prisma.$transaction(async (tx) => {
      for (const line of detail.lines) {
        if (line.result === "MISSING") {
          await tx.asset.update({
            where: { id: line.assetId },
            data: { status: "LOST" },
          });
        } else if (line.result === "DAMAGED") {
          await tx.asset.update({
            where: { id: line.assetId },
            data: { status: "UNDER_MAINTENANCE" },
          });
        }
      }

      await tx.auditCycle.update({
        where: { id },
        data: { status: "CLOSED", closedAt: new Date() },
      });
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "AUDIT_CLOSED",
      entityType: "AuditCycle",
      entityId: id,
    });

    const flags = detail.lines.filter(
      (l) => l.result === "MISSING" || l.result === "DAMAGED",
    );
    const managers = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "ASSET_MANAGER"] }, isActive: true },
      select: { id: true },
    });
    for (const m of managers) {
      void emitNotification({
        userId: m.id,
        type: "AUDIT_DISCREPANCY",
        title: "Audit closed",
        message: `${detail.cycle.title} closed with ${flags.length} discrepancy(ies).`,
        link: `/audits`,
      });
    }

    return this.getById(id);
  },
};
