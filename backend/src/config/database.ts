import fs from "node:fs";
import path from "node:path";
import { setQueryRunner, query } from "../db/client";
import { schemaStatements } from "../db/schema";

/**
 * Node only (the dev server, seed and import scripts; never the Worker).
 *
 * With DATABASE_URL set, queries go to Neon and this only makes sure the
 * tables exist. Without it, development runs on PGlite: real Postgres compiled
 * to WebAssembly, persisted to `backend/.pg-data`, so a fresh clone works with
 * no database server or cloud account.
 */
export const LOCAL_DATA_DIR = path.resolve(__dirname, "../../.pg-data");

export default async function connectDatabase(): Promise<"neon" | "local"> {
    if (!process.env.DATABASE_URL) {
        if (process.env.NODE_ENV === "production") {
            throw new Error("DATABASE_URL is required in production");
        }
        const { PGlite } = await import("@electric-sql/pglite");
        fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
        const db = new PGlite(LOCAL_DATA_DIR);
        setQueryRunner(async (text, params) => (await db.query(text, params)).rows as Record<string, unknown>[]);
    }

    for (const statement of schemaStatements) {
        await query(statement);
    }
    return process.env.DATABASE_URL ? "neon" : "local";
}
