import { prisma } from "../../config/db.js";
import { AppError } from "../../middleware/error.middleware.js";
import type { AuthUser } from "../../middleware/auth.middleware.js";
import type { Prisma } from "@prisma/client";

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfToday() {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
}

function scopeAssetWhere(actor: AuthUser): Prisma.AssetWhereInput {
  if (actor.role === "DEPARTMENT_HEAD" && actor.departmentId) {
    return { departmentId: actor.departmentId };
  }
  if (actor.role === "EMPLOYEE") {
    return {
      allocations: { some: { userId: actor.id, returnedAt: null } },
    };
  }
  return {};
}

function scopeAllocationWhere(actor: AuthUser): Prisma.AllocationWhereInput {
  if (actor.role === "EMPLOYEE") return { userId: actor.id };
  if (actor.role === "DEPARTMENT_HEAD" && actor.departmentId) {
    return { departmentId: actor.departmentId };
  }
  return {};
}

function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]!);
  const escape = (v: unknown) => {
    const s = v == null ? "" : String(v);
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  return [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(",")),
  ].join("\n");
}

export const reportsService = {
  async dashboard(actor: AuthUser) {
    const assetScope = scopeAssetWhere(actor);
    const allocScope = scopeAllocationWhere(actor);
    const todayStart = startOfToday();
    const todayEnd = endOfToday();
    const soon = new Date();
    soon.setDate(soon.getDate() + 7);

    const bookingWhere: Prisma.BookingWhereInput =
      actor.role === "EMPLOYEE"
        ? { userId: actor.id, status: { in: ["UPCOMING", "ONGOING"] } }
        : actor.role === "DEPARTMENT_HEAD" && actor.departmentId
          ? {
              status: { in: ["UPCOMING", "ONGOING"] },
              user: { departmentId: actor.departmentId },
            }
          : { status: { in: ["UPCOMING", "ONGOING"] } };

    const transferWhere: Prisma.TransferRequestWhereInput =
      actor.role === "DEPARTMENT_HEAD" && actor.departmentId
        ? {
            status: "REQUESTED",
            asset: { departmentId: actor.departmentId },
          }
        : actor.role === "EMPLOYEE"
          ? {
              status: "REQUESTED",
              OR: [
                { requestedById: actor.id },
                { fromUserId: actor.id },
                { toUserId: actor.id },
              ],
            }
          : { status: "REQUESTED" };

    const maintenanceWhere: Prisma.MaintenanceRequestWhereInput = {
      status: { in: ["APPROVED", "TECHNICIAN_ASSIGNED", "IN_PROGRESS"] },
      OR: [
        { createdAt: { gte: todayStart, lte: todayEnd } },
        { updatedAt: { gte: todayStart, lte: todayEnd } },
      ],
      ...(actor.role === "EMPLOYEE"
        ? { raisedById: actor.id }
        : actor.role === "DEPARTMENT_HEAD" && actor.departmentId
          ? { asset: { departmentId: actor.departmentId } }
          : {}),
    };

    const [
      available,
      allocated,
      maintenanceToday,
      activeBookings,
      pendingTransfers,
      upcomingReturns,
      overdueReturns,
      overdueAllocations,
    ] = await Promise.all([
      prisma.asset.count({
        where: { ...assetScope, status: "AVAILABLE" },
      }),
      prisma.asset.count({
        where: { ...assetScope, status: "ALLOCATED" },
      }),
      prisma.maintenanceRequest.count({ where: maintenanceWhere }),
      prisma.booking.count({ where: bookingWhere }),
      prisma.transferRequest.count({ where: transferWhere }),
      prisma.allocation.count({
        where: {
          ...allocScope,
          returnedAt: null,
          isOverdue: false,
          expectedReturnDate: { gte: new Date(), lte: soon },
        },
      }),
      prisma.allocation.count({
        where: { ...allocScope, returnedAt: null, isOverdue: true },
      }),
      prisma.allocation.findMany({
        where: { ...allocScope, returnedAt: null, isOverdue: true },
        take: 20,
        orderBy: { expectedReturnDate: "asc" },
        include: {
          asset: { select: { assetTag: true, name: true } },
          user: { select: { name: true } },
          department: { select: { name: true } },
        },
      }),
    ]);

    return {
      available,
      allocated,
      maintenanceToday,
      activeBookings,
      pendingTransfers,
      upcomingReturns,
      overdueReturns,
      overdueAllocations: overdueAllocations.map((r) => ({
        id: r.id,
        tag: r.asset.assetTag,
        name: r.asset.name,
        holder: r.user?.name ?? r.department?.name ?? "Unknown",
        due: r.expectedReturnDate,
      })),
    };
  },

  async utilization(actor: AuthUser) {
    const assets = await prisma.asset.findMany({
      where: {
        ...scopeAssetWhere(actor),
        status: { notIn: ["DISPOSED", "RETIRED"] },
      },
      select: {
        id: true,
        assetTag: true,
        name: true,
        status: true,
        category: { select: { name: true } },
        _count: {
          select: {
            allocations: true,
            bookings: true,
            maintenance: true,
          },
        },
      },
      orderBy: { assetTag: "asc" },
    });

    return assets.map((a) => {
      const usageScore = a._count.allocations + a._count.bookings;
      return {
        assetId: a.id,
        assetTag: a.assetTag,
        name: a.name,
        category: a.category.name,
        status: a.status,
        allocationCount: a._count.allocations,
        bookingCount: a._count.bookings,
        maintenanceCount: a._count.maintenance,
        usageScore,
        idle: a.status === "AVAILABLE" && usageScore === 0,
      };
    });
  },

  async maintenanceFrequency(actor: AuthUser) {
    const rows = await prisma.maintenanceRequest.groupBy({
      by: ["assetId"],
      _count: { _all: true },
      where:
        actor.role === "DEPARTMENT_HEAD" && actor.departmentId
          ? { asset: { departmentId: actor.departmentId } }
          : actor.role === "EMPLOYEE"
            ? { raisedById: actor.id }
            : undefined,
    });

    const assetIds = rows.map((r) => r.assetId);
    const assets = await prisma.asset.findMany({
      where: { id: { in: assetIds } },
      select: {
        id: true,
        assetTag: true,
        name: true,
        category: { select: { name: true } },
      },
    });
    const byId = new Map(assets.map((a) => [a.id, a]));

    const byCategory = new Map<string, number>();

    const items = rows
      .map((r) => {
        const asset = byId.get(r.assetId);
        const category = asset?.category.name ?? "Unknown";
        byCategory.set(category, (byCategory.get(category) ?? 0) + r._count._all);
        return {
          assetId: r.assetId,
          assetTag: asset?.assetTag ?? "?",
          name: asset?.name ?? "Unknown",
          category,
          count: r._count._all,
        };
      })
      .sort((a, b) => b.count - a.count);

    return {
      byAsset: items,
      byCategory: [...byCategory.entries()].map(([category, count]) => ({
        category,
        count,
      })),
    };
  },

  async departmentAllocation(actor: AuthUser) {
    if (actor.role === "EMPLOYEE") {
      throw new AppError(403, "Employees cannot view department allocation reports.");
    }

    const deptFilter =
      actor.role === "DEPARTMENT_HEAD" && actor.departmentId
        ? { id: actor.departmentId }
        : {};

    const departments = await prisma.department.findMany({
      where: { ...deptFilter, isActive: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            assets: true,
            members: true,
            allocations: true,
          },
        },
      },
    });

    const activeByDept = await prisma.allocation.groupBy({
      by: ["departmentId"],
      where: { returnedAt: null, departmentId: { not: null } },
      _count: { _all: true },
    });
    const activeMap = new Map(
      activeByDept.map((r) => [r.departmentId!, r._count._all]),
    );

    return departments.map((d) => ({
      departmentId: d.id,
      name: d.name,
      assetCount: d._count.assets,
      memberCount: d._count.members,
      activeAllocations: activeMap.get(d.id) ?? 0,
      totalAllocationRecords: d._count.allocations,
    }));
  },

  async bookingHeatmap(actor: AuthUser) {
    const where: Prisma.BookingWhereInput = {
      status: { not: "CANCELLED" },
      ...(actor.role === "EMPLOYEE"
        ? { userId: actor.id }
        : actor.role === "DEPARTMENT_HEAD" && actor.departmentId
          ? { user: { departmentId: actor.departmentId } }
          : {}),
    };

    const bookings = await prisma.booking.findMany({
      where,
      select: { startAt: true, endAt: true },
    });

    // 7 days x 24 hours grid of booking-hours
    const grid: { day: number; hour: number; count: number }[] = [];
    const counts = new Map<string, number>();

    for (const b of bookings) {
      const cursor = new Date(b.startAt);
      while (cursor < b.endAt) {
        const day = cursor.getDay(); // 0=Sun
        const hour = cursor.getHours();
        const key = `${day}-${hour}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
        cursor.setHours(cursor.getHours() + 1);
      }
    }

    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        grid.push({
          day,
          hour,
          count: counts.get(`${day}-${hour}`) ?? 0,
        });
      }
    }

    return { cells: grid, peakWindows: grid.filter((c) => c.count > 0).sort((a, b) => b.count - a.count).slice(0, 10) };
  },

  async exportCsv(type: string, actor: AuthUser) {
    if (type === "utilization") {
      const rows = await this.utilization(actor);
      return {
        filename: "utilization.csv",
        csv: toCsv(
          rows.map((r) => ({
            assetTag: r.assetTag,
            name: r.name,
            category: r.category,
            status: r.status,
            allocationCount: r.allocationCount,
            bookingCount: r.bookingCount,
            maintenanceCount: r.maintenanceCount,
            usageScore: r.usageScore,
            idle: r.idle,
          })),
        ),
      };
    }

    if (type === "maintenance") {
      const data = await this.maintenanceFrequency(actor);
      return {
        filename: "maintenance-frequency.csv",
        csv: toCsv(
          data.byAsset.map((r) => ({
            assetTag: r.assetTag,
            name: r.name,
            category: r.category,
            count: r.count,
          })),
        ),
      };
    }

    if (type === "department") {
      const rows = await this.departmentAllocation(actor);
      return {
        filename: "department-allocation.csv",
        csv: toCsv(
          rows.map((r) => ({
            department: r.name,
            assets: r.assetCount,
            members: r.memberCount,
            activeAllocations: r.activeAllocations,
          })),
        ),
      };
    }

    throw new AppError(
      400,
      "Invalid export type. Use utilization | maintenance | department",
    );
  },
};
