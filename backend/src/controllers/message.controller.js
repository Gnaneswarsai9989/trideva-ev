import { Message } from "../models/Message.js";
import { notify } from "../utils/mailer.js";
import { AppError, escapeRegex } from "../utils/AppError.js";

export async function create(req, res) {
  const m = await Message.create(req.body);
  notify({
    subject: `New message from ${m.name}`,
    replyTo: m.email,
    lines: [["Name", m.name], ["Phone", m.phone], ["Email", m.email], ["Subject", m.subject], ["Message", m.message]],
  });
  res.status(201).json({ message: "Message received" });
}

export async function list(req, res) {
  const { q, filter = "inbox" } = req.query;
  const query = { isArchived: filter === "archived" };
  if (filter === "unread") Object.assign(query, { isRead: false, isArchived: false });
  if (q) {
    const rx = { $regex: escapeRegex(String(q)), $options: "i" };
    query.$or = [{ name: rx }, { email: rx }, { subject: rx }, { message: rx }];
  }
  const items = await Message.find(query).sort({ createdAt: -1 }).limit(500);
  const unread = await Message.countDocuments({ isRead: false, isArchived: false });
  res.json({ items, unread });
}

export async function update(req, res) {
  const msg = await Message.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!msg) throw new AppError("Message not found", 404);
  res.json({ message: msg });
}

export async function remove(req, res) {
  const msg = await Message.findByIdAndDelete(req.params.id);
  if (!msg) throw new AppError("Message not found", 404);
  res.json({ message: "Message deleted" });
}
