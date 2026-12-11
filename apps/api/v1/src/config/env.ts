import { secrets } from "./secrets.ts";
import {
  authEnvironment,
  serverEnvironment,
} from "@/validations/environment.ts";

export const env = serverEnvironment.parse(process.env);
const result = authEnvironment.safeParse({ ...process.env, ...secrets });
export const authConfig = result.data;

if (!result.success) {
  const keys = result.error.issues
    .map((issue) => issue.path.join("."))
    .join(", ");
  const message = `Check API configuration for: ${keys}`;
  if (process.env.NODE_ENV !== "development") throw new Error(message);
  console.warn(`Auth unavailable. ${message}. Restart the API after setup.`);
}
