import { useI18n } from "@/i18n";
import { KeyRound, Lightbulb, Mountain, ParkingCircle, Plug, Undo2, Gauge, CircleDot, Paintbrush, Waves, Disc3, Palette } from "lucide-react";
import { assetUrl, catalogSrcSet } from "@/lib/api";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./shared";

const c = (n: string) => assetUrl(`/uploads/catalog/${n}.webp`);

const photos = [
  { src: c("detail-led"), title: "LED lights", text: "Bright LED lighting up front on both models." },
  { src: c("detail-display"), title: "Digital display", text: "Speed and battery at a glance, day or night." },
  { src: c("detail-disc-brake"), title: "Front disc brake", text: "A disc up front, paired with a drum at the rear." },
  { src: c("detail-remote"), title: "Remote locking", text: "Lock and unlock from the key fob." },
];

const ride = [
  { icon: Mountain, title: "Hill hold assistance", text: "Helps keep the scooter steady when you stop on a slope." },
  { icon: Gauge, title: "Cruise control", text: "Holds your speed on longer, open stretches." },
  { icon: Undo2, title: "Reverse gear", text: "Back out of tight parking spots with ease." },
  { icon: ParkingCircle, title: "Parking function", text: "Keeps the scooter from moving off while parked." },
  { icon: Plug, title: "USB charging port", text: "Top up your phone while you ride." },
  { icon: KeyRound, title: "Remote locking", text: "Secure your scooter from the key fob." },
];

const build = [
  { icon: CircleDot, title: "Tubeless tyres", text: "Front and rear on both StormX and Gravix." },
  { icon: Waves, title: "Adjustable rear shocks", text: "Heavy-duty shocks you can set for your load." },
  { icon: Disc3, title: "Disc and drum brakes", text: "Front disc brake and rear drum brake." },
  { icon: Paintbrush, title: "PU paint", text: "A durable, deep finish on every body panel." },
  { icon: Palette, title: "Six colours each", text: "Choose the shade that suits you." },
  { icon: Lightbulb, title: "LED lighting", text: "Clear visibility with low power draw." },
];

function Photos({ short }: { short?: boolean }) {
  const { t } = useI18n();
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", short ? "lg:grid-cols-4" : "lg:grid-cols-2")}>
      {photos.map((p) => (
        <figure key={p.title} className={cn("reveal group relative overflow-hidden rounded-4xl bg-foreground", short ? "aspect-[3/4]" : "aspect-[4/3]")}>
          <img src={p.src} srcSet={catalogSrcSet(p.src.replace(/^https?:\/\/[^/]+/, ""))} sizes="(min-width: 1024px) 25vw, 50vw" alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <figcaption className="absolute inset-x-3 bottom-3 rounded-3xl border border-white/15 bg-black/55 p-5 text-white backdrop-blur-xl">
            <div className="text-lg font-semibold">{t(p.title)}</div>
            <p className="mt-1 text-sm text-white/80">{t(p.text)}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function List({ items }: { items: typeof ride }) {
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

export default function Technology({ home }: { home?: boolean }) {
  const { t } = useI18n();
  return (
    <section id="technology" aria-labelledby="tech-title" className="py-20 md:py-28">
      <div className="container">
        <SectionHeader
          id="tech-title"
          title={home ? t("Smart where it counts.") : t("See it up close.")}
          lead={home ? t("Hill hold, cruise control, reverse gear, remote locking and USB charging on both models.") : undefined}
          to={home ? "/technology" : undefined}
          linkLabel={t("All technology")}
        />
        <Photos short={home} />
        {!home && (
          <>
            <h2 className="reveal mb-8 mt-24 text-2xl font-semibold tracking-tight md:text-3xl">{t("Ride features")}</h2>
            <List items={ride} />
            <h2 className="reveal mb-8 mt-20 text-2xl font-semibold tracking-tight md:text-3xl">{t("Build and comfort")}</h2>
            <List items={build} />
          </>
        )}
      </div>
    </section>
  );
}
