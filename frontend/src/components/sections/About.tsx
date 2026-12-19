import { useI18n } from "@/i18n";
import { Link } from "react-router-dom";
import { ArrowRight, BatteryCharging, Bike, Factory, Gauge, Globe, Handshake, KeyRound, Palette, Sparkles, Zap } from "lucide-react";
import { assetUrl, cdnImage } from "@/lib/api";
import emblem3d from "@/assets/about/emblem-3d.webp";
import keyFull from "@/assets/about/key.webp";
import keyClose from "@/assets/about/key-closeup.webp";
import divya from "@/assets/brochure/leader-divya.webp";
import saiPradeep from "@/assets/brochure/leader-sai-pradeep.webp";
import saiSundeep from "@/assets/brochure/leader-sai-sundeep.webp";

const c = (n: string) => assetUrl(cdnImage(`catalog/${n}.webp`));

/** Figures from the 2026 brochure. */
const stats = [
  { icon: Bike, value: "2", label: "Scooter models", note: "StormX & GraviX" },
  { icon: Palette, value: "12", label: "Colour options", note: "Six for each model" },
  { icon: BatteryCharging, value: "1.2–6 kWh", label: "Lithium-ion packs", note: "Built in-house, bulk & custom" },
  { icon: Gauge, value: "50–250 km", label: "Range per charge", note: "StormX up to 250 km, GraviX up to 150 km" },
];

const leaders = [
  { name: "K. Divya", role: "Founder", photo: divya },
  { name: "V. V. Sai Pradeep", role: "Managing Director · Sales", photo: saiPradeep },
  { name: "V. Sai Sundeep", role: "Managing Director · R&D", photo: saiSundeep },
];

const mission = [
  "Engineer electric scooters that are quiet, clean and ready for every Indian street.",
  "Make sustainable, high-quality electric vehicles accessible to riders, families and businesses.",
  "Combine Indian engineering with global partnerships to deliver dependable quality.",
  "Grow together with our dealers, fleet partners and export markets in India, Africa and beyond.",
];

const why = [
  { icon: Globe, text: "Indian engineering, global partnerships — designed and built from Nellore, Andhra Pradesh." },
  { icon: Sparkles, text: "Feature-rich as standard — hill hold, cruise control, reverse gear, remote locking, USB charging and parking function." },
  { icon: Zap, text: "Choice of voltage — 48 V, 60 V and 72 V options to suit your daily ride." },
  { icon: Palette, text: "Twelve colour options across two models, finished in durable PU paint." },
  { icon: BatteryCharging, text: "In-house lithium-ion packs from 1.2 to 6 kWh, with bulk and custom orders." },
  { icon: Factory, text: "Private-label manufacturing for fleets, institutions, distributors and exporters." },
  { icon: KeyRound, text: "Signature design details — down to a key shaped by our own emblem." },
];

function Story({ home }: { home?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2">
      <div className="reveal relative order-last grid grid-cols-2 gap-4 lg:order-none">
        <div className="col-span-2 rounded-4xl bg-gradient-to-br from-[#ead9cd] to-[#f6efe9] dark:from-[#3b2c22] dark:to-[#1d1712] p-6">
          <img src={c("coffee-brown-2")} alt={t("Trideva scooter in {color}", { color: t("Coffee Brown") })} loading="lazy" className="aspect-[16/10] w-full object-contain" />
        </div>
        <div className="rounded-4xl bg-gradient-to-br from-[#cfdff0] to-[#eef4fa] dark:from-[#1f3147] dark:to-[#131b26] p-4">
          <img src={c("haze-blue-4")} alt={t("Trideva scooter in {color}", { color: t("Haze Blue") })} loading="lazy" className="aspect-square w-full object-contain" />
        </div>
        <div className="rounded-4xl bg-gradient-to-br from-[#e6cdd1] to-[#f8eeef] dark:from-[#3e1f26] dark:to-[#1e1215] p-4">
          <img src={c("fiery-burgundy-3")} alt={t("Trideva scooter in {color}", { color: t("Fiery Burgundy") })} loading="lazy" className="aspect-square w-full object-contain" />
        </div>
      </div>
      <div className="reveal">
        <span className="eyebrow mb-5">{t("Who we are")}</span>
        <h2 id="about-title" className="section-title">
          {t("From creation to")} <span className="text-primary">{t("revolution.")}</span>
        </h2>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          {t("Trideva EV Industries is a next-generation electric mobility company based in Nellore, Andhra Pradesh. Founded by K. Divya, we combine Indian engineering with global partnerships to bring sustainable, high-quality electric vehicles to riders in India and abroad.")}
        </p>
        {home ? (
          <Link to="/about" className="btn-primary mt-8">
            {t("Our story")} <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            {t("Alongside our StormX and GraviX electric scooters, we build lithium-ion battery packs for vehicle makers, offer private-label manufacturing for businesses, and export to African countries and other international markets.")}
          </p>
        )}
      </div>
    </div>
  );
}

