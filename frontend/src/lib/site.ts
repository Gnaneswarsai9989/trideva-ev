export type SiteSettings = {
  tagline: string;
  heroTitle: string;
  heroText: string;
  /** Giant word behind the scooter on the home page. Empty shows the model name. */
  heroWord: string;
  announcement: string;
  announcementLink: string;
  welcomePopup: boolean;
  email: string;
  phones: string[];
  whatsapp: string;
  hours: string;
  addressLines: string[];
  lat: number;
  lng: number;
  mapsLink: string;
  facebook: string;
  instagram: string;
  youtube: string;
  /** X (Twitter) profile link. */
  x: string;
  /** Brand film: short muted loop and the full film. Empty uses the bundled videos. */
  filmPreview: string;
  filmVideo: string;
  /** Festive theme from Admin → Themes ("none", "auto" or a theme id). */
  theme: string;
  /** Custom greeting; empty uses the theme's own. */
  themeGreeting: string;
  themeGreetingOn: boolean;
};

export const SITE_NAME = "Trideva EV Industries";

/** Shown until settings load (edit the live values in Admin → Website). */
export const defaultSettings: SiteSettings = {
  tagline: "From Creation to Revolution",
  heroTitle: "Electric. Effortless.",
  heroWord: "",
  heroText: "Electric scooters engineered for the way India moves: quiet, clean and ready for every street.",
  announcement: "",
  announcementLink: "",
  welcomePopup: false,
  email: "Info@tridevaev.in",
  phones: ["+91 6281142964", "+91 9492910123", "+91 9885352187"],
  whatsapp: "",
  hours: "Mon – Sat · 9:00 AM – 6:00 PM",
  addressLines: ["Building No. 1-c-4-82/1, Gudipallipadu", "Arundhathiwada, Indukurupeta", "Nellore, Andhra Pradesh 524314"],
  lat: 14.455508,
  lng: 80.050677,
  mapsLink: "https://maps.app.goo.gl/UhjwtX45gyEqupqJ8",
  filmPreview: "",
  filmVideo: "",
  theme: "none",
  themeGreeting: "",
  themeGreetingOn: true,
  facebook: "",
  instagram: "",
  youtube: "",
  x: "",
};

type Base = { _id: string; isActive: boolean; sortOrder: number };
export type Faq = Base & { question: string; answer: string };
export type Testimonial = Base & { name: string; city: string; product: string; text: string; rating: number; image: string };
export type GalleryImage = Base & { title: string; image: string; fit: "cover" | "contain" };
export type Dealer = Base & { name: string; city: string; state: string; address: string; phone: string; email: string; mapUrl: string };
/** A video story: Instagram/YouTube link or uploaded video, with a heading and text. */
export type EventItem = Base & { title: string; description: string; video: string; image: string; date: string; location: string };
export type ContentMap = { faqs: Faq; testimonials: Testimonial; gallery: GalleryImage; dealers: Dealer; events: EventItem };
export type ContentType = keyof ContentMap;

export const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;

/** wa.me needs the country code; a bare 10-digit number is treated as Indian. */
export const waHref = (p: string, text = "Hi Trideva, I'd like to know more about your electric scooters.") => {
  const d = p.replace(/\D/g, "");
  return `https://wa.me/${d.length === 10 ? `91${d}` : d}?text=${encodeURIComponent(text)}`;
};

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
