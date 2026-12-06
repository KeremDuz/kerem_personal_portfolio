/**
 * One-off copy of every MongoDB collection into Neon Postgres.
 *
 *   npm run db:import
 *
 * Reads MONGODB_URI (the old Atlas database) and DATABASE_URL (Neon) from the
 * repository's `.env` or `backend/.env`. Creates the tables if needed, copies
 * documents in batches and keeps each document's ObjectId as its id, so links
 * and admin edits keep working. Safe to run again: rows that already exist
 * are skipped. Ends by printing MongoDB and Neon counts side by side.
 */
import path from "node:path";
import dotenv from "dotenv";
import mongoose, { Types } from "mongoose";

dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

import connectDatabase from "../config/database";
import { query } from "../db/client";

const BATCH_SIZE = 500;

/** Mongo collection → Postgres table, plus the defaults Mongoose applied on read. */
const plan: { collection: string; table: string; defaults: Record<string, unknown> }[] = [
    { collection: "abouts", table: "about", defaults: {} },
    { collection: "blogs", table: "blogs", defaults: { content: "", tags: [], link: "#", isActive: true } },
    { collection: "certificates", table: "certificates", defaults: { color: "#22c55e", icon: "award", order: 0, isActive: true } },
    { collection: "projects", table: "projects", defaults: { tags: [], icon: "code", link: "#", order: 0, isActive: true } },
    { collection: "timelines", table: "timelines", defaults: { type: "education", tags: [], order: 0, isActive: true } },
    { collection: "travels", table: "travels", defaults: { color: "#ef4444", media: [], order: 0, isActive: true } },
    { collection: "users", table: "users", defaults: { role: "admin" } },
    {
        collection: "visitors",
        table: "visitors",
        defaults: { browser: "Unknown", os: "Unknown", device: "Unknown", action: "page_view", details: "Home" },
    },
];

type MongoDocument = Record<string, unknown> & { _id: unknown };

function plain(value: unknown): unknown {
    if (value instanceof Types.ObjectId) return value.toHexString();
    if (value instanceof Date) return value.toISOString();
    if (Array.isArray(value)) return value.map(plain);
    if (value && typeof value === "object") {
        return Object.fromEntries(
            Object.entries(value).filter(([key]) => key !== "_id").map(([key, inner]) => [key, plain(inner)])
        );
    }
    return value;
}

/** Shape one document as a row: only the table's columns, defaults filled in. */
function toRow(document: MongoDocument, columns: string[], defaults: Record<string, unknown>) {
    const id = document._id instanceof Types.ObjectId ? document._id : null;
    const createdFallback = id ? id.getTimestamp().toISOString() : new Date().toISOString();
    const row: Record<string, unknown> = { id: id ? id.toHexString() : String(document._id) };

    for (const column of columns) {
        if (column === "id") continue;
        let value = plain(document[column]);
        if (value === undefined || value === null) value = defaults[column];
        if ((value === undefined || value === null) && ["createdAt", "updatedAt", "visitedAt"].includes(column)) {
            value = createdFallback;
        }
        if (value !== undefined) row[column] = value;
    }
    return row;
}

async function tableColumns(table: string): Promise<string[]> {
    const rows = await query<{ column_name: string }>(
        `SELECT column_name FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position`,
        [table]
    );
    return rows.map((row) => row.column_name);
}

async function tableCount(table: string): Promise<number> {
    const [row] = await query<{ count: number }>(`SELECT count(*)::int AS count FROM ${table}`);
    return row.count;
}

async function main() {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) throw new Error("MONGODB_URI .env dosyasında yok (eski MongoDB Atlas adresi).");
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL .env dosyasında yok (Neon adresi).");

    await connectDatabase();
    console.log("✅ Neon hazır, tablolar oluşturuldu.");

    if (mongoUri.includes("<db_password>")) {
        throw new Error("MONGODB_URI içinde hâlâ <db_password> yazıyor; yerine veritabanı kullanıcısının şifresini koy.");
    }
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15_000 });
    const client = mongoose.connection.getClient();
    if (!mongoose.connection.db) throw new Error("MongoDB bağlantısı açılamadı.");
    let db = client.db(mongoose.connection.db.databaseName);

    // The Atlas "Drivers" string often has no database name, which lands on an
    // empty default. Find the database that actually holds the site's data.
    const wanted = new Set(plan.map((step) => step.collection));
    const hasSiteData = async (name: string) =>
        (await client.db(name).listCollections().toArray()).some((collection) => wanted.has(collection.name));
    if (!(await hasSiteData(db.databaseName))) {
        const { databases } = await client.db().admin().listDatabases();
        for (const { name } of databases) {
            if (!["admin", "local", "config"].includes(name) && (await hasSiteData(name))) {
                db = client.db(name);
                break;
            }
        }
    }
    console.log(`✅ MongoDB'ye bağlanıldı (veritabanı: ${db.databaseName}).\n`);

    const summary: { tablo: string; mongodb: number; neon: number }[] = [];

    for (const { collection, table, defaults } of plan) {
        const documents = (await db.collection(collection).find().toArray()) as MongoDocument[];
        const columns = await tableColumns(table);
        const rows = documents.map((document) => toRow(document, columns, defaults));
        const columnList = columns.map((column) => `"${column}"`).join(", ");

        for (let start = 0; start < rows.length; start += BATCH_SIZE) {
            const batch = rows.slice(start, start + BATCH_SIZE);
            await query(
                `INSERT INTO ${table} (${columnList})
                 SELECT ${columnList} FROM json_populate_recordset(NULL::${table}, $1::json)
                 ON CONFLICT (id) DO NOTHING`,
                [JSON.stringify(batch)]
            );
        }

        const neonCount = await tableCount(table);
        summary.push({ tablo: table, mongodb: documents.length, neon: neonCount });
        console.log(`${neonCount >= documents.length ? "✅" : "⚠️ "} ${table}: MongoDB ${documents.length} → Neon ${neonCount}`);
    }

    console.log();
    console.table(summary);
    await mongoose.disconnect();
}

main()
    .then(() => process.exit(0))
    .catch(async (error) => {
        console.error("❌ Aktarım hatası:", error instanceof Error ? error.message : error);
        await mongoose.disconnect().catch(() => undefined);
        process.exit(1);
    });
