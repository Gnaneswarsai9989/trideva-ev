import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env.js";
import { UPLOAD_DIR, EXT_BY_MIME, VIDEO_EXT } from "../middleware/upload.js";
import { Product } from "../models/Product.js";
import { Setting } from "../models/Setting.js";
import { CONTENT } from "../models/content.js";
import { AppError } from "./AppError.js";

export const FOLDER = "trideva-ev";

if (env.cloudinary.enabled) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

export { cloudinary };

/**
 * Uploads a buffer to Cloudinary and returns its https URL.
 * resource_type is "image" or "video" (Cloudinary keeps them apart).
 */
export function uploadBuffer(buffer, { resourceType = "image", ...options } = {}) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: FOLDER, resource_type: resourceType, ...options }, (err, res) =>
        err ? reject(err) : resolve(res.secure_url)
      )
      .end(buffer);
  });
}

/** Saves one uploaded file to Cloudinary (when configured) or backend/uploads, and returns its URL. */
async function saveFile(file) {
  const name = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  const resourceType = VIDEO_EXT[file.mimetype] ? "video" : "image";
  if (!env.cloudinary.enabled) {
    const filename = name + EXT_BY_MIME[file.mimetype];
    await fs.writeFile(path.join(UPLOAD_DIR, filename), file.buffer);
    return `/uploads/${filename}`;
  }
  try {
    return await uploadBuffer(file.buffer, { resourceType, public_id: name });
  } catch (err) {
    console.error("Cloudinary upload failed:", err.message);
    throw new AppError(`Upload to Cloudinary failed: ${err.message}`, 502);
  }
}

/** Runs after validation, so rejected forms never leave files behind. */
export async function storeImages(req, _res, next) {
  for (const file of [req.file, ...(req.files ?? [])].filter(Boolean)) file.url = await saveFile(file);
  next();
}

export const pingCloudinary = () => cloudinary.api.ping();

/** Settings fields that hold an uploaded file. */
export const SETTING_MEDIA = ["filmPreview", "filmVideo"];

const isUsed = async (url) =>
  (await Product.exists({ $or: [{ image: url }, { "colors.images": url }, { "gallery.image": url }] })) ||
  (await CONTENT.gallery.Model.exists({ image: url })) ||
  (await CONTENT.testimonials.Model.exists({ image: url })) ||
  (await CONTENT.events.Model.exists({ $or: [{ image: url }, { video: url }] })) ||
  (await Setting.exists({ $or: SETTING_MEDIA.map((k) => ({ [k]: url })) }));

/**
 * Deletes uploaded files nothing uses any more.
 * Only admin uploads are removed: files in trideva-ev/catalog (migrated catalogue
 * photos and the brand film) and the bundled /uploads/catalog photos are kept.
 */
export async function removeUnusedImages(urls) {
  for (const url of new Set(urls.filter(Boolean))) {
    const local = /^\/uploads\/[^/]+$/.test(url);
    const remote = url.match(
      new RegExp(`^https://res\\.cloudinary\\.com/${env.cloudinary.cloudName}/(image|video)/upload/(?:.*/)?(${FOLDER}/[\\w-]+)\\.\\w+$`)
    );
    if (!local && !(env.cloudinary.enabled && remote)) continue;
    if (await isUsed(url)) continue;
    if (local) await fs.unlink(path.join(UPLOAD_DIR, path.basename(url))).catch(() => {});
    else
      await cloudinary.uploader
        .destroy(remote[2], { resource_type: remote[1] })
        .catch((e) => console.error("Cloudinary delete failed:", e.message));
  }
}
