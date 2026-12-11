import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { connectionString } from "@/config/database.ts";

export const pool = new Pool({ connectionString });
export const db = drizzle({ client: pool });
