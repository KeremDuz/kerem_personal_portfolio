import { randomBytes } from "node:crypto";
import { query, type Row } from "./client";

/**
 * A small table gateway: the handful of operations the controllers used from
 * Mongoose (list, find, create, update, delete), written as plain SQL.
 *
 * `columns` lists what callers may write. "json" columns are stored as jsonb
 * and have to be serialised explicitly, because the driver would otherwise
 * turn a JS array into a Postgres array.
 */
export type ColumnKind = "value" | "json";

export interface TableDefinition {
    table: string;
    columns: Record<string, ColumnKind>;
    /** Maintain createdAt/updatedAt. */
    timestamps: boolean;
    /** ORDER BY clause used by `list`. */
    orderBy: string;
}

/** What the API returns for a row: the Mongo-compatible `_id` instead of `id`. */
export type Document<T> = T & { _id: string };

export function newId(): string {
    return randomBytes(12).toString("hex");
}

const quote = (column: string) => `"${column.replace(/"/g, '""')}"`;

export function toDocument<T>(row: Row): Document<T> {
    const { id, ...rest } = row;
    return { _id: id as string, ...rest } as Document<T>;
}

export function createRepository<T extends object>(definition: TableDefinition) {
    const { table, columns, timestamps, orderBy } = definition;

    /** Keep only known columns, serialise json ones, and give each a placeholder. */
    function assignments(data: Partial<T>, startAt: number) {
        const names: string[] = [];
        const placeholders: string[] = [];
        const values: unknown[] = [];
        for (const [name, kind] of Object.entries(columns)) {
            const value = (data as Record<string, unknown>)[name];
            if (value === undefined) continue;
            names.push(quote(name));
            values.push(kind === "json" ? JSON.stringify(value) : value);
            placeholders.push(`$${startAt + values.length - 1}${kind === "json" ? "::jsonb" : ""}`);
        }
        return { names, placeholders, values };
    }

    return {
        async list(options: { activeOnly?: boolean } = {}): Promise<Document<T>[]> {
            const where = options.activeOnly ? `WHERE "isActive" = true` : "";
            const rows = await query(`SELECT * FROM ${table} ${where} ORDER BY ${orderBy}`);
            return rows.map((row) => toDocument<T>(row));
        },

        async findById(id: string): Promise<Document<T> | null> {
            const rows = await query(`SELECT * FROM ${table} WHERE id = $1`, [id]);
            return rows[0] ? toDocument<T>(rows[0]) : null;
        },

        async findOne(where: Partial<T> = {}): Promise<Document<T> | null> {
            const entries = Object.entries(where).filter(([name]) => name in columns);
            const clause = entries.length
                ? `WHERE ${entries.map(([name], index) => `${quote(name)} = $${index + 1}`).join(" AND ")}`
                : "";
            const rows = await query(
                `SELECT * FROM ${table} ${clause} ORDER BY ${orderBy} LIMIT 1`,
                entries.map(([, value]) => value)
            );
            return rows[0] ? toDocument<T>(rows[0]) : null;
        },

        async create(data: Partial<T>): Promise<Document<T>> {
            const { names, placeholders, values } = assignments(data, 2);
            const rows = await query(
                `INSERT INTO ${table} (id, ${names.join(", ")}) VALUES ($1, ${placeholders.join(", ")}) RETURNING *`,
                [newId(), ...values]
            );
            return toDocument<T>(rows[0]);
        },

        async update(id: string, data: Partial<T>): Promise<Document<T> | null> {
            const { names, placeholders, values } = assignments(data, 2);
            const sets = names.map((name, index) => `${name} = ${placeholders[index]}`);
            if (timestamps) sets.push(`"updatedAt" = now()`);
            if (sets.length === 0) return this.findById(id);
            const rows = await query(
                `UPDATE ${table} SET ${sets.join(", ")} WHERE id = $1 RETURNING *`,
                [id, ...values]
            );
            return rows[0] ? toDocument<T>(rows[0]) : null;
        },

        async remove(id: string): Promise<boolean> {
            const rows = await query(`DELETE FROM ${table} WHERE id = $1 RETURNING id`, [id]);
            return rows.length > 0;
        },
    };
}
