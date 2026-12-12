import mongoose from "mongoose";
import { z } from "zod";

const S = (d = "") => ({ type: String, default: d, trim: true });
export const THEMES = ["none", "auto", "christmas", "newyear", "sankranti", "diwali", "holi", "tricolour"];

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "site", unique: true },
    tagline: S("From Creation to Revolution"),
    heroTitle: S("Electric. Effortless."),
    heroWord: S(), // giant word behind the scooter; empty shows the model name
    heroText: S("Electric scooters engineered for the way India moves: quiet, clean and ready for every street."),
    announcement: S(),
    announcementLink: S(),
    welcomePopup: { type: Boolean, default: true },
    email: S("Info@tridevaev.in"),
    phones: { type: [String], default: ["+91 6281142964", "+91 9492910123", "+91 9885352187"] },
    whatsapp: S(),
    hours: S("Mon – Sat · 9:00 AM – 6:00 PM"),
    addressLines: {
      type: [String],
      default: ["Building No. 1-c-4-82/1, Gudipallipadu", "Arundhathiwada, Indukurupeta", "Nellore, Andhra Pradesh 524314"],
    },
    lat: { type: Number, default: 14.455508 },
    lng: { type: Number, default: 80.050677 },
    mapsLink: S("https://maps.app.goo.gl/UhjwtX45gyEqupqJ8"),
    facebook: S("https://www.facebook.com/share/1Be4dMYjwG/"),
    instagram: S("https://www.instagram.com/tridevaev?igsh=ZXgzOTRlNWdncjU1"),
    youtube: S("https://youtube.com/@tridevaev?si=gkgiPisakwcUYFBE"),
    x: S(), // X (Twitter) profile link; empty hides the icon
    // Brand film on the home page. Empty uses the videos bundled with the website.
    filmPreview: S(),
    filmVideo: S(),
    // Festive decoration on the public site (snow, fireworks, kites…). "auto" follows the calendar.
    theme: { type: String, enum: THEMES, default: "none" },
    themeGreeting: S(), // empty uses the theme's own greeting
    themeGreetingOn: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

export const Setting = mongoose.model("Setting", settingSchema);

export const getSettings = async () =>
  (await Setting.findOne({ key: "site" })) ??
  (await Setting.findOneAndUpdate({ key: "site" }, {}, { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }));

const str = (max) => z.string().trim().max(max);
const video = z.union([
  str(1000).regex(/^(\/uploads\/[\w./-]+|https?:\/\/\S+)$/i, "Video must be an uploaded file or a web link"),
  z.literal(""),
]);
const link = z.union([str(500).regex(/^https?:\/\/\S+$/i, "Links must start with https://"), z.literal("")]);

export const settingsSchema = z
  .object({
    tagline: str(120),
    heroTitle: str(80),
    heroWord: str(20),
    heroText: str(300),
    announcement: str(160),
    announcementLink: z.union([str(300).regex(/^(\/(?!\/)|https?:\/\/)\S*$/i, "Use a page like /models or a full https:// link"), z.literal("")]),
    welcomePopup: z.boolean(),
    email: z.union([z.string().trim().email("Enter a valid email"), z.literal("")]),
    phones: z.array(str(25).regex(/^[+\d\s()-]{7,25}$/, "Enter valid phone numbers")).max(6),
    whatsapp: z.union([str(25).regex(/^[+\d\s()-]{7,25}$/, "Enter a valid WhatsApp number"), z.literal("")]),
    hours: str(120),
    addressLines: z.array(str(160).min(1)).max(6),
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    mapsLink: link,
    facebook: link,
    instagram: link,
    youtube: link,
    x: link,
    filmPreview: video,
    filmVideo: video,
    theme: z.enum(THEMES),
    themeGreeting: str(120),
    themeGreetingOn: z.boolean(),
  })
  .partial();
