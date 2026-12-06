import "../config/loadEnv";
import connectDatabase from "../config/database";

/** Creates the tables (idempotent): Neon when DATABASE_URL is set, else local PGlite. */
connectDatabase()
    .then((target) => {
        console.log(`✅ Tablolar hazır (${target === "neon" ? "Neon" : "yerel PGlite"}).`);
        process.exit(0);
    })
    .catch((error) => {
        console.error("❌ Kurulum hatası:", error);
        process.exit(1);
    });
