/**
 * Moves every photo the database points at in backend/uploads to Cloudinary and
 * rewrites the links, then uploads the brand film videos and the fixed website images
 * (catalogue photos, logos, share image) that the frontend links to by name.
 *
 *   npm run migrate:cloudinary -- --dry-run   (show what would change)
 *   npm run migrate:cloudinary
 *
 * Safe to run again: files already on Cloudinary are reused, not uploaded twice.
 * Local files are not deleted (the seed scripts still use them).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "../config/env.js";
import { connectForScript, disconnectDB } from "../config/db.js";
import { Product } from "../models/Product.js";
import { getSettings, Setting } from "../models/Setting.js";
import { CONTENT } from "../models/content.js";
import { UPLOAD_DIR, VIDEO_EXT } from "../middleware/upload.js";
import { cloudinary, FOLDER } from "./images.js";

const dryRun = process.argv.includes("--dry-run");
const ASSETS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../frontend/src/assets");
const PUBLIC = path.resolve(ASSETS, "../../public");
const FILMS = { filmPreview: "trideva2.mp4", filmVideo: "TRIDEVA.mp4" };
// Fixed images the frontend links to as trideva-ev/site/<name> (see cdnImage() in frontend/src/lib/api.ts).
const SITE_IMAGES = {
  "logo-96": path.join(ASSETS, "logo-96.webp"),
  "ev-logo": path.join(ASSETS, "ev-logo-removebg-preview.png"),
  "ai-bike": path.join(ASSETS, "AI Bike.png"),
  "og-image": path.join(PUBLIC, "og-image.jpg"),
};
const isLocal = (url) => typeof url === "string" && url.startsWith("/uploads/");
const VIDEO_EXTS = new Set(Object.values(VIDEO_EXT));

/** Uploads a file once; public_id mirrors its path so re-runs find the same file. */
async function push(file, publicId) {
  const ext = path.extname(file).toLowerCase();
  const resource_type = VIDEO_EXTS.has(ext) ? "video" : "image";
  if (dryRun) return `(cloudinary) ${FOLDER}/${publicId}${ext}`;
  const res = await cloudinary.uploader.upload(file, {
    folder: FOLDER,
    public_id: publicId,
    // Media Library folder (newer accounts keep this separate from the public_id path).
    asset_folder: path.posix.dirname(`${FOLDER}/${publicId}`),
    resource_type,
    overwrite: false,
  });
  return res.secure_url;
}

async function main() {
  if (!env.cloudinary.enabled) throw new Error("Add the CLOUDINARY_* values to backend/.env first.");
  await connectForScript();
  if (!dryRun) await cloudinary.api.ping();

  // 1. Every local file the database uses.
  const products = await Product.find();
  const content = [CONTENT.gallery.Model, CONTENT.testimonials.Model];
  const urls = new Set();
  for (const p of products) [p.image, ...p.colors.flatMap((c) => c.images), ...p.gallery.map((g) => g.image)].forEach((u) => urls.add(u));
  for (const Model of content) (await Model.find()).forEach((i) => urls.add(i.image));
  const settings = await getSettings();

  const map = new Map();
  for (const url of [...urls].filter(isLocal)) {
    const file = path.join(UPLOAD_DIR, url.slice("/uploads/".length));
    if (!fs.existsSync(file)) {
      console.warn(`! Missing file, left as is: ${url}`);
      continue;
    }
    const publicId = url.slice("/uploads/".length).replace(/\.\w+$/, "");
    map.set(url, await push(file, publicId));
    console.log(`✔ ${url} → ${map.get(url)}`);
  }

  // 2. Rewrite the links.
  const swap = (u) => map.get(u) ?? u;
  let changed = 0;
  for (const p of products) {
    const before = JSON.stringify([p.image, p.colors, p.gallery]);
    p.image = swap(p.image);
    p.colors.forEach((c) => (c.images = c.images.map(swap)));
    p.gallery.forEach((g) => (g.image = swap(g.image)));
    if (JSON.stringify([p.image, p.colors, p.gallery]) !== before) {
      changed++;
      if (!dryRun) await p.save();
    }
  }
  for (const Model of content)
    for (const [from, to] of map) if (!dryRun) changed += (await Model.updateMany({ image: from }, { image: to })).modifiedCount;
  console.log(`✔ Updated ${changed} records`);

  // 3. Brand film videos (only when the admin hasn't set their own).
  const filmUpdate = {};
  for (const [key, name] of Object.entries(FILMS)) {
    if (settings[key]) continue;
    const file = path.join(ASSETS, name);
    if (!fs.existsSync(file)) continue;
    filmUpdate[key] = await push(file, `catalog/${path.parse(name).name.toLowerCase()}`);
    console.log(`✔ ${name} → ${filmUpdate[key]}`);
  }
  if (Object.keys(filmUpdate).length && !dryRun) await Setting.updateOne({ key: "site" }, { $set: filmUpdate });

  // 4. Fixed website images: every catalogue photo (by name) and the site images.
  const catalogDir = path.join(UPLOAD_DIR, "catalog");
  const fixed = [
    ...fs.readdirSync(catalogDir).filter((f) => /\.webp$/.test(f) && !f.endsWith("-sm.webp")).map((f) => [`catalog/${f.slice(0, -5)}`, path.join(catalogDir, f)]),
    ...Object.entries(SITE_IMAGES).map(([name, file]) => [`site/${name}`, file]),
  ];
  for (const [publicId, file] of fixed) {
    if (!fs.existsSync(file)) {
      console.warn(`! Missing file: ${file}`);
      continue;
    }
    await push(file, publicId);
  }
  console.log(`✔ ${fixed.length} website images on Cloudinary`);

  console.log(dryRun ? "Dry run: nothing was changed." : "Done. Images and videos are now served from Cloudinary.");
}

main()
  .catch((err) => {
    console.error("✖", err.message || err);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());
