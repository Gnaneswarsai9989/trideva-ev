import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { env } from "./env.js";

const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.data/db");
let embedded = null;

/**
 * Starts a local MongoDB that stores data in backend/.data/db.
 * Lets you run the backend without installing MongoDB (USE_LOCAL_DB=true).
 */
async function startEmbeddedMongo() {
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  fs.mkdirSync(DATA_DIR, { recursive: true });
  embedded = await MongoMemoryServer.create({
    instance: { dbPath: DATA_DIR, storageEngine: "wiredTiger", port: env.localDbPort },
  });
  console.log(`✔ Built-in MongoDB started (data saved in backend/.data/db)`);
  return embedded.getUri("trideva-ev");
}

export async function connectDB(uri = env.mongoUri) {
  mongoose.set("strictQuery", true);
  const target = env.useLocalDb ? await startEmbeddedMongo() : uri;
  // With the built-in DB, wait for each write to hit the on-disk journal so data
  // survives the process being stopped abruptly (e.g. nodemon restarts, Ctrl+C).
  await mongoose.connect(target, env.useLocalDb ? { writeConcern: { w: 1, journal: true } } : {});
  console.log(`✔ MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

/** For one-off scripts: reuse the built-in MongoDB if the dev server already has it open. */
export async function connectForScript() {
  if (env.useLocalDb) {
    try {
      await mongoose.connect(`mongodb://127.0.0.1:${env.localDbPort}/trideva-ev`, {
        serverSelectionTimeoutMS: 2000,
        writeConcern: { w: 1, journal: true },
      });
      return;
    } catch {
      await mongoose.disconnect();
    }
  }
  await connectDB();
}

export async function disconnectDB() {
  if (embedded) await mongoose.connection.db?.admin().command({ fsync: 1 }).catch(() => {});
  await mongoose.disconnect();
  if (embedded) await embedded.stop({ doCleanup: false });
}
