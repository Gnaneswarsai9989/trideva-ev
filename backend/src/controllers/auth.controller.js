import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { COOKIE_NAME, cookieOptions, signToken } from "../middleware/auth.js";

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Incorrect email or password", 401);
  }
  user.lastLoginAt = new Date();
  await user.save();

  res.cookie(COOKIE_NAME, signToken(user), cookieOptions);
  res.json({ user });
}

export function logout(_req, res) {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: undefined });
  res.json({ message: "Signed out" });
}

export function me(req, res) {
  res.json({ user: req.user });
}

export async function updateProfile(req, res) {
  req.user.name = req.body.name;
  req.user.email = req.body.email;
  await req.user.save();
  res.json({ user: req.user });
}

export async function changePassword(req, res) {
  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new AppError("Current password is incorrect", 400);
  }
  user.password = req.body.newPassword;
  await user.save();
  res.cookie(COOKIE_NAME, signToken(user), cookieOptions);
  res.json({ message: "Password updated" });
}
