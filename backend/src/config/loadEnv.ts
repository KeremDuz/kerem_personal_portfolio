import dotenv from "dotenv";
import path from "path";

// Load local defaults before modules read process.env, while preserving values
// injected by the deployment platform or test runner. On Cloudflare Workers,
// process.env is filled from the Worker's vars and secrets instead.
const onWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
if (!onWorkers) {
    dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
}
