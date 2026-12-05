import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AppError } from "../utils/AppError.js";

export const UPLOAD_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../uploads"
);

export const IMAGE_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
};

export const VIDEO_EXT = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

export const EXT_BY_MIME = { ...IMAGE_EXT, ...VIDEO_EXT };

export const MAX_IMAGE_MB = 10;
export const MAX_VIDEO_MB = 100; // Cloudinary's free plan accepts videos up to 100 MB

// Kept in memory, then written by utils/images.js to Cloudinary or disk.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    IMAGE_EXT[file.mimetype]
      ? cb(null, true)
      : cb(new AppError("Only JPG, PNG, WEBP, AVIF or GIF images are allowed", 400)),
});

export const uploadVideo = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_VIDEO_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    VIDEO_EXT[file.mimetype]
      ? cb(null, true)
      : cb(new AppError("Only MP4, WEBM or MOV videos are allowed", 400)),
});
