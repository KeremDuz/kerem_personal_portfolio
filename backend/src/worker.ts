import { httpServerHandler } from "cloudflare:node";
import { MEDIA_ROUTE, SERVED_PREFIXES, setMediaBucket } from "./storage/media";

/**
 * Cloudflare Workers entry point. The Express app runs unchanged through the
 * Workers Node.js HTTP compatibility layer; the database is Neon over HTTP, so
 * there is no connection to hold open between requests. Uploaded media is
 * served straight from R2 here, without going through Express.
 */
interface Env {
    MEDIA: R2Bucket;
}

const PORT = 8080;
const server = httpServerHandler({ port: PORT });

// Workers forbid timers and random values at global scope, and Express and its
// middleware touch both while loading, so the app is imported on the first
// request instead.
let started: Promise<void> | null = null;
function start(): Promise<void> {
    started ??= import("./app").then(
        ({ default: app }) => new Promise<void>((resolve) => {
            app.listen(PORT, () => resolve());
        })
    );
    return started;
}

/** GET/HEAD /api/media/<key>: the file from R2, with range requests for video. */
async function serveMedia(request: Request, env: Env, ctx: ExecutionContext, key: string): Promise<Response> {
    if (!SERVED_PREFIXES.some((prefix) => key.startsWith(prefix)) || key.includes("..")) {
        return new Response("Not found", { status: 404 });
    }

    const cache = caches.default;
    const cacheable = request.method === "GET" && !request.headers.has("range");
    if (cacheable) {
        const cached = await cache.match(request);
        if (cached) return cached;
    }

    const object = await env.MEDIA.get(key, { range: request.headers, onlyIf: request.headers });
    if (!object) return new Response("Not found", { status: 404 });

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    headers.set("accept-ranges", "bytes");
    headers.set("cache-control", "public, max-age=31536000, immutable");

    if (!("body" in object) || !object.body) {
        return new Response(null, { status: 304, headers });
    }

    const range = object.range as { offset?: number; length?: number; suffix?: number } | undefined;
    if (range && request.headers.has("range")) {
        const offset = range.suffix !== undefined ? object.size - range.suffix : range.offset ?? 0;
        const length = range.suffix ?? range.length ?? object.size - offset;
        headers.set("content-range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
        headers.set("content-length", String(length));
        return new Response(request.method === "HEAD" ? null : object.body, { status: 206, headers });
    }

    headers.set("content-length", String(object.size));
    const response = new Response(request.method === "HEAD" ? null : object.body, { headers });
    if (cacheable) ctx.waitUntil(cache.put(request, response.clone()));
    return response;
}

export default {
    async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
        const { pathname } = new URL(request.url);
        if ((request.method === "GET" || request.method === "HEAD") && pathname.startsWith(MEDIA_ROUTE)) {
            const key = pathname.slice(MEDIA_ROUTE.length).split("/").map(decodeURIComponent).join("/");
            return serveMedia(request, env, ctx, key);
        }

        setMediaBucket(env.MEDIA);
        await start();

        // Express derives req.ip (hashed for analytics, used by rate limiting)
        // from X-Forwarded-For.
        const headers = new Headers(request.headers);
        const clientIp = request.headers.get("cf-connecting-ip");
        if (clientIp && !headers.has("x-forwarded-for")) {
            headers.set("x-forwarded-for", clientIp);
        }

        return server.fetch!(new Request(request, { headers }) as never, env as never, ctx as never);
    },
} satisfies ExportedHandler<Env>;
