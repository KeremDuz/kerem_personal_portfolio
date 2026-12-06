import { httpServerHandler } from "cloudflare:node";

/**
 * Cloudflare Workers entry point. The Express app runs unchanged through the
 * Workers Node.js HTTP compatibility layer; the database is Neon over HTTP, so
 * there is no connection to hold open between requests.
 */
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

export default {
    async fetch(request: Request, env: unknown, ctx: ExecutionContext): Promise<Response> {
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
} satisfies ExportedHandler;
