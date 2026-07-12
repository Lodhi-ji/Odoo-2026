import { prisma } from "../../config/db.js";
import { sendEmail, notificationEmail } from "../email/index.js";

type NotifyInput = {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  /** Set false to skip email (in-app only). Default true. */
  email?: boolean;
};

export async function emitNotification(input: NotifyInput) {
  const { email: sendMail = true, ...data } = input;

  const notification = await prisma.notification.create({ data });

  if (sendMail) {
    const user = await prisma.user.findUnique({
      where: { id: input.userId },
      select: { email: true, isActive: true },
    });

    if (user?.email && user.isActive) {
      const template = notificationEmail(input.title, input.message, input.link);
      // Fire-and-forget — don't block the request on email delivery
      void sendEmail({ to: user.email, ...template });
    }
  }

  return notification;
}
