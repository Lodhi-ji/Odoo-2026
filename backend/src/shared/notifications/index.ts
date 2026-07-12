import { prisma } from "../../config/db.js";

type NotifyInput = {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
};

export async function emitNotification(input: NotifyInput) {
  return prisma.notification.create({ data: input });
}
