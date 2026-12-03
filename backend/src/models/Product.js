import mongoose from "mongoose";

const colorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    note: { type: String, default: "", maxlength: 80 },
    hex: { type: String, default: "#9ca3af" },
    images: { type: [String], default: [] },
  },
  { _id: false }
);

const featureGroupSchema = new mongoose.Schema(
  { title: { type: String, required: true, maxlength: 60 }, items: { type: [String], default: [] } },
  { _id: false }
);

const gallerySchema = new mongoose.Schema(
  { image: { type: String, required: true }, caption: { type: String, default: "", maxlength: 100 } },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, unique: true, index: true },
    description: { type: String, default: "", maxlength: 2000 },
    price: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: "INR" },
    image: { type: String, default: "" },
    alt: { type: String, default: "" },
    tag: { type: String, default: "", maxlength: 40 },
    category: { type: String, default: "E-Bike", trim: true },
    specs: {
      range: { type: String, default: "" },
      motor: { type: String, default: "" },
      topSpeed: { type: String, default: "" },
      battery: { type: String, default: "" },
      chargingTime: { type: String, default: "" },
      voltage: { type: String, default: "" },
      controller: { type: String, default: "" },
      storage: { type: String, default: "" },
    },
    colors: { type: [colorSchema], default: [] },
    featureGroups: { type: [featureGroupSchema], default: [] },
    gallery: { type: [gallerySchema], default: [] },
    stock: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const slugify = (s) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

productSchema.pre("validate", async function () {
  if (!this.isModified("name") && this.slug) return;
  const base = slugify(this.name || "") || "product";
  let slug = base;
  let i = 1;
  while (await this.constructor.exists({ slug, _id: { $ne: this._id } })) {
    slug = `${base}-${++i}`;
  }
  this.slug = slug;
});

productSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Product = mongoose.model("Product", productSchema);
