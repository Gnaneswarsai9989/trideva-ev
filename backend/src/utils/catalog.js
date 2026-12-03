/**
 * Adds the StormX and Gravix scooters (specs and colours from the official posters).
 * Run with `npm run seed:catalog`. Models that already exist are left untouched.
 */
import { connectForScript, disconnectDB } from "../config/db.js";
import { Product } from "../models/Product.js";

const photos = (key, count) =>
  Array.from({ length: count }, (_, i) => `/uploads/catalog/${key}-${i + 1}.webp`);

const rideFeatures = {
  title: "Ride features",
  items: [
    "LED lights",
    "Hill hold assistance",
    "Cruise control",
    "Reverse gear",
    "Remote locking",
    "USB charging port",
    "Parking function",
  ],
};

const gallery = [
  { image: "/uploads/catalog/detail-led.webp", caption: "LED lights" },
  { image: "/uploads/catalog/detail-display.webp", caption: "Digital display" },
  { image: "/uploads/catalog/detail-disc-brake.webp", caption: "Front disc brake" },
  { image: "/uploads/catalog/detail-usb.webp", caption: "USB charging port" },
  { image: "/uploads/catalog/detail-remote.webp", caption: "Remote locking" },
];

const models = [
  {
    name: "StormX",
    slug: "stormx",
    tag: "New",
    category: "Electric Scooter",
    description:
      "A feature-packed electric scooter with 12-inch wheels front and rear, 45 L of under-seat storage, and six colours to choose from.",
    alt: "Trideva StormX electric scooter",
    sortOrder: -2,
    isFeatured: true,
    specs: { topSpeed: "25 km/h", voltage: "60 V / 72 V", controller: "30 A", storage: "45 L" },
    featureGroups: [
      {
        title: "Wheels & brakes",
        items: [
          "12″ front and rear wheels",
          "Front and rear tubeless tyres",
          "90/90-12 tyres, front and rear",
          "Front disc brake",
          "Rear drum brake",
        ],
      },
      rideFeatures,
      {
        title: "Suspension & finish",
        items: ["31-tube front fork", "Heavy-duty black adjustable rear shocks", "PU paint", "Passenger footrest"],
      },
    ],
    colors: [
      { name: "Metallic Grey", note: "Graphite grey", hex: "#6b6e74", images: photos("metallic-grey", 3) },
      { name: "Fiery Burgundy", note: "Rich burgundy", hex: "#5c1420", images: photos("fiery-burgundy", 4) },
      { name: "Matte Blue Green", note: "Matte deep teal", hex: "#0f4f4b", images: photos("matte-blue-green", 4) },
      { name: "Coffee Brown", note: "Espresso brown", hex: "#5b3a22", images: photos("coffee-brown", 4) },
      { name: "Haze Blue", note: "Muted medium-light slate blue", hex: "#6f93bd", images: photos("haze-blue", 4) },
      { name: "Frosted Royal Blue", note: "Matte", hex: "#16338f", images: photos("frosted-royal-blue", 4) },
    ],
    gallery,
  },
  {
    name: "Gravix",
    slug: "gravix",
    tag: "New",
    category: "Electric Scooter",
    description:
      "An everyday electric scooter with a choice of 48 V, 60 V or 72 V, a 12-inch front wheel, and six colours to choose from.",
    alt: "Trideva Gravix electric scooter",
    sortOrder: -1,
    isFeatured: true,
    specs: { topSpeed: "25 km/h", voltage: "48 V / 60 V / 72 V", controller: "30 A" },
    featureGroups: [
      {
        title: "Wheels & brakes",
        items: [
          "12″ front iron rim",
          "Front disc brake",
          "Rear drum brake",
          "Front & rear tubeless tyres",
          "Front tyre 90/90-12",
          "Rear tyre 3.0-10",
        ],
      },
      rideFeatures,
      {
        title: "Suspension & finish",
        items: ["30-tube front fork", "Heavy-duty black adjustable rear shocks", "PU paint", "Passenger footrest"],
      },
    ],
    // Emerald Green and Chitu Silver have no matching photos yet; add them in Admin → Products.
    colors: [
      { name: "New Royal Blue", hex: "#1436c4", images: photos("new-royal-blue", 4) },
      { name: "Haze Blue", hex: "#6f9bc9", images: photos("haze-blue", 4) },
      { name: "Coffee Brown", hex: "#5b3018", images: photos("coffee-brown", 4) },
      { name: "Fiery Burgundy", hex: "#5a0a18", images: photos("fiery-burgundy", 4) },
      { name: "Emerald Green", hex: "#0f5c34", images: [] },
      { name: "Chitu Silver", hex: "#9a9ca3", images: [] },
    ],
    gallery,
  },
];

async function run() {
  await connectForScript();
  for (const m of models) {
    if (await Product.exists({ slug: m.slug })) {
      console.log(`• ${m.name} already exists, left unchanged`);
      continue;
    }
    await Product.create({ ...m, image: m.colors[0].images[0] });
    console.log(`✔ ${m.name} added (${m.colors.length} colours)`);
  }
  await disconnectDB();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
