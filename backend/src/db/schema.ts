/**
 * PostgreSQL schema (Neon). Column names are the API's own field names
 * (quoted camelCase), so rows go to the client without renaming. Primary keys
 * are 24-character hex strings: rows moved over from MongoDB keep their old
 * ObjectId, and new rows get an id of the same shape, so the frontend and
 * admin panel see no difference.
 *
 * Every statement is idempotent; `npm run db:setup` and the MongoDB import
 * both run it.
 */
export const schemaSql = `
CREATE TABLE IF NOT EXISTS about (
    id text PRIMARY KEY,
    "terminal_title" text NOT NULL,
    "p1_1" text NOT NULL,
    "p1_2" text NOT NULL,
    "p1_3" text NOT NULL,
    "p2" text NOT NULL,
    "p3" text NOT NULL,
    "focusLabel" text NOT NULL,
    "focusValue" text NOT NULL,
    "expertiseLabel" text NOT NULL,
    "expertiseValue" text NOT NULL,
    "locationLabel" text NOT NULL,
    "locationValue" text NOT NULL,
    "fuelLabel" text NOT NULL,
    "fuelValue" text NOT NULL,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blogs (
    id text PRIMARY KEY,
    "title" text NOT NULL,
    "excerpt" text NOT NULL,
    "content" text NOT NULL DEFAULT '',
    "date" text NOT NULL,
    "category" text NOT NULL,
    "readTime" text NOT NULL,
    "tags" text[] NOT NULL DEFAULT '{}',
    "link" text NOT NULL DEFAULT '#',
    "isActive" boolean NOT NULL DEFAULT true,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS certificates (
    id text PRIMARY KEY,
    "title" text NOT NULL,
    "issuer" text NOT NULL,
    "date" text NOT NULL,
    "color" text NOT NULL DEFAULT '#22c55e',
    "icon" text NOT NULL DEFAULT 'award',
    "image" text,
    "link" text,
    "order" integer NOT NULL DEFAULT 0,
    "isActive" boolean NOT NULL DEFAULT true,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS projects (
    id text PRIMARY KEY,
    "title" text NOT NULL,
    "description" text NOT NULL,
    "tags" text[] NOT NULL DEFAULT '{}',
    "icon" text NOT NULL DEFAULT 'code',
    "link" text NOT NULL DEFAULT '#',
    "order" integer NOT NULL DEFAULT 0,
    "isActive" boolean NOT NULL DEFAULT true,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS timelines (
    id text PRIMARY KEY,
    "year" text NOT NULL,
    "title" text NOT NULL,
    "subtitle" text NOT NULL,
    "description" text NOT NULL,
    "type" text NOT NULL DEFAULT 'education',
    "tags" text[] NOT NULL DEFAULT '{}',
    "order" integer NOT NULL DEFAULT 0,
    "isActive" boolean NOT NULL DEFAULT true,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS travels (
    id text PRIMARY KEY,
    "lat" double precision NOT NULL,
    "lng" double precision NOT NULL,
    "label" text NOT NULL,
    "country" text NOT NULL,
    "description" text NOT NULL,
    "image" text NOT NULL,
    "color" text NOT NULL DEFAULT '#ef4444',
    "media" jsonb NOT NULL DEFAULT '[]',
    "order" integer NOT NULL DEFAULT 0,
    "isActive" boolean NOT NULL DEFAULT true,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY,
    "username" text NOT NULL UNIQUE,
    "password" text NOT NULL,
    "role" text NOT NULL DEFAULT 'admin',
    "lastLogin" timestamptz,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS visitors (
    id text PRIMARY KEY,
    "ip" text NOT NULL,
    "country" text,
    "city" text,
    "browser" text NOT NULL DEFAULT 'Unknown',
    "os" text NOT NULL DEFAULT 'Unknown',
    "device" text NOT NULL DEFAULT 'Unknown',
    "page" text NOT NULL,
    "action" text NOT NULL DEFAULT 'page_view',
    "details" text NOT NULL DEFAULT 'Home',
    "referrer" text,
    "userAgent" text,
    "visitedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS visitors_visited_at_idx ON visitors ("visitedAt" DESC);
CREATE INDEX IF NOT EXISTS visitors_ip_visited_at_idx ON visitors ("ip", "visitedAt" DESC);
`;

/** The statements one by one, for drivers that take a single statement per call. */
export const schemaStatements = schemaSql
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
