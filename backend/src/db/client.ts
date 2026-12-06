import { neon } from "@neondatabase/serverless";

/**
 * One function every repository goes through: run a parameterised SQL
 * statement and get rows back.
 *
 * Production (Cloudflare Workers and Node alike) talks to Neon over HTTP, so
 * there is no connection to keep warm. Local development and tests can swap in
 * another driver (PGlite) with `setQueryRunner`.
 */
export type Row = Record<string, unknown>;
export type QueryRunner = (text: string, params?: unknown[]) => Promise<Row[]>;

let runner: QueryRunner | null = null;

export function setQueryRunner(next: QueryRunner): void {
    runner = next;
}

function neonRunner(): QueryRunner {
    const url = process.env.DATABASE_URL;
    if (!url) {
        throw new Error("DATABASE_URL is not set");
    }
    const sql = neon(url);
    return (text, params = []) => sql.query(text, params) as Promise<Row[]>;
}

export function query<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T[]> {
    runner ??= neonRunner();
    return runner(text, params) as Promise<T[]>;
}
