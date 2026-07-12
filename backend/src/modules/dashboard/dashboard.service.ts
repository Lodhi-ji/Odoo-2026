import { prisma } from "../../config/db.js";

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

export class DashboardService {
  async getStats() {
    const todayStart = startOfToday();
    const todayEnd = endOfToday();
    const soon = new Date();
    soon.setDate(soon.getDate() + 7);

    const [
      available,
      allocated,
      maintenanceToday,
      activeBookings,
      pendingTransfers,
      upcomingReturns,
      overdueReturns,
    ] = await Promise.all([
      prisma.asset.count({ where: { status: "AVAILABLE" } }),
      prisma.asset.count({ where: { status: "ALLOCATED" } }),
      prisma.maintenanceRequest.count({
        where: {
          status: { in: ["APPROVED", "TECHNICIAN_ASSIGNED", "IN_PROGRESS"] },
          OR: [
            { createdAt: { gte: todayStart, lte: todayEnd } },
            { updatedAt: { gte: todayStart, lte: todayEnd } },
          ],
        },
      }),
      prisma.booking.count({
        where: { status: { in: ["UPCOMING", "ONGOING"] } },
      }),
      prisma.transferRequest.count({ where: { status: "REQUESTED" } }),
      prisma.allocation.count({
        where: {
          returnedAt: null,
          isOverdue: false,
          expectedReturnDate: { gte: new Date(), lte: soon },
        },
      }),
      prisma.allocation.count({
        where: { returnedAt: null, isOverdue: true },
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
    };
  }

  async getOverdueReturns() {
    const rows = await prisma.allocation.findMany({
      where: { returnedAt: null, isOverdue: true },
      orderBy: { expectedReturnDate: "asc" },
      include: {
        asset: { select: { assetTag: true, name: true } },
        user: { select: { name: true } },
        department: { select: { name: true } },
      },
    });

    const now = Date.now();
    return rows.map((r) => {
      const due = r.expectedReturnDate ?? r.allocatedAt;
      const days = Math.max(
        0,
        Math.floor((now - due.getTime()) / (24 * 60 * 60 * 1000)),
      );
      return {
        tag: r.asset.assetTag,
        holder: r.user?.name ?? r.department?.name ?? "Unknown",
        due: due.toISOString(),
        days,
      };
    });
  }

  async getRecentActivity() {
    const rows = await prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { actor: { select: { name: true } } },
    });

    return rows.map((r) => ({
      id: r.id,
      action: r.action,
      entity: r.entityType,
      actor: r.actor?.name ?? "System",
      timestamp: r.createdAt.toISOString(),
    }));
  }
}
