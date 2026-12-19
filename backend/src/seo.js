/**
 * Server-side page shell for the React app (production only).
 *
 * Crawlers and AI tools that don't run JavaScript still get, for every page:
 *  - a unique <title>, description, canonical link and social tags
 *  - structured data (Organization, Product, FAQPage, BreadcrumbList)
 *  - the page's real text inside #root (React replaces it when it starts)
 * plus /robots.txt, /sitemap.xml and /llms.txt.
 *
 * The same data is embedded for the React app, so the home page draws the
 * scooters without waiting for an extra API request.
 */
import fs from "node:fs";
import path from "node:path";
import { Product } from "./models/Product.js";
import { CONTENT } from "./models/content.js";
import { getSettings } from "./models/Setting.js";
import { env } from "./config/env.js";

const SITE = "Trideva EV Industries";
const TTL = 60_000;
let cache = { at: 0, data: null };

async function loadData() {
  if (cache.data && Date.now() - cache.at < TTL) return cache.data;
  const [products, faqs, settingsDoc] = await Promise.all([
    Product.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 }).lean(),
    CONTENT.faqs.Model.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 }).lean(),
    getSettings(),
  ]);
  const { _id, key, createdAt, updatedAt, ...settings } = settingsDoc.toObject();
  const data = { products: products.map((p) => ({ ...p, id: String(p._id) })), faqs, settings };
  cache = { at: Date.now(), data };
  return data;
}

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
/** JSON that is safe inside a <script> tag. */
const safeJson = (v) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, "");
/** Public address for links: CLIENT_URL (your domain) when set, otherwise the address the request came in on. */
const origin = (req) => {
  const site = env.clientUrls.find((u) => u.startsWith("https://"));
  const base = env.isProd && site ? site : `${req.protocol}://${req.get("host")}`;
  return base.endsWith("/") ? base.slice(0, -1) : base;
};
const abs = (req, p) => (/^https?:\/\//.test(p) ? p : origin(req) + p);
const firstImage = (p) => p.colors?.find((c) => c.images?.length)?.images[0] || p.image || "";

const SPEC_LABELS = [
  ["topSpeed", "Top speed"],
  ["voltage", "Voltage"],
  ["controller", "Controller"],
  ["storage", "Under-seat storage"],
  ["range", "Range"],
  ["motor", "Motor"],
  ["battery", "Battery"],
  ["chargingTime", "Charging time"],
];
const specList = (p) => SPEC_LABELS.filter(([k]) => p.specs?.[k]).map(([k, l]) => [l, p.specs[k]]);

const NAV = [
  ["/", "Home"],
  ["/models", "Models"],
  ["/gallery", "Gallery"],
  ["/about", "About"],
  ["/b2b", "B2B"],
  ["/batteries", "Batteries"],
  ["/events", "Events"],
  ["/dealers", "Dealers"],
  ["/contact", "Contact"],
];

// ── Page text (plain, semantic HTML) ─────────────────────
const navHtml = () =>
  `<nav aria-label="Main"><ul>${NAV.map(([h, l]) => `<li><a href="${h}">${esc(l)}</a></li>`).join("")}</ul></nav>`;

const modelSummary = (p) => `<article><h3><a href="/models/${esc(p.slug)}">${esc(p.name)}</a></h3>
<p>${esc(p.description)}</p>
<ul>${specList(p).map(([l, v]) => `<li>${esc(l)}: ${esc(v)}</li>`).join("")}</ul>
${p.colors?.length ? `<p>Colours: ${p.colors.map((c) => esc(c.name)).join(", ")}</p>` : ""}</article>`;

const modelDetail = (p) => `<h1>${esc(p.name)}</h1>
<p>${esc(p.category)}</p>
<p>${esc(p.description)}</p>
${p.price > 0 ? `<p>Price from ₹${esc(p.price.toLocaleString("en-IN"))}</p>` : ""}
<h2>Key specifications</h2>
<ul>${specList(p).map(([l, v]) => `<li>${esc(l)}: ${esc(v)}</li>`).join("")}</ul>
${(p.featureGroups || []).map((g) => `<h2>${esc(g.title)}</h2><ul>${g.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`).join("")}
<h2>Colours</h2><ul>${(p.colors || []).map((c) => `<li>${esc(c.name)}${c.note ? ` (${esc(c.note)})` : ""}</li>`).join("")}</ul>`;

const faqHtml = (faqs) =>
  faqs.length ? `<h2>Frequently asked questions</h2>${faqs.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join("")}` : "";

const contactHtml = (s) => `<h2>Contact</h2>
<p>${s.phones.map((p) => `<a href="tel:${esc(p.replace(/[^\d+]/g, ""))}">${esc(p)}</a>`).join(", ")}${s.email ? ` · <a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ""}</p>
<p>${esc(s.addressLines.join(", "))}</p>
<p>${esc(s.hours)}</p>`;

const ABOUT =
  "Trideva EV Industries is a next-generation electric mobility company based in Nellore, Andhra Pradesh. Founded by K. Divya, we combine Indian engineering with global partnerships to bring sustainable, high-quality electric vehicles to riders in India and abroad.";
const FEATURES = "Both models include LED lights, hill hold assistance, cruise control, reverse gear, remote locking, a USB charging port and a parking function.";

// ── Structured data ──────────────────────────────────────
const orgLd = (req, s) => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE,
  url: origin(req) + "/",
  logo: abs(req, "/apple-touch-icon.png?v=2"),
  email: s.email || undefined,
  telephone: s.phones[0],
  address: { "@type": "PostalAddress", streetAddress: s.addressLines.slice(0, 2).join(", "), addressLocality: "Nellore", addressRegion: "Andhra Pradesh", postalCode: "524314", addressCountry: "IN" },
  sameAs: [s.facebook, s.instagram, s.youtube].filter(Boolean),
});

const productLd = (req, p) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: p.name,
  description: p.description,
  category: p.category,
  url: abs(req, `/models/${p.slug}`),
  image: (p.colors || []).flatMap((c) => c.images.slice(0, 1)).slice(0, 6).map((i) => abs(req, i)),
  brand: { "@type": "Brand", name: "Trideva" },
  color: (p.colors || []).map((c) => c.name).join(", "),
  additionalProperty: specList(p).map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
  ...(p.price > 0 && { offers: { "@type": "Offer", priceCurrency: "INR", price: p.price, availability: "https://schema.org/InStock" } }),
});

const faqLd = (faqs) =>
  faqs.length && {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };

const crumbsLd = (req, items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(req, p) })),
});

/**
 * The photo the home hero shows first (first model with photos, second colour;
 * keep in sync with Hero.tsx). Preloading it lets the browser fetch it before
 * the JavaScript has run.
 */
function heroImage(products) {
  const shots = products.map((x) => (x.colors || []).filter((c) => c.images?.length)).find((s) => s.length);
  const src = shots?.[1 % shots.length]?.images[0];
  if (!src) return null;
  // Keep in sync with catalogSrcSet() in frontend/src/lib/api.ts.
  const c = src.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+)$/);
  if (c) {
    const at = (w) => `${c[1]}f_auto,q_auto,c_limit,w_${w}/${c[2]}`;
    return { src: `${c[1]}f_auto,q_auto/${c[2]}`, srcset: `${at(700)} 700w, ${at(1400)} 1400w`, sizes: "(min-width: 1280px) 60vw, 100vw" };
  }
  const m = src.match(/^(\/uploads\/catalog\/[\w-]+)\.webp$/);
  return { src, srcset: m && !m[1].endsWith("-sm") ? `${m[1]}-sm.webp 700w, ${src} 1400w` : "", sizes: "(min-width: 1280px) 60vw, 100vw" };
}

// Share image, served from frontend/public. Kept as JPG since some social sites can't read WEBP/AVIF.
// Bump ?v= when the picture changes so WhatsApp, Facebook and others fetch the new one.
const OG_IMAGE = "/og-image.jpg?v=2";

// ── Routes ───────────────────────────────────────────────
function page(req, data) {
  const { products, faqs, settings: s } = data;
  const p = req.path.replace(/\/+$/, "") || "/";
  const names = products.map((x) => x.name).join(" and ") || "electric scooters";
  const base = { image: OG_IMAGE, ld: [orgLd(req, s)] };

  if (p === "/")
    return {
      ...base,
      preload: heroImage(products),
      title: `${SITE} | ${names} Electric Scooters`,
      description: `${SITE} makes the ${names} electric scooters in Nellore, Andhra Pradesh. Compare colours and specifications, book a test ride or become a dealer.`,
      body: `<h1>${esc(s.heroTitle)}</h1><p>${esc(s.heroText)}</p><h2>Our models</h2>${products.map(modelSummary).join("")}<p>${esc(FEATURES)}</p><h2>About Trideva</h2><p>${esc(ABOUT)}</p>${faqHtml(faqs)}${contactHtml(s)}`,
      ld: [orgLd(req, s), faqLd(faqs)].filter(Boolean),
    };

  if (p === "/models")
    return {
      ...base,
      title: `Electric scooter models: ${names} | ${SITE}`,
      description: `Compare the ${names} electric scooters: top speed, voltage, controller, storage, features and colours.`,
      body: `<h1>Find your ride</h1><p>Compare our electric scooters and book a test ride.</p>${products.map(modelSummary).join("")}`,
      ld: [...base.ld, crumbsLd(req, [["Home", "/"], ["Models", "/models"]])],
    };

  const m = p.match(/^\/models\/([^/]+)$/);
  if (m) {
    const prod = products.find((x) => x.slug === m[1]);
    if (!prod) return null;
    const specs = specList(prod).map(([l, v]) => `${l.toLowerCase()} ${v}`).join(", ");
    return {
      title: `${prod.name} electric scooter: specs, colours | ${SITE}`,
      description: `${prod.description} ${specs ? `Specifications: ${specs}.` : ""}`.trim().slice(0, 300),
      image: firstImage(prod) || base.image,
      body: modelDetail(prod),
      ld: [productLd(req, prod), crumbsLd(req, [["Home", "/"], ["Models", "/models"], [prod.name, `/models/${prod.slug}`]])],
    };
  }

  const simple = {
    "/technology": ["Technology and features", `Ride features on Trideva electric scooters: ${FEATURES}`, `<h1>Smart where it counts</h1><p>${esc(FEATURES)}</p><p>Tubeless tyres, adjustable rear shocks, front disc and rear drum brakes, PU paint and six colours for each model.</p>`],
    "/gallery": ["Gallery", "Photos of the Trideva StormX and Gravix electric scooters in every colour, plus close-ups of the details.", `<h1>Gallery</h1><p>Every angle, every colour, every detail.</p>`],
    "/about": ["About us", ABOUT, `<h1>About Trideva</h1><p>${esc(ABOUT)}</p><p>Alongside our StormX and GraviX electric scooters, we build lithium-ion battery packs (1.2 to 6 kWh) for vehicle makers, offer private-label manufacturing for businesses, and export to African countries and other international markets.</p><h2>Leadership</h2><ul><li>K. Divya, Founder</li><li>V. V. Sai Pradeep, Managing Director, Sales</li><li>V. Sai Sundeep, Managing Director, R&amp;D</li></ul><h2>Vision</h2><p>Trideva EV Industries aims to become a trusted name in electric mobility, taking clean, quiet, Indian-engineered scooters from Nellore to streets across India and international markets.</p>`],
    "/b2b": ["B2B and business orders", "Private-label electric vehicles from an Indian EV maker with over 10 years of experience: your logo, colours and graphics on selected models. Fleet orders, export to Africa and international markets, and lithium-ion battery supply.", `<h1>Trideva for business</h1><p>Trideva EV Industries is an Indian electric vehicle manufacturer with over 10 years of experience in the EV industry. We supply electric vehicles to businesses across India and export to African countries and other international markets.</p><h2>Private-label manufacturing</h2><p>Choose from the electric vehicle models in our catalogue and bring them to market under your own brand. Customise selected models with your company logo, brand colours and graphics. If you need specific features or configurations, we review your requirements and confirm what is possible for your chosen model.</p><p>We welcome enquiries from companies, dealers, distributors and importers.</p><ul><li>Delivery and fleets</li><li>Companies and institutions</li><li>Distributors</li><li>Export</li><li>Lithium-ion battery packs for vehicle makers</li></ul>`],
    "/batteries": ["Lithium-ion batteries, 1.2 kWh to 6 kWh", "Trideva manufactures lithium-ion battery packs from 1.2 kWh to 6 kWh for electric vehicles. Bulk and custom orders on request.", `<h1>Lithium-ion batteries</h1><p>We manufacture lithium-ion battery packs from 1.2 kWh to 6 kWh, for our scooters and for your business. Bulk and custom orders on request.</p>`],
    "/events": ["Events and videos", "Launches, rides and celebrations from Trideva EV Industries, on video.", `<h1>Events</h1><p>Launches, rides and celebrations from Trideva, on video.</p>`],
    "/dealers": ["Dealers and dealerships", "Find a Trideva electric scooter dealer near you, or apply to become a Trideva dealer in your city.", `<h1>Dealers</h1><p>Find a Trideva dealer near you, or bring the brand to your own city.</p>`],
    "/contact": ["Contact us", `Contact ${SITE} in Nellore, Andhra Pradesh: call ${s.phones[0] || ""}${s.email ? ` or email ${s.email}` : ""}.`, `<h1>Let's talk</h1>${contactHtml(s)}${faqHtml(faqs)}`],
  }[p];
  if (simple) {
    const [name, description, body] = simple;
    return {
      ...base,
      title: `${name} | ${SITE}`,
      description,
      body,
      ld: [...base.ld, crumbsLd(req, [["Home", "/"], [name, p]]), p === "/contact" && faqLd(faqs)].filter(Boolean),
    };
  }
  return null;
}

