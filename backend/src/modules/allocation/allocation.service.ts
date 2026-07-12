import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/db.js";
import { AppError } from "../../middleware/error.middleware.js";
import { writeActivityLog } from "../../shared/activity-log/index.js";
import { emitNotification } from "../../shared/notifications/index.js";
import { nextState, transferTransitions } from "../../shared/workflow/index.js";
import type { AuthUser } from "../../middleware/auth.middleware.js";

export const allocateSchema = z
  .object({
    assetId: z.string().min(1),
    holderType: z.enum(["EMPLOYEE", "DEPARTMENT"]),
    userId: z.string().optional(),
    departmentId: z.string().optional(),
    expectedReturnDate: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.holderType === "EMPLOYEE" && !data.userId) {
      ctx.addIssue({ code: "custom", message: "userId is required for EMPLOYEE holder" });
    }
    if (data.holderType === "DEPARTMENT" && !data.departmentId) {
      ctx.addIssue({
        code: "custom",
        message: "departmentId is required for DEPARTMENT holder",
      });
    }
  });

export const returnSchema = z.object({
  returnConditionNotes: z.string().max(2000).optional(),
});

export const transferSchema = z.object({
  assetId: z.string().min(1),
  toUserId: z.string().min(1),
  reason: z.string().max(1000).optional(),
});

export const returnRequestSchema = z.object({
  reason: z.string().max(500).optional(),
  conditionNotes: z.string().max(2000).optional(),
});

async function getActiveAllocation(assetId: string) {
  return prisma.allocation.findFirst({
    where: { assetId, returnedAt: null },
    include: {
      user: { select: { id: true, name: true, email: true } },
      department: { select: { id: true, name: true } },
      asset: { select: { id: true, assetTag: true, name: true, status: true } },
    },
  });
}

function holderLabel(allocation: {
  holderType: string;
  user?: { name: string; email: string } | null;
  department?: { name: string } | null;
}) {
  if (allocation.holderType === "EMPLOYEE" && allocation.user) {
    return {
      type: "EMPLOYEE" as const,
      name: allocation.user.name,
      email: allocation.user.email,
      id: (allocation as { userId?: string }).userId,
    };
  }
  return {
    type: "DEPARTMENT" as const,
    name: allocation.department?.name ?? "Department",
  };
}

