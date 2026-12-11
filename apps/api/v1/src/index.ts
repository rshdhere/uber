import { telemetry } from "@/lib/telemetry.ts";
import { authConfig, env } from "@/config/env.ts";

// Register telemetry before loading middleware that creates instruments.
const { createApp } = await import("./app.ts");
const pool = authConfig
  ? (await import("@/drizzle/src/client.ts")).pool
  : undefined;
const server = createApp().listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT}`);
});

let shuttingDown = false;
const shutdown = (signal: NodeJS.Signals): void => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received, shutting down`);

  const forceExit = setTimeout(() => {
    console.error("Shutdown timed out, exiting");
    process.exit(1);
  }, env.SHUTDOWN_TIMEOUT_MS);
  forceExit.unref();

  server.close(async (error) => {
    if (error) console.error("Error closing server", error);
    const results = await Promise.allSettled([
      pool?.end(),
      telemetry?.shutdown(),
    ]);
    for (const result of results) {
      if (result.status === "rejected")
        console.error("Shutdown cleanup failed", result.reason);
    }
    process.exit(
      error || results.some((result) => result.status === "rejected") ? 1 : 0,
    );
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