export default function About({ home }: { home?: boolean }) {
  const { t } = useI18n();
  return (
    <section id="about" aria-labelledby="about-title" className="aurora relative py-20 md:py-28">
      <div className="container">
        <Story home={home} />
        {!home && (
          <>
            {/* A decade of expertise, in figures */}
            <div className="reveal mt-24">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{t("Trideva EV")}</p>
              <h2 className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight md:text-3xl">{t("A decade of expertise, innovation & excellence in electric mobility.")}</h2>
            </div>
            <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map(({ icon: Icon, value, label, note }) => (
                <div key={label} className="reveal glass rounded-4xl p-6">
                  <Icon className="h-6 w-6 text-primary" />
                  <dd className="mt-4 text-3xl font-bold tracking-tight">{value}</dd>
                  <dt className="mt-1 font-semibold">{t(label)}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">{t(note)}</dd>
                </div>
              ))}
            </dl>

            {/* Leadership */}
            <div className="reveal mt-24">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{t("The people behind Trideva")}</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{t("Leadership")}</h2>
            </div>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {leaders.map((l) => (
                <li key={l.name} className="reveal group">
                  <figure className="glass overflow-hidden rounded-5xl">
                    <div className="relative aspect-[4/4.4] overflow-hidden bg-gradient-to-b from-emerald-100 via-slate-100 to-cyan-100 dark:from-emerald-950 dark:via-slate-900 dark:to-cyan-950">
                      <div aria-hidden className="absolute inset-x-[12%] bottom-[-20%] aspect-square rounded-full bg-white/70 blur-2xl dark:bg-emerald-400/10" />
                      <img src={l.photo} alt={l.name} loading="lazy" className="absolute inset-x-0 bottom-0 mx-auto h-[96%] w-auto object-contain object-bottom transition-transform duration-700 group-hover:scale-[1.03]" />
                    </div>
                    <figcaption className="px-6 py-5">
                      <div className="text-xl font-semibold tracking-tight">{l.name}</div>
                      <div className="mt-1 text-sm font-semibold uppercase tracking-[0.12em] text-primary">{t(l.role)}</div>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>

            {/* Signature design: the key shaped by the emblem */}
            <div className="reveal relative isolate mt-24 overflow-hidden rounded-5xl bg-[#0b0f13] text-white ring-1 ring-white/10">
              <div aria-hidden className="absolute -left-24 top-1/2 -z-10 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-emerald-500/20 blur-[110px]" />
              <div aria-hidden className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-white/[0.06] blur-[90px]" />
              <div className="grid items-center gap-10 p-8 md:p-12 lg:grid-cols-[1fr_1.1fr] lg:gap-6 lg:p-16">
                <div>
                  <span className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 backdrop-blur-xl">{t("Signature design")}</span>
                  <h2 className="mt-5 text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.02] tracking-[-0.04em]">
                    {t("Our logo")} <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">{t("shaped our key.")}</span>
                  </h2>
                  <p className="mt-5 max-w-md text-lg leading-relaxed text-white/70">
                    {t("The rising figure and sweeping wings of the Trideva emblem are carried straight into the key you hold every day. A small detail that tells you this scooter was designed with intent.")}
                  </p>
                  <div className="mt-8 flex items-center gap-4">
                    <span className="grid h-24 w-24 place-items-center rounded-3xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur-xl">
                      <img src={emblem3d} alt={t("Trideva emblem")} loading="lazy" className="h-full w-full object-contain" />
                    </span>
                    <ArrowRight className="h-6 w-6 text-emerald-400" aria-hidden />
                    <span className="grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-b from-white to-slate-300 p-2 shadow-lg shadow-black/40">
                      <img src={keyFull} alt="" loading="lazy" className="h-full w-full object-contain" />
                    </span>
                  </div>
                </div>
                <div className="relative">
                  <div aria-hidden className="absolute inset-[12%] rounded-full bg-gradient-to-br from-white/15 to-emerald-400/10 blur-3xl" />
                  <img src={keyClose} alt={t("Trideva scooter key shaped like the Trideva emblem")} loading="lazy" className="relative mx-auto w-full max-w-xl object-contain drop-shadow-[0_40px_40px_rgba(0,0,0,0.6)]" />
                </div>
              </div>
            </div>

            {/* Vision and mission */}
            <div className="mt-24 grid gap-5 md:grid-cols-2">
              <div className="reveal relative isolate overflow-hidden rounded-4xl bg-[#0d1216] p-9 text-white ring-1 ring-white/10">
                <div aria-hidden className="absolute -right-16 -top-16 -z-10 h-56 w-56 rounded-full bg-emerald-500/30 blur-3xl" />
                <h2 className="text-2xl font-semibold">{t("Our vision")}</h2>
                <p className="mt-4 text-lg leading-relaxed text-white/75">
                  {t("Trideva EV Industries aims to become a trusted name in electric mobility, taking clean, quiet, Indian-engineered scooters from Nellore to streets across India and international markets.")}
                </p>
              </div>
              <div className="reveal rounded-4xl bg-gradient-to-br from-emerald-700 to-cyan-800 p-9 text-white">
                <h2 className="text-2xl font-semibold">{t("Our mission")}</h2>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-white/85 md:text-lg">
                  {mission.map((m) => <li key={m}>{t(m)}</li>)}
                </ul>
              </div>
            </div>

            {/* Why Trideva */}
            <h2 className="reveal mb-8 mt-24 text-2xl font-semibold tracking-tight md:text-3xl">{t("Why Trideva?")}</h2>
            <ul className="grid gap-x-10 sm:grid-cols-2">
              {why.map(({ icon: Icon, text }) => (
                <li key={text} className="reveal flex gap-4 border-t border-line/10 py-6">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
                  <p className="text-[17px] leading-relaxed">{t(text)}</p>
                </li>
              ))}
            </ul>
            <div className="reveal mt-10 flex flex-wrap gap-3">
              <Link to="/dealers" className="btn-primary">
                <Handshake className="h-4 w-4" /> {t("Become a dealer")}
              </Link>
              <Link to="/models" className="btn-glass">
                {t("Explore models")} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
