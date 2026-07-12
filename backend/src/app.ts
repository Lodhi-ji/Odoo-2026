import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { organizationRouter } from "./modules/organization/organization.routes.js";
import { assetsRouter } from "./modules/assets/assets.routes.js";
import { allocationRouter } from "./modules/allocation/allocation.routes.js";
import { bookingsRouter } from "./modules/bookings/bookings.routes.js";
import { maintenanceRouter } from "./modules/maintenance/maintenance.routes.js";
import { auditRouter } from "./modules/audit/audit.routes.js";
import { reportsRouter } from "./modules/reports/reports.routes.js";
import { notificationsRouter } from "./modules/notifications/notifications.routes.js";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.frontendUrl,
      credentials: true,
    }),
  );
  app.use(morgan(env.nodeEnv === "development" ? "dev" : "combined"));
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      service: "assetflow-backend",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api", (_req, res) => {
    res.json({
      service: "assetflow-backend",
      docs: "See API_ENDPOINTS.md and TEAM.md in repo root",
      modules: [
        "/api/auth",
        "/api/organization",
        "/api/assets",
        "/api/allocations",
        "/api/bookings",
        "/api/maintenance",
        "/api/audits",
        "/api/reports",
        "/api/notifications",
      ],
    });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/organization", organizationRouter);
  app.use("/api/assets", assetsRouter);
  app.use("/api/allocations", allocationRouter);
  app.use("/api/bookings", bookingsRouter);
  app.use("/api/maintenance", maintenanceRouter);
  app.use("/api/audits", auditRouter);
  app.use("/api/reports", reportsRouter);
  app.use("/api/notifications", notificationsRouter);
  app.use("/api/dashboard", dashboardRouter);

  app.use(errorHandler);
  return app;
}
