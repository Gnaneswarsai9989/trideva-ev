import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AppError } from "../utils/AppError.js";

export const UPLOAD_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../uploads"
);

export const EXT_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
};

// Kept in memory, then written by utils/images.js to Cloudinary or disk.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    EXT_BY_MIME[file.mimetype]
      ? cb(null, true)
      : cb(new AppError("Only JPG, PNG, WEBP, AVIF or GIF images are allowed", 400)),
});
