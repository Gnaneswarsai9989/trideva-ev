import express from "express";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { UPLOAD_DIR } from "./middleware/upload.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { createSeo } from "./seo.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIST = path.resolve(__dirname, "../../frontend/dist");

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
      contentSecurityPolicy: false, // the SPA embeds Google Maps + videos; tune per deployment
    })
  );
  app.use(
    cors({
      origin: (origin, cb) =>
        !origin || env.clientUrls.includes(origin) ? cb(null, true) : cb(null, false),
      credentials: true,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false }));
  app.use(cookieParser());
  if (!env.isProd) app.use(morgan("dev"));

  app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "30d", immutable: true }));
  app.use("/api", routes);
  app.use("/api", notFound);

  // In production, serve the built React app from the same origin.
  if (env.isProd && fs.existsSync(CLIENT_DIST)) {
    const seo = createSeo(CLIENT_DIST);
    app.get("/robots.txt", seo.robots);
    app.get("/sitemap.xml", seo.sitemap);
    app.get("/llms.txt", seo.llms);
    // Vite gives built files content hashes, so they can be cached for a year.
    app.use("/assets", express.static(path.join(CLIENT_DIST, "assets"), { maxAge: "365d", immutable: true, fallthrough: false }));
    app.use(express.static(CLIENT_DIST, { maxAge: "7d", index: false }));
    app.get(/^\/(?!api|uploads).*/, seo.html);
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
