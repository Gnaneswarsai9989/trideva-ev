import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

export type ShowroomItem = { src: string; name: string; hex: string };

type Props = { eyebrow?: string; title: string; lead: string; items: ShowroomItem[] };

// Look by distance from the centre; values in between are interpolated so the motion is continuous.
// At ±3 a scooter is invisible, which is where it wraps from one side to the other.
const CURVE = [
  { x: 0, scale: 1, opacity: 1, bright: 1 },
  { x: 70, scale: 0.72, opacity: 0.85, bright: 0.75 },
  { x: 122, scale: 0.5, opacity: 0.45, bright: 0.55 },
  { x: 160, scale: 0.38, opacity: 0, bright: 0.5 },
];
const SLOT_MS = 3200; // time for one scooter to glide one place
const HOVER_SPEED = 0.3; // slows (never stops) while the pointer is on it
const JUMP_MS = 900;

const lookAt = (d: number) => {
  const a = Math.min(Math.abs(d), CURVE.length - 1);
  const k = Math.min(Math.floor(a), CURVE.length - 2);
  const f = a - k;
  const lerp = (p: "x" | "scale" | "opacity" | "bright") => CURVE[k][p] + (CURVE[k + 1][p] - CURVE[k][p]) * f;
  return { x: Math.sign(d) * lerp("x"), scale: lerp("scale"), opacity: lerp("opacity"), bright: lerp("bright"), z: Math.round(40 - a * 10) };
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const reflection: CSSProperties = {
  WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.22), transparent 55%)",
  maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.22), transparent 55%)",
};

/**
 * Gallery banner: a dark studio where the colours glide continuously through the spotlight.
 * Slows on hover, sleeps when off-screen or in a background tab, and stays still for reduced-motion users.
 */
export default function ShowroomHero({ eyebrow, title, lead, items }: Props) {
  const { t } = useI18n();
  const n = items.length;
  const start = Math.floor(n / 2);
  const [active, setActive] = useState(start);
  const stage = useRef<HTMLElement>(null);
  const els = useRef<(HTMLButtonElement | null)[]>([]);
  const pos = useRef(start); // continuous position; the integer part is the centre scooter
  const speed = useRef(1);
  const hover = useRef(false);
  const jump = useRef<{ from: number; to: number; t0: number } | null>(null);
  const activeRef = useRef(start);

  const paint = useCallback(() => {
    els.current.forEach((el, i) => {
      if (!el) return;
      let d = (((i - pos.current) % n) + n) % n;
      if (d >= n / 2) d -= n;
      const l = lookAt(d);
      el.style.transform = `translateX(${l.x}%) scale(${l.scale})`;
      el.style.opacity = String(l.opacity);
      el.style.filter = `brightness(${l.bright})`;
      el.style.zIndex = String(l.z);
      const hidden = Math.abs(d) > 2.5;
      el.style.pointerEvents = hidden ? "none" : "";
      el.tabIndex = hidden ? -1 : 0;
    });
    const nearest = ((Math.round(pos.current) % n) + n) % n;
    if (nearest !== activeRef.current) {
      activeRef.current = nearest;
      setActive(nearest);
    }
  }, [n]);

  useEffect(() => {
    paint();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (stage.current) io.observe(stage.current);
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      if (jump.current) {
        const p = Math.min((now - jump.current.t0) / JUMP_MS, 1);
        pos.current = jump.current.from + (jump.current.to - jump.current.from) * easeInOut(p);
        if (p === 1) jump.current = null;
        paint();
      } else if (!still && visible && n > 1) {
        speed.current += ((hover.current ? HOVER_SPEED : 1) - speed.current) * Math.min(dt / 400, 1);
        pos.current += (dt / SLOT_MS) * speed.current;
        paint();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [paint, n]);

  /** Glide the shortest way round to put scooter i (or the next/previous one) in the centre. */
  const goTo = (i: number) => {
    let delta = ((((i - pos.current) % n) + n) % n);
    if (delta > n / 2) delta -= n;
    jump.current = { from: pos.current, to: pos.current + delta, t0: performance.now() };
  };
  const step = (s: 1 | -1) => goTo(Math.round(pos.current) + s);

  const current = items[active];

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("Colour showroom")}
      className="relative isolate overflow-hidden bg-[#07090c] pt-28 text-white md:pt-32"
      ref={stage}
      onMouseEnter={() => (hover.current = true)}
      onMouseLeave={() => (hover.current = false)}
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
          {items.map((it, i) => (
              <button
                key={it.src}
                ref={(el) => (els.current[i] = el)}
                type="button"
                onClick={() => goTo(i)}
                aria-label={t(it.name)}
                className="absolute inset-0 origin-bottom cursor-pointer will-change-transform focus-visible:outline-none"
              >
                <img
                  src={it.src}
                  alt={i === active ? t("Trideva scooter in {color}", { color: t(it.name) }) : ""}
                  draggable={false}
                  className="relative z-10 h-full w-full object-contain drop-shadow-[0_20px_18px_rgba(0,0,0,0.55)]"
                />
                <img src={it.src} alt="" aria-hidden draggable={false} className="pointer-events-none absolute left-0 top-[86%] h-full w-full -scale-y-100 object-contain" style={reflection} />
              </button>
          ))}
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
          <button type="button" onClick={() => step(-1)} aria-label={t("Previous colour")} className="grid h-9 w-9 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2" role="group" aria-label={t("Colours")}>
            {items.map((it, i) => (
              <button
                key={it.src}
                type="button"
                onClick={() => goTo(i)}
                aria-label={t(it.name)}
                aria-current={i === active}
                className={cn("h-4 w-4 rounded-full ring-1 ring-white/30 transition-all duration-500", i === active ? "scale-125 ring-2 ring-white ring-offset-2 ring-offset-[#11151b]" : "opacity-70 hover:opacity-100")}
                style={{ backgroundColor: it.hex }}
              />
            ))}
          </div>
          <button type="button" onClick={() => step(1)} aria-label={t("Next colour")} className="grid h-9 w-9 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
