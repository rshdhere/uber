import "dotenv/config";
import { z } from "zod";
import { readFileSync } from "node:fs";

function readSecrets(path: string) {
  try {
    const data = JSON.parse(readFileSync(path, "utf8"));
    return z
      .object({
        DATABASE_URL: z.string().min(1),
        BETTER_AUTH_SECRET: z.string().optional(),
        GOOGLE_CLIENT_SECRET: z.string().optional(),
        GITHUB_CLIENT_SECRET: z.string().optional(),
        RESEND_API_KEY: z.string().optional(),
      })
      .parse(data);
  } catch {
    throw new Error(
      "VAULT_SECRETS_FILE must point to a readable JSON object containing the required secret keys.",
    );
  }
}

const path = process.env.VAULT_SECRETS_FILE;
const source = path ? readSecrets(path) : process.env;
export const secrets = {
  DATABASE_URL: source.DATABASE_URL,
  BETTER_AUTH_SECRET: source.BETTER_AUTH_SECRET,
  GOOGLE_CLIENT_SECRET: source.GOOGLE_CLIENT_SECRET,
  GITHUB_CLIENT_SECRET: source.GITHUB_CLIENT_SECRET,
  RESEND_API_KEY: source.RESEND_API_KEY,
};
