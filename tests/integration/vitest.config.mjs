import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const api = (path) =>
  fileURLToPath(new URL("../../apps/api/v1/" + path, import.meta.url));

export default defineConfig({
  resolve: { alias: { "@/drizzle": api("drizzle"), "@": api("src") } },
  test: {
    include: ["tests/integration/**/*.test.mjs"],
    maxWorkers: 1,
    env: {
      NODE_ENV: "test",
      VAULT_SECRETS_FILE: "",
      DATABASE_URL: "postgres://unused:unused@127.0.0.1:1/test",
      BETTER_AUTH_URL: "http://localhost:3000",
      BETTER_AUTH_SECRET: "integration-only-secret-for-isolated-auth-checks",
      RESEND_API_KEY: "unused",
      RESEND_FROM_EMAIL: "auth@example.test",
    },
  },
});
