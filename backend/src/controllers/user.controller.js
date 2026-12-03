import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

const isLastAdmin = async (user) => user.role === "admin" && (await User.countDocuments({ role: "admin" })) <= 1;

export async function list(_req, res) {
  res.json({ users: await User.find().sort({ createdAt: 1 }) });
}

export async function create(req, res) {
  res.status(201).json({ user: await User.create(req.body) });
}

export async function update(req, res) {
  const user = await User.findById(req.params.id).select("+password");
  if (!user) throw new AppError("User not found", 404);
  if (req.body.role && req.body.role !== user.role && (await isLastAdmin(user))) {
    throw new AppError("There must be at least one admin", 400);
  }
  user.set(req.body);
  await user.save();
  res.json({ user });
}

export async function remove(req, res) {
  if (req.params.id === req.user.id) throw new AppError("You can't delete your own account", 400);
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found", 404);
  if (await isLastAdmin(user)) throw new AppError("There must be at least one admin", 400);
  await user.deleteOne();
  res.json({ message: "User deleted" });
}
