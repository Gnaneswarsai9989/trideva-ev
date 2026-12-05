import { Enquiry, ENQUIRY_STATUSES, ENQUIRY_TYPES } from "../models/Enquiry.js";
import { Product } from "../models/Product.js";
import { notify } from "../utils/mailer.js";
import { AppError, escapeRegex } from "../utils/AppError.js";

/** Public: submit an enquiry from the website. */
export async function create(req, res) {
  const data = { ...req.body };
  if (!data.product) delete data.product;
  if (data.product) {
    const product = await Product.findById(data.product).select("name");
    if (product) data.productName = product.name;
    else delete data.product;
  }
  const enquiry = await Enquiry.create(data);
  notify({
    subject: `New ${enquiry.type} enquiry from ${enquiry.name}`,
    replyTo: enquiry.email,
    lines: [
      ["Name", enquiry.name],
      ["Phone", enquiry.phone],
      ["Email", enquiry.email],
      ["Model", enquiry.productName],
      ["Colour", enquiry.color],
      [enquiry.type === "dealership" ? "Dealership" : "Company", enquiry.dealershipName],
      ["City", enquiry.city],
      ["Address", enquiry.address],
      ["Message", enquiry.message],
    ],
  });
  res.status(201).json({ message: "Enquiry received", id: enquiry._id });
}

export async function list(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const { q, status, type, from, to } = req.query;

  const filter = {};
  if (ENQUIRY_STATUSES.includes(status)) filter.status = status;
  if (ENQUIRY_TYPES.includes(type)) filter.type = type;
  const fromDate = from ? new Date(String(from)) : null;
  const toDate = to ? new Date(String(to)) : null;
  if (fromDate && !isNaN(fromDate)) (filter.createdAt ??= {}).$gte = fromDate;
  if (toDate && !isNaN(toDate)) (filter.createdAt ??= {}).$lte = toDate;
  if (q) {
    const rx = { $regex: escapeRegex(String(q)), $options: "i" };
    filter.$or = [
      { name: rx },
      { email: rx },
      { phone: rx },
      { dealershipName: rx },
      { productName: rx },
      { city: rx },
    ];
  }

  const [items, total] = await Promise.all([
    Enquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Enquiry.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}

export async function getOne(req, res) {
  const enquiry = await Enquiry.findById(req.params.id);
  if (!enquiry) throw new AppError("Enquiry not found", 404);
  res.json({ enquiry });
}

export async function update(req, res) {
  const enquiry = await Enquiry.findById(req.params.id);
  if (!enquiry) throw new AppError("Enquiry not found", 404);
  if (req.body.status) enquiry.status = req.body.status;
  if (req.body.note) enquiry.notes.push({ text: req.body.note, author: req.user.name });
  await enquiry.save();
  res.json({ enquiry });
}

export async function remove(req, res) {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) throw new AppError("Enquiry not found", 404);
  res.json({ message: "Enquiry deleted" });
}

const csvCell = (v) => {
  let s = v == null ? "" : String(v);
  // Neutralise spreadsheet formula injection.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function exportCsv(_req, res) {
  const rows = await Enquiry.find().sort({ createdAt: -1 }).lean();
  const header = ["Date", "Type", "Status", "Name", "Email", "Phone", "Dealership", "City", "Product", "Colour", "Address", "Message"];
  const lines = rows.map((r) =>
    [
      new Date(r.createdAt).toISOString(),
      r.type,
      r.status,
      r.name,
      r.email,
      r.phone,
      r.dealershipName,
      r.city,
      r.productName,
      r.color,
      r.address,
      r.message,
    ]
      .map(csvCell)
      .join(",")
  );
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="enquiries-${Date.now()}.csv"`);
  res.send([header.join(","), ...lines].join("\n"));
}
