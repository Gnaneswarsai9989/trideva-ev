import mongoose from "mongoose";
import { z } from "zod";
import { imagePath } from "../utils/imagePath.js";

const base = {
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
};
const baseZ = {
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
};

const text = (max, required) =>
  required ? z.string().trim().min(1, "Please fill in all required fields").max(max) : z.string().trim().max(max).optional();
const image = z.union([imagePath, z.literal("")]).optional();
const link = z.union([z.string().trim().regex(/^https?:\/\/\S+$/i, "Links must start with https://"), z.literal("")]).optional();

const S = { type: String, default: "", trim: true };
const R = { type: String, required: true, trim: true };

function model(name, fields) {
  const schema = new mongoose.Schema({ ...fields, ...base }, { timestamps: true, versionKey: false });
  schema.index({ sortOrder: 1, createdAt: -1 });
  return mongoose.model(name, schema);
}

const def = (Model, shape) => ({ Model, schema: z.object({ ...shape, ...baseZ }) });

/** Simple content lists managed from the admin and shown on the website. */
export const CONTENT = {
  faqs: def(model("Faq", { question: R, answer: R }), { question: text(300, true), answer: text(3000, true) }),
  testimonials: def(
    model("Testimonial", { name: R, city: S, product: S, text: R, rating: { type: Number, default: 5, min: 1, max: 5 }, image: S }),
    { name: text(100, true), city: text(80), product: text(80), text: text(1000, true), rating: z.coerce.number().int().min(1).max(5).optional(), image }
  ),
  gallery: def(model("GalleryImage", { title: S, image: R, fit: { type: String, enum: ["cover", "contain"], default: "cover" } }), {
    title: text(120),
    image: imagePath,
    fit: z.enum(["cover", "contain"]).optional(),
  }),
  dealers: def(model("Dealer", { name: R, city: R, state: S, address: S, phone: S, email: S, mapUrl: S }), {
    name: text(120, true),
    city: text(80, true),
    state: text(80),
    address: text(400),
    phone: text(40),
    email: z.union([z.string().trim().toLowerCase().email("Enter a valid email"), z.literal("")]).optional(),
    mapUrl: link,
  }),
};
