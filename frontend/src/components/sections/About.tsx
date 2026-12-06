import { useI18n } from "@/i18n";
import { Link } from "react-router-dom";
import { ArrowRight, Globe, Handshake, Leaf, Lightbulb, ShieldCheck } from "lucide-react";
import { assetUrl, cdnImage } from "@/lib/api";

const c = (n: string) => assetUrl(cdnImage(`catalog/${n}.webp`));

const trinity = [
  { name: "Brahma", meaning: "Creation", text: "The first spark of an idea: engineering new mobility from the ground up." },
  { name: "Vishnu", meaning: "Preservation", text: "Protecting the planet with clean, sustainable transport for generations." },
  { name: "Shiva", meaning: "Transformation", text: "Driving a worldwide shift from combustion to electric." },
];

const values = [
  { icon: Lightbulb, title: "Innovate continuously", text: "Cutting-edge EV and energy technology that sets new benchmarks." },
  { icon: ShieldCheck, title: "Deliver excellence", text: "The highest standards in quality, safety and performance." },
  { icon: Handshake, title: "Empower partnerships", text: "Transparent, long-term relationships with suppliers and dealers." },
  { icon: Leaf, title: "Promote green mobility", text: "Eco-friendly transport that reduces carbon footprints." },
  { icon: Globe, title: "Expand globally", text: "A trusted name in India and international markets." },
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
        <h2 id="about-title" className="section-title">
          {t("From creation to")} <span className="text-primary">{t("revolution.")}</span>
        </h2>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          {t("Trideva EV Industries is a next-generation electric mobility company based in Nellore, Andhra Pradesh. Founded by K. Divya, we combine Indian engineering with global partnerships to make sustainable, high-quality electric vehicles accessible across India and the world.")}
        </p>
        {home ? (
          <Link to="/about" className="btn-primary mt-8">
            {t("Our story")} <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            {t("Our strengths are in-house lithium-ion battery technology, a dealer and service network, and a growing presence in international markets.")}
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
            <div className="reveal mt-28 max-w-3xl">
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{t("The meaning behind Trideva")}</h2>
              <p className="mt-4 text-lg text-muted-foreground">{t("Our name draws from the three supreme powers in Hinduism, and the journey of every great idea.")}</p>
            </div>
            <div className="reveal glass mt-10 grid overflow-hidden rounded-4xl md:grid-cols-3">
              {trinity.map((tr) => (
                <div key={tr.name} className="border-line/10 p-8 max-md:border-t md:border-l md:first:border-l-0">
                  <div className="text-2xl font-semibold tracking-tight">{tr.name}</div>
                  <div className="mt-1 text-lg text-primary">{t(tr.meaning)}</div>
                  <p className="mt-4 text-muted-foreground">{t(tr.text)}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="reveal relative isolate overflow-hidden rounded-4xl bg-[#0d1216] p-9 text-white ring-1 ring-white/10">
                <div aria-hidden className="absolute -right-16 -top-16 -z-10 h-56 w-56 rounded-full bg-emerald-500/30 blur-3xl" />
                <h2 className="text-2xl font-semibold">{t("Our vision")}</h2>
                <p className="mt-4 text-lg leading-relaxed text-white/75">
                  {t("To be a leading global electric mobility brand, delivering sustainable transport that protects the planet for future generations.")}
                </p>
              </div>
              <div className="reveal rounded-4xl bg-gradient-to-br from-emerald-700 to-cyan-800 p-9 text-white">
                <h2 className="text-2xl font-semibold">{t("Our mission")}</h2>
                <ul className="mt-4 list-disc space-y-1.5 pl-5 text-lg text-white/85">
                  <li>{t("Innovate and deliver high-quality EV products.")}</li>
                  <li>{t("Build strong, transparent global partnerships.")}</li>
                  <li>{t("Promote clean, green mobility worldwide.")}</li>
                </ul>
              </div>
            </div>

            <h2 className="reveal mb-8 mt-28 text-2xl font-semibold tracking-tight md:text-3xl">{t("What guides us")}</h2>
            <ul className="grid gap-x-10 sm:grid-cols-2">
              {values.map(({ icon: Icon, title, text }) => (
                <li key={title} className="reveal flex gap-4 border-t border-line/10 py-6">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
                  <div>
                    <h3 className="text-lg font-semibold">{t(title)}</h3>
                    <p className="mt-1 text-muted-foreground">{t(text)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
