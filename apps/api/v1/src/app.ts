import express from "express";
import { authConfig } from "@/config/env.ts";
import { observeRequest } from "@/middleware/request-telemetry.middleware.ts";

const routes = authConfig
  ? (await import("./modules/auth/auth.routes.ts")).authRoutes
  : undefined;

export function createApp(): express.Express {
  const app = express();
  app.use(observeRequest);
  if (routes) app.use(routes);
  else
    app.all(
      ["/login", "/signup", "/api/auth", "/api/auth/*splat"],
      (_req, res) => {
        res.status(503).json({
          message: "Authentication is unavailable until the API is configured.",
        });
      },
    );
  return app;
}
