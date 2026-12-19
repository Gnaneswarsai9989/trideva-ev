import { useI18n } from "@/i18n";
import { ArrowRight, BadgeCheck, Gift, Megaphone, PartyPopper, Store, BatteryCharging, Brush, Building2, Car, Factory, Globe, Handshake, Layers, Package, Palette, Settings2, Stamp, Truck, Wrench, Zap } from "lucide-react";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { assetUrl, cdnImage } from "@/lib/api";
import { SectionHeader } from "./shared";
import ModelName from "@/components/product/ModelName";
import mallPhoto from "@/assets/brochure/mall-cmr.webp";

type Item = { icon: typeof Truck; title: string; text: string };

function IconList({ items }: { items: Item[] }) {
  const { t } = useI18n();
  return (
    <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ icon: Icon, title, text }) => (
        <li key={title} className="reveal flex gap-4 border-t border-line/10 py-6">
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
        <button className="btn-pill mt-8 bg-white px-7 text-neutral-900 hover:bg-white/90" onClick={onClick}>
          {button} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// ── B2B ─────────────────────────────────────────────────
const brandOptions: Item[] = [
  { icon: Stamp, title: "Your logo", text: "Your company logo on selected models." },
  { icon: Palette, title: "Brand colours", text: "Paint the vehicles in your brand colours." },
  { icon: Brush, title: "Graphics", text: "Your own decals and graphics." },
  { icon: Settings2, title: "Features and configurations", text: "Tell us what you need and we'll confirm what's possible for your chosen model." },
];

const facts = [
  { value: "10+", label: "Years in the EV industry" },
  { value: "India", label: "Supplying businesses nationwide" },
  { value: "Africa+", label: "Exporting to African and international markets" },
];

/** Who Trideva is for business buyers, and the private-label offer. */
function PrivateLabel() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="b2b-label" className="relative py-16 md:py-24">
      <div className="container grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="reveal">
          <span className="eyebrow mb-5">{t("Private-label manufacturing")}</span>
          <h2 id="b2b-label" className="section-title">
            {t("Your brand.")} <span className="text-gradient">{t("Our build.")}</span>
          </h2>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            <p>{t("Trideva EV Industries is an Indian electric vehicle manufacturer with over 10 years of experience in the EV industry. We supply electric vehicles to businesses across India and export to African countries and other international markets.")}</p>
            <p>{t("Choose from the electric vehicle models in our catalogue and bring them to market under your own brand. Our private-label manufacturing options allow you to customise selected models with your company logo, brand colours and graphics. If your business requires specific features or vehicle configurations, we can review your requirements and confirm what's possible for your chosen model.")}</p>
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-3">
            {facts.map((f) => (
              <div key={f.label} className="glass rounded-3xl p-4 md:p-5">
                <dt className="sr-only">{t(f.label)}</dt>
                <dd className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">{t(f.value)}</dd>
                <dd className="mt-1 text-xs leading-snug text-muted-foreground md:text-sm">{t(f.label)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="reveal relative">
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-emerald-400/25 via-cyan-400/15 to-indigo-500/20 blur-3xl" />
          <div className="glass-strong rounded-5xl p-6 md:p-8">
            <div className="flex items-center gap-3">
              <BadgeCheck className="h-6 w-6 text-primary" />
              <h3 className="text-lg font-semibold">{t("What you can customise")}</h3>
            </div>
            <ul className="mt-6 space-y-3">
              {brandOptions.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4 rounded-3xl bg-surface/60 p-4 ring-1 ring-line/[0.06]">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="font-semibold">{t(title)}</div>
                    <p className="mt-0.5 text-sm text-muted-foreground">{t(text)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-line/10 pt-5 text-sm text-muted-foreground">
              {t("We welcome enquiries from companies, dealers, distributors and importers looking to launch or expand their own electric vehicle product line.")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const b2bWho: Item[] = [
  { icon: Truck, title: "Delivery and fleets", text: "Electric scooters for delivery, last-mile and field teams." },
  { icon: Building2, title: "Companies and institutions", text: "Scooters for staff, campuses and corporate mobility programmes." },
  { icon: Handshake, title: "Distributors", text: "Partner with us to bring Trideva to a new region." },
  { icon: Globe, title: "Importers and export", text: "We export to African countries and other international markets." },
  { icon: Factory, title: "Vehicle makers", text: "Lithium-ion battery packs for your own electric vehicles." },
  { icon: Wrench, title: "After-sales support", text: "Spares and service support for business customers." },
];

const b2bSteps = [
  { title: "Share your needs", text: "Tell us the model, quantity and where you need them." },
  { title: "Get a quote", text: "Our team sends pricing and delivery timelines." },
  { title: "Try before you buy", text: "Test the scooters with your team before you order." },
  { title: "Delivery and support", text: "We deliver and stay in touch for service." },
];

const mallPoints: Item[] = [
  { icon: Store, title: "In-mall scooter displays", text: "Our models showcased in high-footfall spaces." },
  { icon: Gift, title: "Festive campaigns", text: "Lucky dips, draws and seasonal offers." },
  { icon: PartyPopper, title: "Shopper engagement", text: "A prize that draws crowds to the mall." },
  { icon: Megaphone, title: "Brand co-promotion", text: "Joint visibility for the mall and Trideva." },
];

/** Retail partnerships: shopping malls (brochure page 14). */
function RetailPartners() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="b2b-malls" className="py-16 md:py-20">
      <div className="container grid items-center gap-10 lg:grid-cols-[1fr_0.8fr] lg:gap-16">
        <div className="reveal">
          <span className="eyebrow mb-5">{t("Retail partnerships")}</span>
          <h2 id="b2b-malls" className="section-title">{t("Ready to collaborate with shopping malls.")}</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {t("Trideva EV partners with shopping malls to bring electric mobility right where families shop. Live scooter displays, festive offers and engaging campaigns turn footfall into real interest.")}
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {mallPoints.map(({ icon: Icon, title, text }) => (
              <li key={title} className="glass flex gap-4 rounded-3xl p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
                <div>
                  <div className="font-semibold">{t(title)}</div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{t(text)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <figure className="reveal relative mx-auto w-full max-w-sm">
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-amber-300/30 via-rose-300/20 to-emerald-300/30 blur-3xl" />
          <img src={mallPhoto} alt={t("Trideva EV Christmas Lucky Dip at CMR Shopping Mall")} loading="lazy" className="aspect-[9/16] w-full rounded-5xl object-cover shadow-2xl ring-1 ring-line/10" />
          <figcaption className="glass-strong absolute inset-x-4 bottom-4 rounded-3xl p-4">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{t("Now live at")}</span>
            <div className="mt-1 text-lg font-bold">CMR Shopping Mall</div>
            <p className="text-sm text-muted-foreground">{t("Trideva EV Christmas Lucky Dip")}</p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export function B2B() {
  const { t } = useI18n();
  const { openEnquiry } = useEnquiry();
  const enquire = () => openEnquiry({ type: "b2b", title: t("Business enquiry") });
  return (
    <>
      <PrivateLabel />
      <section aria-labelledby="b2b-who" className="py-16 md:py-20">
        <div className="container">
          <SectionHeader id="b2b-who" title={t("Built for business.")} lead={t("From a few scooters for your team to large fleet orders, we work directly with businesses.")} />
          <IconList items={b2bWho} />
        </div>
      </section>
      <RetailPartners />
      <section aria-labelledby="b2b-how" className="aurora relative py-16 md:py-20">
        <div className="container">
          <SectionHeader id="b2b-how" title={t("How it works")} />
          <Steps steps={b2bSteps} />
        </div>
      </section>
      <section aria-label={t("Business enquiry")} className="container py-16 md:py-20">
        <Cta
          title={t("Launch your own EV line.")}
          text={t("We welcome enquiries from companies, dealers, distributors and importers looking to launch or expand their own electric vehicle product line.")}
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

const RANGE_MIN = 50;
const RANGE_MAX = 250;
const ranges = [
  { name: "StormX", max: 250, photo: "metallic-grey-1" },
  { name: "GraviX", max: 150, photo: "new-royal-blue-1" },
];

/** Highlighted energy panel from the brochure's Battery Packs page. */
function EnergyPanel() {
  const { t } = useI18n();
  const marks = [1.2, 2, 3, 4, 5, 6];
  return (
    <div className="reveal relative isolate overflow-hidden rounded-5xl bg-[#06110d] text-white shadow-2xl shadow-emerald-900/30 ring-1 ring-emerald-400/20">
      <div aria-hidden className="absolute -left-32 -top-32 -z-10 h-[30rem] w-[30rem] rounded-full bg-emerald-500/25 blur-[120px]" />
      <div aria-hidden className="absolute -bottom-40 right-0 -z-10 h-[26rem] w-[34rem] rounded-full bg-cyan-500/15 blur-[120px]" />
      <div aria-hidden className="noise absolute inset-0 -z-10" />

      <div className="grid gap-10 p-7 md:p-12 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:p-14">
        {/* Capacity */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
            <Zap className="h-3.5 w-3.5" /> {t("Energy")}
          </span>
          <h2 className="mt-5 text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.02] tracking-[-0.04em]">{t("Battery packs")}</h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/70">{t("Trideva builds lithium-ion battery packs for its own scooters and for vehicle makers and businesses.")}</p>

          <p className="mt-8 bg-gradient-to-r from-emerald-300 via-emerald-400 to-cyan-300 bg-clip-text text-[clamp(3rem,8vw,5.5rem)] font-extrabold leading-none tracking-[-0.05em] text-transparent">
            {BATTERY_MIN}–{BATTERY_MAX}<span className="ml-2 text-[0.42em] font-bold">kWh</span>
          </p>
          <p className="mt-2 text-sm font-semibold uppercase tracking-[0.2em] text-white/60">{t("Lithium-ion capacity range")}</p>

          {/* Charging battery */}
          <div className="mt-8" aria-hidden>
            <div className="relative h-16 rounded-2xl border-2 border-white/70 p-1.5 after:absolute after:-right-3 after:top-1/2 after:h-7 after:w-2 after:-translate-y-1/2 after:rounded-r after:bg-white/70">
              <div className="battery-charge relative h-full overflow-hidden rounded-xl bg-gradient-to-r from-emerald-400 via-emerald-500 to-cyan-400 shadow-[0_0_30px_rgba(52,211,153,0.55)]">
                <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/35 to-transparent" />
              </div>
              <Zap className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 fill-white text-white drop-shadow" />
            </div>
            <div className="relative mt-3 h-5 text-sm text-white/55">
              {marks.map((m) => (
                <span key={m} className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full" style={{ left: `${((m - BATTERY_MIN) / (BATTERY_MAX - BATTERY_MIN)) * 100}%` }}>
                  {m}
                </span>
              ))}
            </div>
          </div>

          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-sm font-medium text-white/85 backdrop-blur">
            <Package className="h-4 w-4 text-emerald-300" /> {t("Bulk & custom orders available on request")}
          </p>
        </div>

        {/* Range per charge */}
        <div className="flex flex-col justify-center gap-4">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/60">{t("Range per charge")}</p>
          {ranges.map((r) => (
            <div key={r.name} className="flex items-center gap-5 rounded-4xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl">
              <img src={assetUrl(cdnImage(`catalog/${r.photo}.webp`))} alt="" loading="lazy" className="h-20 w-28 shrink-0 object-contain drop-shadow-[0_12px_14px_rgba(0,0,0,0.5)]" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-lg font-semibold"><ModelName name={r.name} /></span>
                  <span className="text-2xl font-bold tracking-tight">{RANGE_MIN}–{r.max} <span className="text-sm font-semibold text-white/60">km</span></span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10" aria-hidden>
                  <div className="range-grow h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" style={{ width: `${(r.max / RANGE_MAX) * 100}%` }} />
                </div>
                <p className="mt-2 text-xs text-white/50">{t("Up to {km} km on a single charge", { km: r.max })}</p>
              </div>
            </div>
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
        <EnergyPanel />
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
