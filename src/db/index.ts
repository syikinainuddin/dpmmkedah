import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as coreSchema from "./schema";
import * as ecosystemSchema from "./schema-ecosystem";

export function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }
  return neon(process.env.DATABASE_URL);
}

export function getDb() {
  return drizzle(getSql(), {
    schema: {
      ...coreSchema,
      ...ecosystemSchema,
    },
  });
}

export const db = getDb;

export * from "./schema";
export * from "./schema-ecosystem";