export const allocationService = {
  async list(query: Record<string, unknown>, actor: AuthUser) {
    const where: Prisma.AllocationWhereInput = {};
    if (query.active === "true" || query.active === true) where.returnedAt = null;
    if (query.history === "true" || query.history === true) {
      where.returnedAt = { not: null };
    }
    if (query.overdue === "true" || query.overdue === true) where.isOverdue = true;
    if (typeof query.assetId === "string") where.assetId = query.assetId;

    if (actor.role === "EMPLOYEE") {
      where.userId = actor.id;
    } else if (actor.role === "DEPARTMENT_HEAD" && actor.departmentId) {
      // Holdings by department members (and department-held allocations)
      where.OR = [
        { user: { departmentId: actor.departmentId } },
        { departmentId: actor.departmentId },
      ];
    } else if (typeof query.userId === "string") {
      where.userId = query.userId;
    }

    return prisma.allocation.findMany({
      where,
      orderBy: { allocatedAt: "desc" },
      include: {
        asset: {
          select: {
            id: true,
            assetTag: true,
            name: true,
            status: true,
            category: { select: { id: true, name: true } },
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            department: { select: { id: true, name: true } },
          },
        },
        department: { select: { id: true, name: true } },
        returnRequests: {
          where: { status: "REQUESTED" },
          select: { id: true, status: true, reason: true, createdAt: true },
        },
      },
    });
  },

  async allocate(body: unknown, actor: AuthUser) {
    const data = allocateSchema.parse(body);
    const asset = await prisma.asset.findUnique({ where: { id: data.assetId } });
    if (!asset) throw new AppError(404, "Asset not found.");
    if (["LOST", "RETIRED", "DISPOSED", "UNDER_MAINTENANCE"].includes(asset.status)) {
      throw new AppError(400, `Cannot allocate asset in status ${asset.status}.`);
    }

    const existing = await getActiveAllocation(data.assetId);
    if (existing) {
      const currentHolder = holderLabel(existing);
      throw new AppError(409, `Asset is currently held by ${currentHolder.name}.`, {
        currentHolder,
        action: "transfer-request-available",
        assetTag: existing.asset.assetTag,
      });
    }

    if (data.holderType === "EMPLOYEE") {
      const user = await prisma.user.findUnique({ where: { id: data.userId } });
      if (!user || !user.isActive) throw new AppError(404, "Employee not found.");
    } else {
      const dept = await prisma.department.findUnique({
        where: { id: data.departmentId },
      });
      if (!dept || !dept.isActive) throw new AppError(404, "Department not found.");
    }

    try {
      const allocation = await prisma.$transaction(async (tx) => {
        const created = await tx.allocation.create({
          data: {
            assetId: data.assetId,
            holderType: data.holderType,
            userId: data.holderType === "EMPLOYEE" ? data.userId : null,
            departmentId:
              data.holderType === "DEPARTMENT"
                ? data.departmentId
                : data.departmentId ?? asset.departmentId,
            expectedReturnDate: data.expectedReturnDate
              ? new Date(data.expectedReturnDate)
              : null,
          },
          include: {
            asset: { select: { id: true, assetTag: true, name: true } },
            user: { select: { id: true, name: true, email: true } },
            department: { select: { id: true, name: true } },
          },
        });

        await tx.asset.update({
          where: { id: data.assetId },
          data: { status: "ALLOCATED" },
        });

        return created;
      });

      await writeActivityLog({
        actorId: actor.id,
        action: "ASSET_ALLOCATED",
        entityType: "Allocation",
        entityId: allocation.id,
        after: {
          assetId: data.assetId,
          holderType: data.holderType,
          userId: data.userId,
          departmentId: data.departmentId,
        },
      });

      if (data.holderType === "EMPLOYEE" && data.userId) {
        await emitNotification({
          userId: data.userId,
          type: "ASSET_ASSIGNED",
          title: "Asset assigned to you",
          message: `${allocation.asset.assetTag} — ${allocation.asset.name} was allocated to you.`,
          link: `/assets/${allocation.asset.id}`,
        });
      }

      return allocation;
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        const again = await getActiveAllocation(data.assetId);
        const currentHolder = again
          ? holderLabel(again)
          : { type: "UNKNOWN", name: "another holder" };
        throw new AppError(409, `Asset is currently held by ${currentHolder.name}.`, {
          currentHolder,
          action: "transfer-request-available",
        });
      }
      throw err;
    }
  },

  async returnAllocation(id: string, body: unknown, actor: AuthUser) {
    const data = returnSchema.parse(body);
    const allocation = await prisma.allocation.findUnique({
      where: { id },
      include: { asset: true },
    });
    if (!allocation) throw new AppError(404, "Allocation not found.");
    if (allocation.returnedAt) throw new AppError(400, "Allocation already returned.");

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.allocation.update({
        where: { id },
        data: {
          returnedAt: new Date(),
          returnConditionNotes: data.returnConditionNotes,
          isOverdue: false,
        },
        include: {
          asset: { select: { id: true, assetTag: true, name: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      });

      await tx.asset.update({
        where: { id: allocation.assetId },
        data: { status: "AVAILABLE" },
      });

      return row;
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "ASSET_RETURNED",
      entityType: "Allocation",
      entityId: id,
      after: { returnConditionNotes: data.returnConditionNotes },
    });

    return updated;
  },

  async createTransfer(body: unknown, actor: AuthUser) {
    const data = transferSchema.parse(body);
    const active = await getActiveAllocation(data.assetId);
    if (!active) {
      throw new AppError(400, "Asset has no active allocation to transfer.");
    }

    // Employees may only request transfer for assets they currently hold
    if (actor.role === "EMPLOYEE" && active.userId !== actor.id) {
      throw new AppError(403, "You can only request transfer for assets allocated to you.");
    }

    const toUser = await prisma.user.findUnique({ where: { id: data.toUserId } });
    if (!toUser || !toUser.isActive) throw new AppError(404, "Target user not found.");
    if (active.userId && active.userId === data.toUserId) {
      throw new AppError(400, "Asset is already held by that user.");
    }

    const transfer = await prisma.transferRequest.create({
      data: {
        assetId: data.assetId,
        fromUserId: active.userId,
        toUserId: data.toUserId,
        requestedById: actor.id,
        reason: data.reason,
        status: "REQUESTED",
      },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
        fromUser: { select: { id: true, name: true } },
        toUser: { select: { id: true, name: true, email: true } },
      },
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "TRANSFER_REQUESTED",
      entityType: "TransferRequest",
      entityId: transfer.id,
    });

    const managers = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "ASSET_MANAGER"] }, isActive: true },
      select: { id: true },
    });
    for (const m of managers) {
      void emitNotification({
        userId: m.id,
        type: "TRANSFER_REQUESTED",
        title: "Transfer request",
        message: `${transfer.asset.assetTag} transfer requested to ${transfer.toUser.name}.`,
        link: `/allocations`,
      });
    }

    return transfer;
  },

  async listTransfers(query: Record<string, unknown>, actor: AuthUser) {
    const where: Prisma.TransferRequestWhereInput = {};
    if (typeof query.status === "string") {
      where.status = query.status as Prisma.EnumTransferStatusFilter["equals"];
    }
    if (actor.role === "EMPLOYEE") {
      where.OR = [
        { requestedById: actor.id },
        { fromUserId: actor.id },
        { toUserId: actor.id },
      ];
    } else if (actor.role === "DEPARTMENT_HEAD" && actor.departmentId) {
      where.asset = { departmentId: actor.departmentId };
    }
    return prisma.transferRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
        fromUser: { select: { id: true, name: true } },
        toUser: { select: { id: true, name: true, email: true } },
        requestedBy: { select: { id: true, name: true } },
        approvedBy: { select: { id: true, name: true } },
      },
    });
  },

  async approveTransfer(id: string, actor: AuthUser) {
    const transfer = await prisma.transferRequest.findUnique({
      where: { id },
      include: { asset: true },
    });
    if (!transfer) throw new AppError(404, "Transfer request not found.");

    nextState(transferTransitions, transfer.status, "approve");

    if (
      actor.role === "DEPARTMENT_HEAD" &&
      actor.departmentId &&
      transfer.asset.departmentId &&
      transfer.asset.departmentId !== actor.departmentId
    ) {
      throw new AppError(403, "You can only approve transfers in your department.");
    }

    const result = await prisma.$transaction(async (tx) => {
      const active = await tx.allocation.findFirst({
        where: { assetId: transfer.assetId, returnedAt: null },
      });
      if (active) {
        await tx.allocation.update({
          where: { id: active.id },
          data: { returnedAt: new Date(), returnConditionNotes: "Transferred" },
        });
      }

      await tx.allocation.create({
        data: {
          assetId: transfer.assetId,
          holderType: "EMPLOYEE",
          userId: transfer.toUserId,
          departmentId: transfer.asset.departmentId,
        },
      });

      await tx.asset.update({
        where: { id: transfer.assetId },
        data: { status: "ALLOCATED" },
      });

      return tx.transferRequest.update({
        where: { id },
        data: {
          status: "COMPLETED",
          approvedById: actor.id,
        },
        include: {
          asset: { select: { id: true, assetTag: true, name: true } },
          toUser: { select: { id: true, name: true, email: true } },
          fromUser: { select: { id: true, name: true } },
        },
      });
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "TRANSFER_APPROVED",
      entityType: "TransferRequest",
      entityId: id,
    });

    await emitNotification({
      userId: transfer.toUserId,
      type: "TRANSFER_APPROVED",
      title: "Transfer approved",
      message: `${result.asset.assetTag} has been transferred to you.`,
      link: `/assets/${result.asset.id}`,
    });

    if (transfer.fromUserId) {
      await emitNotification({
        userId: transfer.fromUserId,
        type: "TRANSFER_APPROVED",
        title: "Transfer completed",
        message: `${result.asset.assetTag} was transferred to ${result.toUser.name}.`,
        link: `/allocations`,
      });
    }

    return result;
  },

  async rejectTransfer(id: string, actor: AuthUser) {
    const transfer = await prisma.transferRequest.findUnique({
      where: { id },
      include: { asset: { select: { id: true, assetTag: true, name: true, departmentId: true } } },
    });
    if (!transfer) throw new AppError(404, "Transfer request not found.");

    nextState(transferTransitions, transfer.status, "reject");

    if (
      actor.role === "DEPARTMENT_HEAD" &&
      actor.departmentId &&
      transfer.asset.departmentId &&
      transfer.asset.departmentId !== actor.departmentId
    ) {
      throw new AppError(403, "You can only reject transfers in your department.");
    }

    const updated = await prisma.transferRequest.update({
      where: { id },
      data: { status: "REJECTED", approvedById: actor.id },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
        toUser: { select: { id: true, name: true } },
        requestedBy: { select: { id: true, name: true } },
      },
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "TRANSFER_REJECTED",
      entityType: "TransferRequest",
      entityId: id,
    });

    await emitNotification({
      userId: transfer.requestedById,
      type: "TRANSFER_REJECTED",
      title: "Transfer rejected",
      message: `Transfer for ${updated.asset.assetTag} was rejected.`,
      link: `/allocations`,
    });

    return updated;
  },

  async flagOverdue() {
    const now = new Date();
    const overdue = await prisma.allocation.findMany({
      where: {
        returnedAt: null,
        expectedReturnDate: { lt: now },
        isOverdue: false,
      },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
        user: { select: { id: true } },
      },
    });

    if (overdue.length === 0) return { flagged: 0 };

    await prisma.allocation.updateMany({
      where: { id: { in: overdue.map((o) => o.id) } },
      data: { isOverdue: true },
    });

    for (const row of overdue) {
      if (row.userId) {
        void emitNotification({
          userId: row.userId,
          type: "OVERDUE_RETURN",
          title: "Overdue return",
          message: `${row.asset.assetTag} is past its expected return date.`,
          link: `/allocations`,
        });
      }
    }

    return { flagged: overdue.length };
  },

  async requestReturn(allocationId: string, body: unknown, actor: AuthUser) {
    const data = returnRequestSchema.parse(body);
    const allocation = await prisma.allocation.findUnique({
      where: { id: allocationId },
      include: { asset: { select: { id: true, assetTag: true, name: true } } },
    });
    if (!allocation) throw new AppError(404, "Allocation not found.");
    if (allocation.returnedAt) {
      throw new AppError(400, "Allocation already returned.");
    }

    if (actor.role === "EMPLOYEE" && allocation.userId !== actor.id) {
      throw new AppError(403, "You can only request return for assets allocated to you.");
    }

    const pending = await prisma.returnRequest.findFirst({
      where: { allocationId, status: "REQUESTED" },
    });
    if (pending) {
      throw new AppError(409, "A return request is already pending for this allocation.", {
        returnRequestId: pending.id,
      });
    }

    const request = await prisma.returnRequest.create({
      data: {
        allocationId,
        assetId: allocation.assetId,
        requestedById: actor.id,
        reason: data.reason,
        conditionNotes: data.conditionNotes,
        status: "REQUESTED",
      },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
        requestedBy: { select: { id: true, name: true, email: true } },
        allocation: {
          select: {
            id: true,
            expectedReturnDate: true,
            isOverdue: true,
          },
        },
      },
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "RETURN_REQUESTED",
      entityType: "ReturnRequest",
      entityId: request.id,
    });

    const managers = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "ASSET_MANAGER"] }, isActive: true },
      select: { id: true },
    });
    for (const m of managers) {
      void emitNotification({
        userId: m.id,
        type: "RETURN_REQUESTED",
        title: "Return request",
        message: `${request.asset.assetTag} return requested by ${request.requestedBy.name}.`,
        link: `/return-requests`,
      });
    }

    return request;
  },

  async listReturnRequests(query: Record<string, unknown>, actor: AuthUser) {
    const where: Prisma.ReturnRequestWhereInput = {};
    if (typeof query.status === "string") {
      where.status = query.status as Prisma.EnumReturnRequestStatusFilter["equals"];
    }
    if (actor.role === "EMPLOYEE") {
      where.requestedById = actor.id;
    } else if (actor.role === "DEPARTMENT_HEAD" && actor.departmentId) {
      where.asset = { departmentId: actor.departmentId };
    }

    return prisma.returnRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        asset: { select: { id: true, assetTag: true, name: true, status: true } },
        requestedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            department: { select: { id: true, name: true } },
          },
        },
        approvedBy: { select: { id: true, name: true } },
        allocation: {
          select: {
            id: true,
            expectedReturnDate: true,
            isOverdue: true,
            returnedAt: true,
          },
        },
      },
    });
  },

  async approveReturnRequest(id: string, actor: AuthUser) {
    const request = await prisma.returnRequest.findUnique({
      where: { id },
      include: { allocation: true, asset: true },
    });
    if (!request) throw new AppError(404, "Return request not found.");
    if (request.status !== "REQUESTED") {
      throw new AppError(400, `Return request is already ${request.status}.`);
    }
    if (request.allocation.returnedAt) {
      throw new AppError(400, "Allocation was already returned.");
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.allocation.update({
        where: { id: request.allocationId },
        data: {
          returnedAt: new Date(),
          returnConditionNotes: request.conditionNotes,
          isOverdue: false,
        },
      });

      await tx.asset.update({
        where: { id: request.assetId },
        data: { status: "AVAILABLE" },
      });

      return tx.returnRequest.update({
        where: { id },
        data: { status: "APPROVED", approvedById: actor.id },
        include: {
          asset: { select: { id: true, assetTag: true, name: true } },
          requestedBy: { select: { id: true, name: true } },
        },
      });
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "RETURN_APPROVED",
      entityType: "ReturnRequest",
      entityId: id,
    });

    await emitNotification({
      userId: request.requestedById,
      type: "RETURN_APPROVED",
      title: "Return approved",
      message: `Your return of ${result.asset.assetTag} was approved.`,
      link: `/return-requests`,
    });

    return result;
  },

  async rejectReturnRequest(id: string, actor: AuthUser) {
    const request = await prisma.returnRequest.findUnique({
      where: { id },
      include: { asset: { select: { assetTag: true } } },
    });
    if (!request) throw new AppError(404, "Return request not found.");
    if (request.status !== "REQUESTED") {
      throw new AppError(400, `Return request is already ${request.status}.`);
    }

    const updated = await prisma.returnRequest.update({
      where: { id },
      data: { status: "REJECTED", approvedById: actor.id },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
        requestedBy: { select: { id: true, name: true } },
      },
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "RETURN_REJECTED",
      entityType: "ReturnRequest",
      entityId: id,
    });

    await emitNotification({
      userId: request.requestedById,
      type: "RETURN_REJECTED",
      title: "Return rejected",
      message: `Your return of ${updated.asset.assetTag} was rejected.`,
      link: `/return-requests`,
    });

    return updated;
  },

  async createAllocationRequest(body: unknown, actor: AuthUser) {
    const data = z
      .object({
        assetId: z.string().min(1),
        reason: z.string().max(1000).optional(),
        neededFrom: z.string().min(1, "Start date/time is required"),
        neededUntil: z.string().min(1, "Return date/time is required"),
      })
      .parse(body);

    const neededFrom = new Date(data.neededFrom);
    const neededUntil = new Date(data.neededUntil);
    if (Number.isNaN(neededFrom.getTime()) || Number.isNaN(neededUntil.getTime())) {
      throw new AppError(400, "Invalid start or return date/time.");
    }
    if (neededUntil <= neededFrom) {
      throw new AppError(400, "Return date/time must be after the start date/time.");
    }

    const asset = await prisma.asset.findUnique({ where: { id: data.assetId } });
    if (!asset) throw new AppError(404, "Asset not found.");
    if (asset.status !== "AVAILABLE") {
      throw new AppError(400, "Asset is not available to request.");
    }

    if (actor.role === "EMPLOYEE") {
      if (!asset.isSharedBookable) {
        throw new AppError(
          403,
          "This asset is reserved for department heads. Only shared/bookable assets can be requested by employees.",
        );
      }
    } else if (
      actor.role !== "DEPARTMENT_HEAD" &&
      actor.role !== "ADMIN" &&
      actor.role !== "ASSET_MANAGER"
    ) {
      throw new AppError(403, "You cannot request assets.");
    }

    const pending = await prisma.allocationRequest.findFirst({
      where: {
        assetId: data.assetId,
        requestedById: actor.id,
        status: "REQUESTED",
      },
    });
    if (pending) {
      throw new AppError(409, "You already have a pending request for this asset.");
    }

    const request = await prisma.allocationRequest.create({
      data: {
        assetId: data.assetId,
        requestedById: actor.id,
        reason: data.reason,
        neededFrom,
        neededUntil,
        status: "REQUESTED",
      },
      include: {
        asset: {
          select: {
            id: true,
            assetTag: true,
            name: true,
            status: true,
            category: { select: { name: true } },
          },
        },
        requestedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            department: { select: { id: true, name: true } },
          },
        },
      },
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "ALLOCATION_REQUESTED",
      entityType: "AllocationRequest",
      entityId: request.id,
    });

    const managers = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "ASSET_MANAGER"] }, isActive: true },
      select: { id: true },
    });
    for (const m of managers) {
      void emitNotification({
        userId: m.id,
        type: "ALLOCATION_REQUEST",
        title: "New asset request",
        message: `${request.requestedBy.name} requested ${request.asset.assetTag} — ${request.asset.name}.`,
        link: `/requests`,
      });
    }

    return request;
  },

  async listAllocationRequests(query: Record<string, unknown>, actor: AuthUser) {
    const where: Prisma.AllocationRequestWhereInput = {};
    if (typeof query.status === "string") {
      where.status =
        query.status as Prisma.EnumAllocationRequestStatusFilter["equals"];
    }
    if (actor.role === "EMPLOYEE" || query.mine === "true" || query.mine === true) {
      where.requestedById = actor.id;
    } else if (actor.role === "DEPARTMENT_HEAD") {
      where.OR = [
        { requestedById: actor.id },
        ...(actor.departmentId
          ? [{ requestedBy: { departmentId: actor.departmentId } }]
          : []),
      ];
    }

    return prisma.allocationRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        asset: {
          select: {
            id: true,
            assetTag: true,
            name: true,
            status: true,
            location: true,
            category: { select: { id: true, name: true } },
          },
        },
        requestedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            department: { select: { id: true, name: true } },
          },
        },
        approvedBy: { select: { id: true, name: true } },
      },
    });
  },

  async approveAllocationRequest(id: string, actor: AuthUser) {
    const request = await prisma.allocationRequest.findUnique({
      where: { id },
      include: { asset: true, requestedBy: true },
    });
    if (!request) throw new AppError(404, "Allocation request not found.");
    if (request.status !== "REQUESTED") {
      throw new AppError(400, `Request is already ${request.status}.`);
    }
    if (request.asset.status !== "AVAILABLE") {
      throw new AppError(400, "Asset is no longer available.");
    }

    const existing = await getActiveAllocation(request.assetId);
    if (existing) {
      throw new AppError(409, "Asset is already allocated.");
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.allocation.create({
        data: {
          assetId: request.assetId,
          holderType: "EMPLOYEE",
          userId: request.requestedById,
          departmentId: request.requestedBy.departmentId,
          expectedReturnDate: request.neededUntil,
        },
      });
      await tx.asset.update({
        where: { id: request.assetId },
        data: { status: "ALLOCATED" },
      });
      return tx.allocationRequest.update({
        where: { id },
        data: { status: "APPROVED", approvedById: actor.id },
        include: {
          asset: { select: { id: true, assetTag: true, name: true } },
          requestedBy: { select: { id: true, name: true } },
          approvedBy: { select: { id: true, name: true } },
        },
      });
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "ALLOCATION_REQUEST_APPROVED",
      entityType: "AllocationRequest",
      entityId: id,
    });

    await emitNotification({
      userId: request.requestedById,
      type: "ALLOCATION_APPROVED",
      title: "Asset request approved",
      message: `${result.asset.assetTag} — ${result.asset.name} has been allocated to you.`,
      link: `/my-assets`,
    });

    return result;
  },

  async rejectAllocationRequest(id: string, actor: AuthUser) {
    const request = await prisma.allocationRequest.findUnique({
      where: { id },
      include: { asset: true },
    });
    if (!request) throw new AppError(404, "Allocation request not found.");
    if (request.status !== "REQUESTED") {
      throw new AppError(400, `Request is already ${request.status}.`);
    }

    const updated = await prisma.allocationRequest.update({
      where: { id },
      data: { status: "REJECTED", approvedById: actor.id },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
        requestedBy: { select: { id: true, name: true } },
        approvedBy: { select: { id: true, name: true } },
      },
    });

    await writeActivityLog({
      actorId: actor.id,
      action: "ALLOCATION_REQUEST_REJECTED",
      entityType: "AllocationRequest",
      entityId: id,
    });

    await emitNotification({
      userId: request.requestedById,
      type: "ALLOCATION_REJECTED",
      title: "Asset request rejected",
      message: `Your request for ${updated.asset.assetTag} was rejected.`,
      link: `/request-asset`,
    });

    return updated;
  },
};
