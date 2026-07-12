import { prisma } from "../../config/db.js";
import type { Prisma } from "@prisma/client";

type ActivityInput = {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  before?: Prisma.InputJsonValue;
  after?: Prisma.InputJsonValue;
};

/** Append-only — do not update/delete activity logs in app code. */
export async function writeActivityLog(input: ActivityInput) {
  return prisma.activityLog.create({
    data: {
      actorId: input.actorId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      before: input.before,
      after: input.after,
    },
  });
}
