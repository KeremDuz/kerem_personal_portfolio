import { query } from "../db/client";
import { newId, toDocument, type Document } from "../db/repository";

export interface IVisitor {
    ip: string;
    country?: string | null;
    city?: string | null;
    browser: string;
    os: string;
    device: string;
    page: string;
    action: string;
    details: string;
    referrer?: string | null;
    userAgent?: string | null;
    visitedAt: Date;
}

/** Analytics events. These need grouping queries, so they get their own SQL. */
const Visitor = {
    async hasRecent(ip: string, action: string, details: string, since: Date): Promise<boolean> {
        const rows = await query(
            `SELECT 1 FROM visitors WHERE "ip" = $1 AND "action" = $2 AND "details" = $3 AND "visitedAt" >= $4 LIMIT 1`,
            [ip, action, details, since]
        );
        return rows.length > 0;
    },

    async create(visit: Omit<IVisitor, "visitedAt">): Promise<void> {
        await query(
            `INSERT INTO visitors (id, "ip", "browser", "os", "device", "page", "action", "details", "referrer", "userAgent")
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [newId(), visit.ip, visit.browser, visit.os, visit.device, visit.page, visit.action,
                visit.details, visit.referrer ?? null, visit.userAgent ?? null]
        );
    },

    /** One entry per visitor (hashed IP), newest first, with their actions. */
    async groupedByIp(limit: number, offset: number) {
        return query(
            `SELECT "ip",
                    max("visitedAt") AS "visitedAt",
                    (array_agg("browser" ORDER BY "visitedAt" DESC))[1] AS "browser",
                    (array_agg("os" ORDER BY "visitedAt" DESC))[1] AS "os",
                    (array_agg("device" ORDER BY "visitedAt" DESC))[1] AS "device",
                    (array_agg("country" ORDER BY "visitedAt" DESC))[1] AS "country",
                    json_agg(json_build_object('page', "page", 'visitedAt', "visitedAt") ORDER BY "visitedAt" DESC) AS "actions"
             FROM visitors
             GROUP BY "ip"
             ORDER BY max("visitedAt") DESC
             LIMIT $1 OFFSET $2`,
            [limit, offset]
        );
    },

    async countUniqueIps(): Promise<number> {
        const [row] = await query<{ count: number }>(`SELECT count(DISTINCT "ip")::int AS count FROM visitors`);
        return row.count;
    },

    async count(since?: Date): Promise<number> {
        const [row] = since
            ? await query<{ count: number }>(`SELECT count(*)::int AS count FROM visitors WHERE "visitedAt" >= $1`, [since])
            : await query<{ count: number }>(`SELECT count(*)::int AS count FROM visitors`);
        return row.count;
    },

    async recent(limit: number): Promise<Document<IVisitor>[]> {
        const rows = await query(`SELECT * FROM visitors ORDER BY "visitedAt" DESC LIMIT $1`, [limit]);
        return rows.map((row) => toDocument<IVisitor>(row));
    },

    async topPages(limit: number) {
        return query<{ page: string; count: number }>(
            `SELECT "page", count(*)::int AS count FROM visitors GROUP BY "page" ORDER BY count DESC LIMIT $1`,
            [limit]
        );
    },

    async topCountries(limit: number) {
        return query<{ country: string; count: number }>(
            `SELECT "country", count(*)::int AS count FROM visitors WHERE "country" IS NOT NULL
             GROUP BY "country" ORDER BY count DESC LIMIT $1`,
            [limit]
        );
    },

    async deleteOlderThan(cutoff: Date): Promise<number> {
        const [row] = await query<{ count: number }>(
            `WITH deleted AS (DELETE FROM visitors WHERE "visitedAt" < $1 RETURNING 1)
             SELECT count(*)::int AS count FROM deleted`,
            [cutoff]
        );
        return row.count;
    },
};

export default Visitor;
