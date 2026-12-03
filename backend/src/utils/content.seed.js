/** Starter FAQs and gallery, from the product posters. Run with `npm run seed:content`. Skips lists that already have items. */
import { connectForScript, disconnectDB } from "../config/db.js";
import { CONTENT } from "../models/content.js";

const faqs = [
  ["Which models do you offer?", "We currently offer two electric scooters: StormX and Gravix. Each comes in six colours."],
  ["What is the top speed?", "Both StormX and Gravix have a speed of 25 km/h."],
  ["What is the difference between StormX and Gravix?", "StormX has 12-inch wheels front and rear, 45 L of under-seat storage and comes in 60 V / 72 V. Gravix comes in 48 V / 60 V / 72 V, with a 12-inch front iron rim and a 3.0-10 rear tyre."],
  ["What features are included?", "Both models include LED lights, hill hold assistance, cruise control, reverse gear, remote locking, a USB charging port and a parking function."],
  ["How do I book a test ride?", "Tap “Book a test ride” on any page, pick your model and leave your phone number. Our team will call you to arrange it."],
  ["How can I become a dealer?", "Open the Dealers page and choose “Become a dealer”. Tell us about your business and city and we will get in touch."],
];

const c = (name, title, fit = "contain") => ({ image: `/uploads/catalog/${name}.webp`, title, fit });
const gallery = [
  c("detail-led", "LED lights", "cover"),
  c("fiery-burgundy-1", "Fiery Burgundy"),
  c("frosted-royal-blue-2", "Frosted Royal Blue"),
  c("detail-display", "Digital display", "cover"),
  c("coffee-brown-2", "Coffee Brown"),
  c("matte-blue-green-2", "Matte Blue Green"),
  c("detail-disc-brake", "Front disc brake", "cover"),
  c("haze-blue-3", "Haze Blue"),
  c("metallic-grey-2", "Metallic Grey"),
  c("new-royal-blue-1", "New Royal Blue"),
  c("detail-remote", "Remote locking", "cover"),
  c("detail-usb", "USB charging port", "cover"),
];

async function run() {
  await connectForScript();
  for (const [type, items] of [
    ["faqs", faqs.map(([question, answer]) => ({ question, answer }))],
    ["gallery", gallery],
  ]) {
    const { Model } = CONTENT[type];
    if (await Model.exists({})) {
      console.log(`• ${type}: already has items, left unchanged`);
      continue;
    }
    await Model.insertMany(items.map((x, i) => ({ ...x, sortOrder: i })));
    console.log(`✔ ${type}: added ${items.length}`);
  }
  await disconnectDB();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
