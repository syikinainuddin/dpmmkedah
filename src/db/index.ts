import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as coreSchema from "./schema";
import * as ecosystemSchema from "./schema-ecosystem";

const sql = neon(process.env.DATABASE_URL!);

export const db = drizzle(sql, {
  schema: {
    ...coreSchema,
    ...ecosystemSchema,
  },
});

export * from "./schema";
export * from "./schema-ecosystem";
