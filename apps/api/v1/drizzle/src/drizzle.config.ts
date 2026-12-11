import { defineConfig } from "drizzle-kit";
import { secrets } from "../../src/config/secrets.ts";

export default defineConfig({
  out: "./v1/drizzle/migrations",
  schema: "./v1/drizzle/schema/**/*.ts",
  dialect: "postgresql",
  dbCredentials: { url: secrets.DATABASE_URL ?? "" },
});
