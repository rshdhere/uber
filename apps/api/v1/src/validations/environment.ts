import { z } from "zod";

export const databaseEnvironment = z.object({
  DATABASE_URL: z.string().min(1),
});

export const serverEnvironment = z.object({
  SHUTDOWN_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(1)
    .max(2147483647)
    .default(10000),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
});

export const authEnvironment = databaseEnvironment.extend({
  BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
  BETTER_AUTH_SECRET: z.string().min(32),
  RESEND_API_KEY: z.string().min(1),
  GOOGLE_CLIENT_ID: z.string().trim().optional(),
  GOOGLE_CLIENT_SECRET: z.string().trim().optional(),
  GITHUB_CLIENT_ID: z.string().trim().optional(),
  GITHUB_CLIENT_SECRET: z.string().trim().optional(),
  RESEND_FROM_EMAIL: z.string().trim().min(1),
});
