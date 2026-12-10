import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

export type ShowroomItem = { src: string; name: string; hex: string };

type Props = { eyebrow?: string; title: string; lead: string; items: ShowroomItem[] };

// Slot by distance from the centre. ±3 is the off-stage slot an item waits in.
const SLOTS: Record<number, { x: number; scale: number; opacity: number; bright: number; z: number }> = {
  0: { x: 0, scale: 1, opacity: 1, bright: 1, z: 30 },
  1: { x: 70, scale: 0.72, opacity: 0.85, bright: 0.75, z: 20 },
  2: { x: 122, scale: 0.5, opacity: 0.45, bright: 0.55, z: 10 },
  3: { x: 160, scale: 0.38, opacity: 0, bright: 0.5, z: 0 },
};
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const DURATION = 1000;
const INTERVAL = 3400;

const reflection: CSSProperties = {
  WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.22), transparent 55%)",
  maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.22), transparent 55%)",
};

/**
 * Gallery banner: a dark studio where the colours rotate through the spotlight.
 * Auto-plays, pauses on hover/focus or when the tab is hidden, and stays still for reduced-motion users.
 */
export default function ShowroomHero({ eyebrow, title, lead, items }: Props) {
  const { t } = useI18n();
  const n = items.length;
  const [active, setActive] = useState(Math.floor(n / 2));
  const [dir, setDir] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);
  const prevOffsets = useRef<number[]>([]);

  const go = useCallback((step: 1 | -1) => {
    setDir(step);
    setActive((a) => (a + step + n) % n);
  }, [n]);

  // Jumping several places is done one step at a time so every scooter slides through.
  const jumpTo = (target: number) => {
    let steps = (target - active + n) % n;
    if (steps === 0) return;
    const step: 1 | -1 = steps <= n / 2 ? 1 : -1;
    if (step === -1) steps = n - steps;
    for (let k = 0; k < steps; k++) setTimeout(() => go(step), k * 260);
  };

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || paused || n < 2) return;
    const id = setInterval(() => !document.hidden && go(1), INTERVAL);
    return () => clearInterval(id);
  }, [paused, go, n]);

  // Moving forward, the item leaving on the left waits off-stage left (-3) then reappears on the right.
  const offsetOf = (i: number) => {
    let d = (i - active + n) % n;
    const lo = dir === 1 ? -3 : -2;
    if (d > lo + n - 1) d -= n;
    if (d < lo) d += n;
    return d;
  };
  const offsets = items.map((_, i) => offsetOf(i));
  useEffect(() => {
    prevOffsets.current = offsets;
  });

  const current = items[active];

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("Colour showroom")}
      className="relative isolate overflow-hidden bg-[#07090c] pt-28 text-white md:pt-32"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Spotlight, plus a glow that takes the colour in the centre */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[70%] w-[70%] -translate-x-1/2 rounded-[50%] bg-white/[0.07] blur-[90px]" />
        <div
          className="absolute bottom-[8%] left-1/2 h-[45%] w-[55%] -translate-x-1/2 rounded-full opacity-40 blur-[120px] transition-[background-color] duration-1000"
          style={{ backgroundColor: current?.hex }}
        />
        <div className="noise absolute inset-0" />
      </div>

      <div className="container text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        {eyebrow && <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 backdrop-blur-xl">{eyebrow}</span>}
        <h1 className="bg-gradient-to-b from-white to-white/60 bg-clip-text text-[clamp(2.6rem,6vw,5rem)] font-bold leading-none tracking-[-0.045em] text-transparent">{title}</h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-white/60 md:text-lg">{lead}</p>
      </div>

      {/* Stage: the box is the centre slot; others are placed relative to it */}
      <div className="relative mt-8 md:mt-10">
        <div className="relative">
        {/* Horizon where the wheels meet the floor */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        <div className="relative top-[4.6%] mx-auto aspect-[4/3] w-[56%] md:w-[30%]">
          {items.map((it, i) => {
            const d = offsets[i];
            const slot = SLOTS[Math.abs(d)];
            const jumped = prevOffsets.current.length > 0 && Math.abs(d - prevOffsets.current[i]) > 1;
            const transition = jumped
              ? `opacity ${DURATION}ms ${EASE}`
              : `transform ${DURATION}ms ${EASE}, opacity ${DURATION}ms ${EASE}, filter ${DURATION}ms ${EASE}`;
            return (
              <button
                key={it.src}
                type="button"
                onClick={() => jumpTo(i)}
                tabIndex={d === 0 ? -1 : 0}
                aria-label={t(it.name)}
                aria-hidden={Math.abs(d) > 2}
                className="absolute inset-0 origin-bottom cursor-pointer focus-visible:outline-none"
                style={{
                  transform: `translateX(${Math.sign(d) * slot.x}%) scale(${slot.scale})`,
                  opacity: slot.opacity,
                  filter: `brightness(${slot.bright})`,
                  zIndex: slot.z,
                  transition,
                  pointerEvents: Math.abs(d) > 2 ? "none" : undefined,
                }}
              >
                <img
                  src={it.src}
                  alt={d === 0 ? t("Trideva scooter in {color}", { color: t(it.name) }) : ""}
                  draggable={false}
                  className="relative z-10 h-full w-full object-contain drop-shadow-[0_20px_18px_rgba(0,0,0,0.55)]"
                />
                <img src={it.src} alt="" aria-hidden draggable={false} className="pointer-events-none absolute left-0 top-[86%] h-full w-full -scale-y-100 object-contain" style={reflection} />
              </button>
            );
          })}
        </div>
        </div>
        <div aria-hidden className="h-[16vw] bg-gradient-to-b from-white/[0.03] to-transparent md:h-[9vw]" />
      </div>

      {/* Controls: arrows, colour dots and the colour name */}
      <div className="relative -mt-[9vw] flex flex-col items-center gap-4 px-4 pb-14 md:-mt-[5vw] md:pb-16">
        <p aria-live="polite" className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
          <span key={current?.name} className="inline-block animate-in fade-in slide-in-from-bottom-1 duration-500">{t(current?.name)}</span>
        </p>
        <div className="flex items-center gap-3 rounded-full border border-white/[0.12] bg-white/[0.06] p-1.5 backdrop-blur-xl">
          <button type="button" onClick={() => go(-1)} aria-label={t("Previous colour")} className="grid h-9 w-9 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2" role="group" aria-label={t("Colours")}>
            {items.map((it, i) => (
              <button
                key={it.src}
                type="button"
                onClick={() => jumpTo(i)}
                aria-label={t(it.name)}
                aria-current={i === active}
                className={cn("h-4 w-4 rounded-full ring-1 ring-white/30 transition-all duration-500", i === active ? "scale-125 ring-2 ring-white ring-offset-2 ring-offset-[#11151b]" : "opacity-70 hover:opacity-100")}
                style={{ backgroundColor: it.hex }}
              />
            ))}
          </div>
          <button type="button" onClick={() => go(1)} aria-label={t("Next colour")} className="grid h-9 w-9 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
