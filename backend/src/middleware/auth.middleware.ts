import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/db.js";
import { AppError } from "./error.middleware.js";
import type { Role } from "../config/constants.js";

export type AuthUser = {
  id: string;
  email: string;
  role: Role;
  departmentId?: string | null;
  name: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

type JwtPayload = {
  id?: string;
  email?: string;
  role?: string;
  name?: string;
  departmentId?: string | null;
};

async function resolveAuthUser(payload: JwtPayload): Promise<AuthUser | null> {
  if (payload.id) {
    const byId = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        email: true,
        role: true,
        name: true,
        departmentId: true,
        isActive: true,
      },
    });
    if (byId?.isActive) {
      return {
        id: byId.id,
        email: byId.email,
        role: byId.role as Role,
        name: byId.name,
        departmentId: byId.departmentId,
      };
    }
  }

  // After a DB reseed, JWT may still have a stale id but a valid email
  if (payload.email) {
    const byEmail = await prisma.user.findUnique({
      where: { email: payload.email },
      select: {
        id: true,
        email: true,
        role: true,
        name: true,
        departmentId: true,
        isActive: true,
      },
    });
    if (byEmail?.isActive) {
      return {
        id: byEmail.id,
        email: byEmail.email,
        role: byEmail.role as Role,
        name: byEmail.name,
        departmentId: byEmail.departmentId,
      };
    }
  }

  return null;
}

export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication required"));
  }

  void (async () => {
    try {
      const token = header.slice(7);
      const payload = jwt.verify(token, env.jwtSecret) as JwtPayload;
      const user = await resolveAuthUser(payload);
      if (!user) {
        return next(
          new AppError(401, "Session expired. Please sign in again."),
        );
      }
      req.user = user;
      next();
    } catch {
      next(new AppError(401, "Invalid or expired token"));
    }
  })();
}

export function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return next();
  void (async () => {
    try {
      const token = header.slice(7);
      const payload = jwt.verify(token, env.jwtSecret) as JwtPayload;
      const user = await resolveAuthUser(payload);
      if (user) req.user = user;
    } catch {
      // ignore
    }
    next();
  })();
}
