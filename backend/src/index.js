import { env } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { createApp } from "./app.js";
import { ensureAdmin } from "./utils/seed.js";

async function start() {
  await connectDB();
  await ensureAdmin();
  const app = createApp();
  const server = app.listen(env.port, () =>
    console.log(`✔ API running on http://localhost:${env.port} (${env.nodeEnv})`)
  );

  const shutdown = (signal) => {
    console.log(`\n${signal} received, shutting down…`);
    server.close(async () => {
      await disconnectDB().catch(() => {});
      process.exit(0);
    });
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch((err) => {
  console.error("✖ Failed to start server:", err.message);
  process.exit(1);
});
