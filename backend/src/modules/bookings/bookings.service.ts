import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/db.js";
import { AppError } from "../../middleware/error.middleware.js";
import { intervalsOverlap } from "../../shared/utils/index.js";
import { writeActivityLog } from "../../shared/activity-log/index.js";
import { emitNotification } from "../../shared/notifications/index.js";
import type { AuthUser } from "../../middleware/auth.middleware.js";

export const createBookingSchema = z.object({
  assetId: z.string().min(1),
  startAt: z.string().min(1),
  endAt: z.string().min(1),
  notes: z.string().max(2000).optional(),
  /** Department Head may book on behalf of a department member */
  userId: z.string().optional(),
});

export const rescheduleSchema = z.object({
  startAt: z.string().min(1),
  endAt: z.string().min(1),
});

function parseRange(startAt: string, endAt: string) {
  const start = new Date(startAt);
  const end = new Date(endAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new AppError(400, "Invalid startAt or endAt.");
  }
  if (end <= start) {
    throw new AppError(400, "endAt must be after startAt.");
  }
  return { start, end };
}

async function findOverlap(
  assetId: string,
  start: Date,
  end: Date,
  excludeId?: string,
) {
  const candidates = await prisma.booking.findMany({
    where: {
      assetId,
      status: { in: ["UPCOMING", "ONGOING"] },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: {
      id: true,
      startAt: true,
      endAt: true,
      user: { select: { name: true } },
    },
  });

  return candidates.find((b) =>
    intervalsOverlap(start, end, b.startAt, b.endAt),
  );
}

function refreshBookingStatus(
  status: string,
  start: Date,
  end: Date,
  now = new Date(),
) {
  if (status === "CANCELLED" || status === "COMPLETED") return status;
  if (now < start) return "UPCOMING";
  if (now >= start && now < end) return "ONGOING";
  return "COMPLETED";
}

export const bookingsService = {
  async listResources(actor?: AuthUser) {
    const where: Prisma.AssetWhereInput = {
      status: { notIn: ["LOST", "RETIRED", "DISPOSED"] },
    };

    if (actor?.role === "EMPLOYEE") {
      where.isSharedBookable = true;
    } else if (actor?.role === "DEPARTMENT_HEAD") {
      // Non-shared assets are reserved for department heads
      where.isSharedBookable = false;
      if (actor.departmentId) where.departmentId = actor.departmentId;
    } else {
      // Admins / asset managers can book both shared and exclusive resources
      where.OR = [{ isSharedBookable: true }, { isSharedBookable: false }];
    }

    return prisma.asset.findMany({
      where,
      orderBy: { name: "asc" },
      include: {
        category: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
      },
    });
  },

  async list(query: Record<string, unknown>, actor: AuthUser) {
    const where: Prisma.BookingWhereInput = {};

    if (typeof query.assetId === "string") {
      where.assetId = query.assetId;
    }
    if (typeof query.userId === "string") {
      where.userId = query.userId;
    }

    // Scope by role — always applied (including when filtering by asset)
    if (actor.role === "EMPLOYEE") {
      where.userId = actor.id;
    } else if (actor.role === "DEPARTMENT_HEAD") {
      if (!actor.departmentId) {
        return [];
      }
      // Only own bookings + bookings by people in this department
      where.user = {
        departmentId: actor.departmentId,
        ...(typeof query.userId === "string" ? { id: query.userId } : {}),
      };
      // userId already constrained via where.user; drop flat userId to avoid conflict
      delete where.userId;
    }

    if (typeof query.date === "string") {
      const day = new Date(query.date);
      if (!Number.isNaN(day.getTime())) {
        const start = new Date(day);
        start.setHours(0, 0, 0, 0);
        const end = new Date(day);
        end.setHours(23, 59, 59, 999);
        where.startAt = { lte: end };
        where.endAt = { gte: start };
      }
    }

    const rows = await prisma.booking.findMany({
      where,
      orderBy: { startAt: "asc" },
      include: {
        asset: {
          select: {
            id: true,
            assetTag: true,
            name: true,
            location: true,
            isSharedBookable: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            departmentId: true,
          },
        },
      },
    });

    const now = new Date();
    return rows.map((b) => ({
      ...b,
      status: refreshBookingStatus(b.status, b.startAt, b.endAt, now),
    }));
  },

  async create(body: unknown, actor: AuthUser) {
    const data = createBookingSchema.parse(body);
    const { start, end } = parseRange(data.startAt, data.endAt);

    let bookForUserId = actor.id;
    if (data.userId && data.userId !== actor.id) {
      if (actor.role !== "DEPARTMENT_HEAD" && actor.role !== "ADMIN" && actor.role !== "ASSET_MANAGER") {
        throw new AppError(403, "You cannot book on behalf of another user.");
      }
      const target = await prisma.user.findUnique({ where: { id: data.userId } });
      if (!target || !target.isActive) throw new AppError(404, "User not found.");
      if (
        actor.role === "DEPARTMENT_HEAD" &&
        actor.departmentId &&
        target.departmentId !== actor.departmentId
      ) {
        throw new AppError(403, "You can only book for members of your department.");
      }
      bookForUserId = data.userId;
    }

    const asset = await prisma.asset.findUnique({ where: { id: data.assetId } });
    if (!asset) throw new AppError(404, "Asset not found.");

    if (actor.role === "EMPLOYEE") {
      if (!asset.isSharedBookable) {
        throw new AppError(
          403,
          "Employees can only book shared/bookable assets.",
        );
      }
    } else if (actor.role === "DEPARTMENT_HEAD") {
      if (asset.isSharedBookable) {
        throw new AppError(
          403,
          "Shared/bookable assets are for employees. Book a department-exclusive asset instead.",
        );
      }
      if (
        actor.departmentId &&
        asset.departmentId &&
        asset.departmentId !== actor.departmentId
      ) {
        throw new AppError(403, "You can only book assets for your department.");
      }
    } else if (!asset.isSharedBookable && actor.role !== "ADMIN" && actor.role !== "ASSET_MANAGER") {
      throw new AppError(403, "You cannot book this asset.");
    }

    if (["LOST", "RETIRED", "DISPOSED", "UNDER_MAINTENANCE"].includes(asset.status)) {
      throw new AppError(400, `Cannot book asset in status ${asset.status}.`);
    }

    const conflict = await findOverlap(data.assetId, start, end);
    if (conflict) {
      throw new AppError(409, "Booking overlaps an existing reservation.", {
        conflictingBooking: {
          id: conflict.id,
          startAt: conflict.startAt,
          endAt: conflict.endAt,
          bookedBy: conflict.user.name,
        },
      });
    }

    try {
      const booking = await prisma.booking.create({
        data: {
          assetId: data.assetId,
          userId: bookForUserId,
          startAt: start,
          endAt: end,
          notes: data.notes,
          status: start > new Date() ? "UPCOMING" : "ONGOING",
        },
        include: {
          asset: { select: { id: true, assetTag: true, name: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      });

      if (asset.status === "AVAILABLE") {
        await prisma.asset.update({
          where: { id: asset.id },
          data: { status: "RESERVED" },
        });
      }

      await writeActivityLog({
        actorId: actor.id,
        action: "BOOKING_CREATED",
        entityType: "Booking",
        entityId: booking.id,
        after: { assetId: data.assetId, startAt: start, endAt: end, userId: bookForUserId },
      });

      await emitNotification({
        userId: bookForUserId,
        type: "BOOKING_CONFIRMED",
        title: "Booking confirmed",
        message: `${booking.asset.assetTag} booked from ${start.toISOString()} to ${end.toISOString()}.`,
        link: `/bookings`,
        email: false,
      });

      return booking;
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        (err.code === "P2002" || err.message.includes("no_overlapping"))
      ) {
        throw new AppError(409, "Booking overlaps an existing reservation.");
      }
      if (err instanceof Error && /no_overlapping_bookings|exclusion/i.test(err.message)) {
        throw new AppError(409, "Booking overlaps an existing reservation.");
      }
      throw err;
    }
  },

  async cancel(id: string, actor: AuthUser) {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        asset: true,
        user: { select: { id: true, departmentId: true } },
      },
    });
    if (!booking) throw new AppError(404, "Booking not found.");

    if (actor.role === "EMPLOYEE" && booking.userId !== actor.id) {
      throw new AppError(403, "You can only cancel your own bookings.");
    }
    if (
      actor.role === "DEPARTMENT_HEAD" &&
      actor.departmentId &&
      booking.user.departmentId !== actor.departmentId &&
      booking.userId !== actor.id
    ) {
      throw new AppError(403, "You can only cancel bookings in your department.");
    }

    if (booking.status === "CANCELLED") {
      throw new AppError(400, "Booking is already cancelled.");
    }
    if (booking.status === "COMPLETED") {
      throw new AppError(400, "Completed bookings cannot be cancelled.");
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: "CANCELLED" },
      include: {
        asset: { select: { id: true, assetTag: true, name: true } },
        user: { select: { id: true, name: true } },
      },
    });

    const other = await prisma.booking.count({
      where: {
        assetId: booking.assetId,
        status: { in: ["UPCOMING", "ONGOING"] },
        id: { not: id },
      },
    });
    if (other === 0 && booking.asset.status === "RESERVED") {
      await prisma.asset.update({
        where: { id: booking.assetId },
        data: { status: "AVAILABLE" },
      });
    }

    await writeActivityLog({
      actorId: actor.id,
      action: "BOOKING_CANCELLED",
      entityType: "Booking",
      entityId: id,
    });

    return updated;
  },

  async reschedule(id: string, body: unknown, actor: AuthUser) {
    const data = rescheduleSchema.parse(body);
    const { start, end } = parseRange(data.startAt, data.endAt);

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { user: { select: { id: true, departmentId: true } } },
    });
    if (!booking) throw new AppError(404, "Booking not found.");

    if (actor.role === "EMPLOYEE" && booking.userId !== actor.id) {
      throw new AppError(403, "You can only reschedule your own bookings.");
    }
    if (
      actor.role === "DEPARTMENT_HEAD" &&
      actor.departmentId &&
      booking.user.departmentId !== actor.departmentId &&
      booking.userId !== actor.id
    ) {
      throw new AppError(403, "You can only reschedule bookings in your department.");
    }
    if (booking.status === "CANCELLED" || booking.status === "COMPLETED") {
      throw new AppError(400, "Cannot reschedule a cancelled or completed booking.");
    }

    const conflict = await findOverlap(booking.assetId, start, end, id);
    if (conflict) {
      throw new AppError(409, "Booking overlaps an existing reservation.", {
        conflictingBooking: {
          id: conflict.id,
          startAt: conflict.startAt,
          endAt: conflict.endAt,
          bookedBy: conflict.user.name,
        },
      });
    }

    try {
      const updated = await prisma.booking.update({
        where: { id },
        data: {
          startAt: start,
          endAt: end,
          status: start > new Date() ? "UPCOMING" : "ONGOING",
        },
        include: {
          asset: { select: { id: true, assetTag: true, name: true } },
          user: { select: { id: true, name: true } },
        },
      });

      await writeActivityLog({
        actorId: actor.id,
        action: "BOOKING_RESCHEDULED",
        entityType: "Booking",
        entityId: id,
        after: { startAt: start, endAt: end },
      });

      return updated;
    } catch (err) {
      if (err instanceof Error && /no_overlapping_bookings|exclusion|P2002/i.test(String(err))) {
        throw new AppError(409, "Booking overlaps an existing reservation.");
      }
      throw err;
    }
  },
};
