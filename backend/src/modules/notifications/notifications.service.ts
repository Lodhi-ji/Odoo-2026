import { prisma } from "../../config/db.js";
import { AppError } from "../../middleware/error.middleware.js";

export const notificationsService = {
  async list(userId: string, unreadOnly?: boolean) {
    return prisma.notification.findMany({
      where: {
        userId,
        ...(unreadOnly ? { isRead: false } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  },

  async markRead(id: string, userId: string) {
    const row = await prisma.notification.findUnique({ where: { id } });
    if (!row || row.userId !== userId) {
      throw new AppError(404, "Notification not found.");
    }
    return prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  },

  async markAllRead(userId: string) {
    const result = await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
    return { updated: result.count };
  },

  async activity() {
    return prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        actor: { select: { id: true, name: true, email: true } },
      },
    });
  },
};
