import { pathToFileURL } from "node:url";
import { env } from "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";
import { User } from "../models/User.js";
import { Product } from "../models/Product.js";

/**
 * Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD if no users exist yet.
 * With ADMIN_RESET_PASSWORD=true it instead sets that account's password to
 * ADMIN_PASSWORD (creating it if missing). Remove the flag after signing in.
 */
export async function ensureAdmin() {
  if (env.admin.resetPassword) return resetAdmin();
  if (await User.exists({})) return;
  const { name, email, password } = env.admin;
  if (!email || !password) {
    console.warn("⚠ No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env.");
    return;
  }
  await User.create({ name, email, password, role: "admin" });
  console.log(`✔ Admin account created: ${email}`);
}

async function resetAdmin() {
  const { name, email, password } = env.admin;
  if (!email || !password) return console.warn("⚠ ADMIN_RESET_PASSWORD is set but ADMIN_EMAIL / ADMIN_PASSWORD are missing.");
  const user = (await User.findOne({ email: email.toLowerCase() })) ?? new User({ name, email });
  user.password = password;
  user.role = "admin";
  await user.save();
  console.warn(`⚠ Admin password reset for ${email}. Remove ADMIN_RESET_PASSWORD now.`);
}

const sampleProducts = [
  {
    name: "Trideva Aura",
    tag: "Bestseller",
    description: "A lightweight city e-bike with a silent hub motor and all-day comfort geometry.",
    price: 42000,
    image: "",
    alt: "Trideva Aura electric bike",
    specs: { range: "60 km", motor: "250 W", topSpeed: "25 km/h", battery: "36V 10.4Ah", chargingTime: "4 h" },
    stock: 25,
    isFeatured: true,
    sortOrder: 1,
  },
  {
    name: "Trideva Volt X",
    tag: "New",
    description: "Long-range commuter with a removable lithium-ion pack and hydraulic disc brakes.",
    price: 54000,
    image: "",
    alt: "Trideva Volt X electric bike",
    specs: { range: "100 km", motor: "250 W", topSpeed: "25 km/h", battery: "48V 13Ah", chargingTime: "5 h" },
    stock: 12,
    isFeatured: true,
    sortOrder: 2,
  },
  {
    name: "Trideva Terra",
    tag: "",
    description: "Rugged all-terrain frame with front suspension for weekend trails and rough roads.",
    price: 49000,
    image: "",
    alt: "Trideva Terra electric bike",
    specs: { range: "75 km", motor: "250 W", topSpeed: "25 km/h", battery: "36V 13Ah", chargingTime: "4.5 h" },
    stock: 8,
    sortOrder: 3,
  },
];

async function seed() {
  await connectDB();
  await ensureAdmin();
  if ((await Product.countDocuments()) === 0) {
    for (const p of sampleProducts) await Product.create(p);
    console.log(`✔ Inserted ${sampleProducts.length} sample products`);
  } else {
    console.log("• Products already exist, skipping sample data");
  }
  await disconnectDB();
}

// Run only when executed directly (`npm run seed`), not when imported.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  seed().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
