import { secrets } from "./secrets.ts";
import { databaseEnvironment } from "@/validations/environment.ts";

export const { DATABASE_URL: connectionString } =
  databaseEnvironment.parse(secrets);
