import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env.js";
import { UPLOAD_DIR, EXT_BY_MIME } from "../middleware/upload.js";
import { Product } from "../models/Product.js";
import { CONTENT } from "../models/content.js";
import { AppError } from "./AppError.js";

const FOLDER = "trideva-ev";

if (env.cloudinary.enabled) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

/** Saves one uploaded file to Cloudinary (when configured) or backend/uploads, and returns its URL. */
async function saveImage(file) {
  const name = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  if (!env.cloudinary.enabled) {
    const filename = name + EXT_BY_MIME[file.mimetype];
    await fs.writeFile(path.join(UPLOAD_DIR, filename), file.buffer);
    return `/uploads/${filename}`;
  }
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: FOLDER, public_id: name, resource_type: "image" }, (err, res) => {
        if (!err) return resolve(res.secure_url);
        console.error("Cloudinary upload failed:", err.message);
        reject(new AppError("Image upload to Cloudinary failed. Check the Cloudinary keys.", 502));
      })
      .end(file.buffer);
  });
}

/** Runs after validation, so rejected forms never leave files behind. */
export async function storeImages(req, _res, next) {
  for (const file of [req.file, ...(req.files ?? [])].filter(Boolean)) file.url = await saveImage(file);
  next();
}

export const pingCloudinary = () => cloudinary.api.ping();

/** Deletes uploaded images nothing uses any more. Bundled /uploads/catalog photos are kept. */
export async function removeUnusedImages(urls) {
  for (const url of new Set(urls.filter(Boolean))) {
    const local = /^\/uploads\/[^/]+$/.test(url);
    const remote = url.match(new RegExp(`^https://res\\.cloudinary\\.com/${env.cloudinary.cloudName}/.*/(${FOLDER}/[\\w-]+)\\.\\w+$`));
    if (!local && !(env.cloudinary.enabled && remote)) continue;
    const used =
      (await Product.exists({ $or: [{ image: url }, { "colors.images": url }, { "gallery.image": url }] })) ||
      (await CONTENT.gallery.Model.exists({ image: url })) ||
      (await CONTENT.testimonials.Model.exists({ image: url }));
    if (used) continue;
    if (local) await fs.unlink(path.join(UPLOAD_DIR, path.basename(url))).catch(() => {});
    else await cloudinary.uploader.destroy(remote[1]).catch((e) => console.error("Cloudinary delete failed:", e.message));
  }
}
