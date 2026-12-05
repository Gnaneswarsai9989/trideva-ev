import { useI18n } from "@/i18n";
import { ArrowRight, BatteryCharging, Building2, Car, ClipboardList, Factory, Globe, Handshake, Layers, Package, Truck, Wrench, Zap } from "lucide-react";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { assetUrl, cdnImage } from "@/lib/api";
import { SectionHeader } from "./shared";

type Item = { icon: typeof Truck; title: string; text: string };

function IconList({ items }: { items: Item[] }) {
  const { t } = useI18n();
  return (
    <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ icon: Icon, title, text }) => (
        <li key={title} className="reveal flex gap-4 border-t border-black/10 py-6">
          <Icon className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
          <div>
            <h3 className="text-lg font-semibold">{t(title)}</h3>
            <p className="mt-1 text-muted-foreground">{t(text)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  const { t } = useI18n();
  return (
    <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.title} className="reveal glass rounded-4xl p-7">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{i + 1}</span>
          <h3 className="mt-5 text-lg font-semibold">{t(s.title)}</h3>
          <p className="mt-1 text-muted-foreground">{t(s.text)}</p>
        </li>
      ))}
    </ol>
  );
}

function Cta({ title, text, button, onClick, image }: { title: string; text: string; button: string; onClick: () => void; image?: string }) {
  return (
    <div className="reveal relative isolate overflow-hidden rounded-5xl bg-[#0d1216] px-7 py-14 text-white md:px-14 md:py-20">
      <div aria-hidden className="absolute -right-24 top-0 -z-10 h-full w-2/3 bg-emerald-500/25 blur-[90px]" />
      {image && <img src={image} alt="" loading="lazy" className="pointer-events-none absolute -bottom-4 right-0 -z-10 hidden w-[46%] lg:block" />}
      <div className="max-w-xl">
        <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">{title}</h2>
        <p className="mt-5 text-lg text-white/75">{text}</p>
        <button className="btn-pill mt-8 bg-white px-7 text-foreground hover:bg-white/90" onClick={onClick}>
          {button} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// ── B2B ─────────────────────────────────────────────────
const b2bWho: Item[] = [
  { icon: Truck, title: "Delivery and fleets", text: "Electric scooters for delivery, last-mile and field teams." },
  { icon: Building2, title: "Companies and institutions", text: "Scooters for staff, campuses and corporate mobility programmes." },
  { icon: Handshake, title: "Distributors", text: "Partner with us to bring Trideva to a new region." },
  { icon: Globe, title: "Export", text: "Orders for customers and partners outside India." },
  { icon: Factory, title: "Vehicle makers", text: "Lithium-ion battery packs for your own electric vehicles." },
  { icon: Wrench, title: "After-sales support", text: "Spares and service support for business customers." },
];

const b2bSteps = [
  { title: "Share your needs", text: "Tell us the model, quantity and where you need them." },
  { title: "Get a quote", text: "Our team sends pricing and delivery timelines." },
  { title: "Try before you buy", text: "Test the scooters with your team before you order." },
  { title: "Delivery and support", text: "We deliver and stay in touch for service." },
];

export function B2B() {
  const { t } = useI18n();
  const { openEnquiry } = useEnquiry();
  const enquire = () => openEnquiry({ type: "b2b", title: t("Business enquiry") });
  return (
    <>
      <section aria-labelledby="b2b-who" className="py-16 md:py-20">
        <div className="container">
          <SectionHeader id="b2b-who" title={t("Built for business.")} lead={t("From a few scooters for your team to large fleet orders, we work directly with businesses.")} />
          <IconList items={b2bWho} />
        </div>
      </section>
      <section aria-labelledby="b2b-how" className="aurora relative py-16 md:py-20">
        <div className="container">
          <SectionHeader id="b2b-how" title={t("How it works")} />
          <Steps steps={b2bSteps} />
        </div>
      </section>
      <section aria-label={t("Business enquiry")} className="container py-16 md:py-20">
        <Cta
          title={t("Let's work together.")}
          text={t("Tell us about your business and what you need. Our team will get back to you with a quote.")}
          button={t("Send a business enquiry")}
          onClick={enquire}
          image={assetUrl(cdnImage("catalog/new-royal-blue-1.webp"))}
        />
      </section>
    </>
  );
}

// ── Batteries ───────────────────────────────────────────
/** Capacity range the client manufactures. Edit here if it changes. */
const BATTERY_MIN = 1.2;
const BATTERY_MAX = 6;

const batteryWhy: Item[] = [
  { icon: Factory, title: "Made by Trideva", text: "We manufacture our own lithium-ion battery packs." },
  { icon: Layers, title: "1.2 kWh to 6 kWh", text: "A range of capacities to match your vehicle or use." },
  { icon: Zap, title: "Lithium-ion cells", text: "Lighter and longer-lasting than lead-acid batteries." },
  { icon: Handshake, title: "Direct from the maker", text: "Talk to our team directly about your requirement." },
  { icon: Car, title: "For electric vehicles", text: "Packs for electric scooters, bikes and other light EVs." },
  { icon: Package, title: "Bulk and custom orders", text: "Supply for dealers, vehicle makers and fleets." },
];

const batterySteps = [
  { title: "Tell us the use", text: "The vehicle or equipment the battery is for." },
  { title: "Voltage and capacity", text: "The voltage and capacity you need, from 1.2 kWh to 6 kWh." },
  { title: "Quantity", text: "How many packs you need, and how often." },
  { title: "Get a quote", text: "Our team will reply with pricing and lead time." },
];

function CapacityScale() {
  const { t } = useI18n();
  const marks = [1.2, 2, 3, 4, 5, 6];
  return (
    <div className="reveal glass rounded-5xl p-7 md:p-12">
      <div className="flex items-center gap-3 text-primary">
        <BatteryCharging className="h-6 w-6" />
        <span className="text-sm font-semibold uppercase tracking-wider">{t("Capacity range")}</span>
      </div>
      <p className="mt-4 text-[clamp(2.5rem,7vw,5rem)] font-bold leading-none tracking-[-0.04em]">
        {BATTERY_MIN}<span className="text-muted-foreground"> – </span>{BATTERY_MAX}
        <span className="ml-2 text-[0.45em] font-semibold text-muted-foreground">kWh</span>
      </p>
      <p className="mt-4 max-w-xl text-muted-foreground">{t("Lithium-ion battery packs manufactured by Trideva.")}</p>
      <div className="mt-10" aria-hidden>
        <div className="relative h-14 rounded-2xl border-2 border-foreground/80 p-1.5 pr-1.5 after:absolute after:-right-2.5 after:top-1/2 after:h-6 after:w-2 after:-translate-y-1/2 after:rounded-r after:bg-foreground/80">
          <div className="h-full rounded-xl bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-600" />
        </div>
        <div className="relative mt-3 h-5 text-sm text-muted-foreground">
          {marks.map((m) => (
            <span key={m} className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full" style={{ left: `${((m - BATTERY_MIN) / (BATTERY_MAX - BATTERY_MIN)) * 100}%` }}>
              {m}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Batteries() {
  const { t } = useI18n();
  const { openEnquiry } = useEnquiry();
  const enquire = () => openEnquiry({ type: "battery", title: t("Battery enquiry") });
  return (
    <>
      <section aria-label={t("Capacity range")} className="container pt-16 md:pt-20">
        <CapacityScale />
      </section>
      <section aria-labelledby="battery-why" className="py-16 md:py-20">
        <div className="container">
          <SectionHeader id="battery-why" title={t("Power you can count on.")} />
          <IconList items={batteryWhy} />
        </div>
      </section>
      <section aria-labelledby="battery-order" className="aurora relative py-16 md:py-20">
        <div className="container">
          <SectionHeader id="battery-order" title={t("Ordering batteries")} lead={t("Share these details and we'll recommend the right pack.")} />
          <Steps steps={batterySteps} />
        </div>
      </section>
      <section aria-label={t("Battery enquiry")} className="container py-16 md:py-20">
        <Cta
          title={t("Need batteries?")}
          text={t("Tell us the capacity and quantity you need. Our team will get back to you with a quote.")}
          button={t("Request a battery quote")}
          onClick={enquire}
        />
      </section>
    </>
  );
}
