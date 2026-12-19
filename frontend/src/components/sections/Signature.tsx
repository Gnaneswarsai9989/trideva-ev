import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";
import brake from "@/assets/brochure/detail-disc-brake.webp";
import stamp from "@/assets/brochure/detail-chassis-stamp.webp";
import display from "@/assets/brochure/detail-display.webp";
import cockpit from "@/assets/brochure/detail-cockpit.webp";

const details = [
  { src: brake, n: "01", title: "Front disc brake", text: "Trideva-branded fork & caliper", cls: "aspect-[3/4] lg:aspect-auto lg:col-start-1 lg:row-start-1 lg:row-span-2" },
  { src: stamp, n: "02", title: "Stamped into steel", text: "Trideva name on the chassis number", cls: "aspect-[4/3] lg:aspect-[16/10] lg:col-start-2 lg:col-span-2 lg:row-start-1" },
  { src: display, n: "03", title: "Branded digital display", text: "Speed, battery, mode & odometer", cls: "aspect-[4/3] lg:aspect-[16/10] lg:col-start-2 lg:col-span-2 lg:row-start-2" },
  { src: cockpit, n: "04", title: "Cockpit design", text: "Angular dashboard · two-tone inner body", cls: "aspect-[3/4] lg:aspect-auto lg:col-start-4 lg:row-start-1 lg:row-span-2" },
];

/** "Details that stand out": close-up photos from the brochure. */
export default function Signature() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="signature-title" className="relative isolate overflow-hidden bg-[#07090c] py-20 text-white md:py-28">
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-[110px]" />
      <div className="container">
        <div className="reveal max-w-3xl">
          <span className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">{t("The Trideva signature")}</span>
          <h2 id="signature-title" className="mt-5 text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.04] tracking-[-0.04em]">{t("Details that stand out.")}</h2>
          <p className="mt-4 text-lg text-white/65">{t("Our name is built into every part that matters, from the steel chassis to the screen you read on every ride.")}</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
          {details.map((d) => (
            <figure key={d.n} className={cn("reveal group relative overflow-hidden rounded-4xl bg-black ring-1 ring-white/10", d.cls)}>
              <img src={d.src} alt={t(d.title)} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <figcaption className="absolute inset-x-3 bottom-3 rounded-3xl border border-white/15 bg-black/55 p-4 backdrop-blur-xl">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-xs font-bold text-emerald-400">{d.n}</span>
                  <span className="font-semibold">{t(d.title)}</span>
                </div>
                <p className="mt-0.5 text-sm text-white/70">{t(d.text)}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