// ── Express handlers ─────────────────────────────────────
export function createSeo(distDir) {
  const template = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
  if (!template.includes("<!--seo-->") || !template.includes("<!--ssr-->")) {
    throw new Error("frontend/dist/index.html is missing the <!--seo--> / <!--ssr--> markers");
  }

  async function html(req, res, next) {
    try {
      const data = await loadData();
      // The admin console is a real app page, but search engines shouldn't list it.
      const admin = /^\/admin(\/|$)/.test(req.path);
      const pg = admin ? null : page(req, data);
      const found = !!pg;
      const v =
        pg ||
        (admin
          ? { title: `Admin | ${SITE}`, description: "Trideva admin console.", body: "<h1>Admin</h1>", image: OG_IMAGE, ld: [] }
          : { title: `Page not found | ${SITE}`, description: "This page doesn't exist.", body: "<h1>Page not found</h1>", image: OG_IMAGE, ld: [] });
      const url = abs(req, req.path);
      const head = [
        `<title>${esc(v.title)}</title>`,
        `<meta name="description" content="${esc(v.description)}" />`,
        found ? `<link rel="canonical" href="${esc(url)}" />` : `<meta name="robots" content="noindex" />`,
        `<meta property="og:site_name" content="${SITE}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:title" content="${esc(v.title)}" />`,
        `<meta property="og:description" content="${esc(v.description)}" />`,
        `<meta property="og:url" content="${esc(url)}" />`,
        `<meta property="og:image" content="${esc(abs(req, v.image))}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        ...(v.preload
          ? [`<link rel="preload" as="image" href="${esc(v.preload.src)}"${v.preload.srcset ? ` imagesrcset="${esc(v.preload.srcset)}" imagesizes="${esc(v.preload.sizes)}"` : ""} fetchpriority="high" />`]
          : []),
        ...v.ld.map((o) => `<script type="application/ld+json">${safeJson(o)}</script>`),
      ].join("\n    ");
      const boot = `<script>window.__TRIDEVA__=${safeJson({ products: data.products, settings: data.settings, faqs: data.faqs })}</script>`;
      const body = `<div class="ssr">${navHtml()}<main>${v.body}</main></div>`;
      res
        .status(found || admin ? 200 : 404)
        .set("Cache-Control", "no-cache")
        .type("html")
        .send(template.replace("<!--seo-->", head).replace("<!--ssr-->", body).replace("</body>", `${boot}\n</body>`));
    } catch (err) {
      next(err);
    }
  }

  function robots(req, res) {
    res.type("text/plain").send(
      [
        "# Search engines and AI assistants are welcome to read and cite this site.",
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin",
        "Disallow: /api/",
        "",
        `Sitemap: ${origin(req)}/sitemap.xml`,
        "",
      ].join("\n")
    );
  }

  async function sitemap(req, res, next) {
    try {
      const { products } = await loadData();
      const today = new Date().toISOString().slice(0, 10);
      const urls = [
        ...NAV.map(([h]) => [h, today]),
        ...products.map((p) => [`/models/${p.slug}`, new Date(p.updatedAt || Date.now()).toISOString().slice(0, 10)]),
      ];
      res.type("application/xml").send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map(([u, d]) => `  <url><loc>${esc(abs(req, u))}</loc><lastmod>${d}</lastmod></url>`)
          .join("\n")}\n</urlset>\n`
      );
    } catch (err) {
      next(err);
    }
  }

  async function llms(req, res, next) {
    try {
      const { products, faqs, settings: s } = await loadData();
      const o = origin(req);
      const md = [
        `# ${SITE}`,
        "",
        `> Electric scooter maker based in Nellore, Andhra Pradesh, India. Models: ${products.map((p) => p.name).join(", ")}. ${s.tagline}.`,
        "",
        ABOUT,
        "",
        "## Models",
        ...products.flatMap((p) => [
          "",
          `### [${p.name}](${o}/models/${p.slug})`,
          p.description,
          ...specList(p).map(([l, v]) => `- ${l}: ${v}`),
          ...(p.featureGroups || []).map((g) => `- ${g.title}: ${g.items.join("; ")}`),
          `- Colours: ${(p.colors || []).map((c) => c.name).join(", ")}`,
          p.price > 0 ? `- Price from: ₹${p.price.toLocaleString("en-IN")}` : "- Price: on request",
        ]),
        "",
        "## Pages",
        ...NAV.map(([h, l]) => `- [${l}](${o}${h})`),
        "",
        "## Contact",
        `- Phone: ${s.phones.join(", ")}`,
        s.email ? `- Email: ${s.email}` : "",
        `- Address: ${s.addressLines.join(", ")}`,
        `- Hours: ${s.hours}`,
        "- Test rides, dealership, B2B and battery enquiries: use the forms on the website.",
        "- Lithium-ion battery packs from 1.2 kWh to 6 kWh are manufactured by Trideva.",
        ...(faqs.length ? ["", "## FAQ", ...faqs.flatMap((f) => ["", `**${f.question}**`, f.answer])] : []),
        "",
      ].filter((l) => l !== "");
      res.type("text/markdown").send(md.join("\n").replace(/\n(#+ )/g, "\n\n$1") + "\n");
    } catch (err) {
      next(err);
    }
  }

  return { html, robots, sitemap, llms };
}
