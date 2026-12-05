import { Product } from "../models/Product.js";
import { AppError, escapeRegex } from "../utils/AppError.js";
import { removeUnusedImages } from "../utils/images.js";

const allImages = (p) =>
  [p.image, ...p.colors.flatMap((c) => c.images), ...p.gallery.map((g) => g.image)].filter(Boolean);

/** Admin: upload photos first, then save their URLs on a colour or the gallery. */
export function uploadImages(req, res) {
  if (!req.files?.length) throw new AppError("No images were uploaded", 400);
  res.status(201).json({ urls: req.files.map((f) => f.url) });
}

/** Admin: upload one video (e.g. the brand film) and get its URL back. */
export function uploadVideo(req, res) {
  if (!req.file) throw new AppError("No video was uploaded", 400);
  res.status(201).json({ url: req.file.url });
}

/** Public: active products only. */
export async function listPublic(_req, res) {
  const products = await Product.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 });
  res.json({ products });
}

export async function getPublic(req, res) {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true });
  if (!product) throw new AppError("Product not found", 404);
  res.json({ product });
}

/** Admin: every product, with search and filters. */
export async function listAdmin(req, res) {
  const { q, status } = req.query;
  const filter = {};
  if (q) filter.name = { $regex: escapeRegex(String(q)), $options: "i" };
  if (status === "active") filter.isActive = true;
  if (status === "hidden") filter.isActive = false;
  const products = await Product.find(filter).sort({ sortOrder: 1, createdAt: -1 });
  res.json({ products });
}

export async function create(req, res) {
  const product = await Product.create({
    ...req.body,
    ...(req.file && { image: req.file.url }),
  });
  res.status(201).json({ product });
}

export async function update(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError("Product not found", 404);

  const before = allImages(product);
  const { specs, ...rest } = req.body;
  product.set(rest);
  if (specs) product.set("specs", { ...product.specs.toObject(), ...specs });
  if (req.file) product.image = req.file.url;
  await product.save();
  await removeUnusedImages(before);
  res.json({ product });
}

export async function remove(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new AppError("Product not found", 404);
  await removeUnusedImages(allImages(product));
  res.json({ message: "Product deleted" });
}
