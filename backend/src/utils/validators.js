import { z } from "zod";
import { imagePath } from "./imagePath.js";
import { ENQUIRY_STATUSES, ENQUIRY_TYPES } from "../models/Enquiry.js";

const str = (max = 200) => z.string().trim().max(max);
const phone = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number")
  .max(20, "Please enter a valid phone number")
  .regex(/^[+\d\s()-]+$/, "Please enter a valid phone number");

function parseJsonObject(s) {
  try {
    const v = s ? JSON.parse(s) : {};
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

// Multipart forms send everything as strings, so coerce where needed.
const boolish = z.union([z.boolean(), z.enum(["true", "false"]).transform((v) => v === "true")]);

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .regex(/[A-Za-z]/, "New password must contain a letter")
    .regex(/\d/, "New password must contain a number"),
});

const newPassword = changePasswordSchema.shape.newPassword;

export const userCreateSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: newPassword,
  role: z.enum(["admin", "editor"]).default("editor"),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80).optional(),
  role: z.enum(["admin", "editor"]).optional(),
  password: newPassword.optional(),
});

export const updateProfileSchema = z.object({
  name: str(80).min(2, "Name is too short"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
});

/** Accepts an array, or the JSON text of one (multipart forms). */
const jsonArray = (schema) =>
  z.preprocess((v) => {
    if (typeof v !== "string") return v;
    try {
      return JSON.parse(v);
    } catch {
      return v;
    }
  }, schema);

const colorsSchema = z
  .array(
    z.object({
      name: str(60).min(1, "Every colour needs a name"),
      note: str(80).optional(),
      hex: z.string().regex(/^#[0-9a-f]{6}$/i, "Pick a valid colour").optional(),
      images: z.array(imagePath).max(12).default([]),
    })
  )
  .max(20);

const featureGroupsSchema = z
  .array(z.object({ title: str(60).min(1, "Every feature section needs a title"), items: z.array(str(120).min(1)).max(30) }))
  .max(12);

const gallerySchema = z.array(z.object({ image: imagePath, caption: str(100).optional() })).max(20);

const specsSchema = z
  .object({
    range: str(60).optional(),
    motor: str(60).optional(),
    topSpeed: str(60).optional(),
    battery: str(60).optional(),
    chargingTime: str(60).optional(),
    voltage: str(60).optional(),
    controller: str(60).optional(),
    storage: str(60).optional(),
  })
  .partial();

export const productSchema = z.object({
  name: str(120).min(2, "Product name is required"),
  description: str(2000).optional(),
  price: z.coerce.number().min(0).optional(),
  currency: str(5).optional(),
  image: str(1000).optional(),
  alt: str(200).optional(),
  tag: str(40).optional(),
  category: str(60).optional(),
  specs: z
    .union([specsSchema, z.string().transform(parseJsonObject)])
    .pipe(specsSchema)
    .optional(),
  // .optional() sits inside: zod 4 runs preprocess even when the key is missing.
  colors: jsonArray(colorsSchema.optional()).optional(),
  featureGroups: jsonArray(featureGroupsSchema.optional()).optional(),
  gallery: jsonArray(gallerySchema.optional()).optional(),
  stock: z.coerce.number().int().min(0).optional(),
  isActive: boolish.optional(),
  isFeatured: boolish.optional(),
  sortOrder: z.coerce.number().int().optional(),
});

export const productUpdateSchema = productSchema.partial();

export const enquirySchema = z.object({
  type: z.enum(ENQUIRY_TYPES).default("general"),
  product: z.string().regex(/^[a-f\d]{24}$/i).optional().or(z.literal("")),
  productName: str(120).optional(),
  color: str(60).optional(),
  name: str(100).min(2, "Please enter your name"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email"),
  phone,
  dealershipName: str(120).optional(),
  city: str(80).optional(),
  address: str(500).optional(),
  message: str(2000).optional(),
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  note: str(1000).min(1).optional(),
});

export const messageSchema = z.object({
  name: str(100).min(2, "Please enter your name"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email"),
  phone: z.union([phone, z.literal("")]).optional(),
  subject: str(200).optional(),
  message: str(4000).min(5, "Message is too short"),
});

export const messageUpdateSchema = z.object({
  isRead: z.boolean().optional(),
  isArchived: z.boolean().optional(),
});
