import mongoose from "mongoose";
import { CONTENT, MEDIA_FIELDS } from "../models/content.js";
import { getSettings, Setting } from "../models/Setting.js";
import { AppError } from "../utils/AppError.js";
import { validate } from "../middleware/validate.js";
import { removeUnusedImages, pingCloudinary, SETTING_MEDIA } from "../utils/images.js";
import { sendMail } from "../utils/mailer.js";
import { env } from "../config/env.js";

export function contentType(req, _res, next) {
  if (!Object.hasOwn(CONTENT, req.params.type)) throw new AppError("Unknown content type", 404);
  req.content = CONTENT[req.params.type];
  next();
}

export const validateNew = (req, res, next) => validate(req.content.schema)(req, res, next);
export const validateUpdate = (req, res, next) => validate(req.content.schema.partial())(req, res, next);

const order = { sortOrder: 1, createdAt: -1 };

export async function listPublic(req, res) {
  res.json({ items: await req.content.Model.find({ isActive: true }).sort(order) });
}

export async function listAdmin(req, res) {
  res.json({ items: await req.content.Model.find().sort(order) });
}

export async function create(req, res) {
  res.status(201).json({ item: await req.content.Model.create(req.body) });
}

export async function update(req, res) {
  const item = await req.content.Model.findById(req.params.id);
  if (!item) throw new AppError("Item not found", 404);
  const before = MEDIA_FIELDS.map((k) => item[k]);
  item.set(req.body);
  await item.save();
  await removeUnusedImages(before.filter((url, i) => url && url !== item[MEDIA_FIELDS[i]]));
  res.json({ item });
}

export async function remove(req, res) {
  const item = await req.content.Model.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError("Item not found", 404);
  await removeUnusedImages(MEDIA_FIELDS.map((k) => item[k]));
  res.json({ message: "Deleted" });
}

// ── Website settings ────────────────────────────────────
export async function readSettings(_req, res) {
  const { _id, key, createdAt, updatedAt, ...settings } = (await getSettings()).toObject();
  res.json({ settings });
}

export async function saveSettings(req, res) {
  const before = await getSettings();
  await Setting.updateOne({ key: "site" }, { $set: req.body }, { runValidators: true });
  await removeUnusedImages(SETTING_MEDIA.filter((k) => k in req.body && req.body[k] !== before[k]).map((k) => before[k]));
  await readSettings(req, res);
}

// ── Integrations (status only, never the keys) ──────────
export async function integrations(_req, res) {
  let cloudinary = { configured: env.cloudinary.enabled, ok: false };
  if (env.cloudinary.enabled) cloudinary.ok = await pingCloudinary().then(() => true, () => false);
  res.json({
    database: { mode: env.useLocalDb ? "local" : "external", ok: mongoose.connection.readyState === 1 },
    cloudinary,
    email: { configured: env.smtp.enabled, notify: env.smtp.enabled ? env.smtp.notify : "" },
    production: env.isProd,
  });
}

export async function testEmail(req, res) {
  if (!env.smtp.enabled) throw new AppError("Email is not set up yet. Add the SMTP values to backend/.env.", 400);
  try {
    await sendMail({ subject: "Trideva test email", lines: [["Status", "Email notifications are working."], ["Sent by", req.user.name]] });
  } catch (err) {
    throw new AppError(`Email could not be sent: ${err.message}`, 502);
  }
  res.json({ message: "Test email sent" });
}
