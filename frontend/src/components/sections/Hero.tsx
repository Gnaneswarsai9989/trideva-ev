import { useI18n } from "@/i18n";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Pause, Play } from "lucide-react";
import { usePublicProducts } from "@/hooks/use-products";
import { useSettings } from "@/hooks/use-site";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { ColorSwatches } from "@/components/product/ProductStage";
import { assetUrl, catalogSrcSet } from "@/lib/api";
import { SPEC_LABELS } from "@/lib/types";
import { cn } from "@/lib/utils";
import ModelName from "@/components/product/ModelName";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Moves layers marked with --px / --py slightly with the mouse, for depth. */
function useParallax<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--px", String((e.clientX / window.innerWidth - 0.5) * 2));
        el.style.setProperty("--py", String((e.clientY / window.innerHeight - 0.5) * 2));
      });
    };
    el.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
    };
  }, []);
  return ref;
}

/** Home opening: the real scooters on a stage that takes on the selected paint colour. */
export default function Hero() {
  const { t } = useI18n();
  const s = useSettings();
  const { openEnquiry } = useEnquiry();
  const { data, isPending } = usePublicProducts();
  const stage = useParallax<HTMLElement>();
  const models = (data ?? [])
    .map((p) => ({ ...p, shots: (p.colors ?? []).filter((c) => c.images.length) }))
    .filter((p) => p.shots.length);

  const [mi, setMi] = useState(0);
  const [ci, setCi] = useState(1);
  const [playing, setPlaying] = useState(() => !reduced());
  // The admin word shows on arrival; once a visitor picks a model, the title follows that model.
  const [picked, setPicked] = useState(false);

  const model = models[mi % Math.max(1, models.length)];
  const word = (!picked && s.heroWord.trim()) || model?.name || "";
  const count = model?.shots.length ?? 0;
  const index = count ? ci % count : 0;
  const color = model?.shots[index];
  const hex = color?.hex ?? "#1f8f67";

  useEffect(() => {
    if (!playing || count < 2) return;
    const timer = setInterval(() => setCi((i) => (i + 1) % count), 4200);
    return () => clearInterval(timer);
  }, [playing, count, mi]);

  // Load the other colours up front so switching never flashes.
  useEffect(() => {
    const preload = () =>
      model?.shots.forEach((c) => {
        const img = new Image();
        img.sizes = "(min-width: 1280px) 60vw, 100vw";
        img.srcset = catalogSrcSet(c.images[0]) ?? "";
        img.src = assetUrl(c.images[0]);
      });
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (document.readyState === "complete") (idle ? idle(preload) : setTimeout(preload, 1500));
    else window.addEventListener("load", () => setTimeout(preload, 1500), { once: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model?._id]);

  const specs = model ? SPEC_LABELS.map(([k, l]) => ({ l, v: model.specs?.[k] })).filter((x) => x.v).slice(0, 4) : [];

  return (
    <section
      id="home"
      ref={stage}
      aria-label={t("Introduction")}
      className="relative isolate flex min-h-[calc(100svh-var(--announcement,0px))] flex-col overflow-hidden bg-[hsl(var(--stage))] pb-6 pt-24 xl:pb-8"
    >
      {/* Paint-coloured studio light */}
      <div aria-hidden className="absolute inset-0 -z-30 transition-[background-color] duration-1000" style={{ backgroundColor: hex, opacity: 0.12 }} />
      <div
        aria-hidden
        className="absolute left-1/2 top-[8%] -z-30 aspect-square w-[85vmax] -translate-x-1/2 rounded-full opacity-40 blur-[130px] transition-[background-color] duration-1000"
        style={{ backgroundColor: hex }}
      />
      {/* Glossy floor */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-20 h-[34%] bg-gradient-to-b from-background/0 via-background/60 to-background" />

      {/* Giant model name */}
      {model && word && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[6.5rem] -z-10 select-none text-center xl:top-[7rem]">
          <div className="parallax" style={{ ["--depth" as string]: "-14px" }}>
            <span
              key={model._id}
              data-word={word}
              className="hero-word inline-block before:content-[attr(data-word)] font-extrabold uppercase leading-[0.85] tracking-[-0.06em] text-white dark:text-white/[0.07]"
              style={{ fontSize: `min(20rem, 32svh, ${Math.round(102 / Math.max(5, word.length))}vw)` }}
            />
          </div>
        </div>
      )}

      {/* Scooter */}
      <div className="pointer-events-none relative mx-auto mt-[6rem] w-full max-w-[min(56rem,78svh)] flex-none px-2 xl:absolute xl:left-[55%] xl:top-[calc(14svh+1.75rem)] xl:max-w-[min(58rem,94svh,60vw)] xl:[@media(max-height:820px)]:max-w-[86svh] 2xl:left-[54%] xl:mt-0 xl:-translate-x-1/2">
        <div className="parallax" style={{ ["--depth" as string]: "16px" }}>
          <div className="relative aspect-[4/3]">
            <div aria-hidden className="absolute inset-x-[10%] bottom-[3%] h-[8%] rounded-[50%] bg-black/40 blur-2xl" />
            {color && (
              <img
                key={model._id + color.name}
                src={assetUrl(color.images[0])}
                srcSet={catalogSrcSet(color.images[0])}
                sizes="(min-width: 1280px) 60vw, 100vw"
                fetchPriority="high"
                alt={t("Trideva {model} in {color}", { model: model.name, color: t(color.name) })}
                className="ride-in relative h-full w-full object-contain"
              />
            )}
            {isPending && <div className="absolute inset-[20%] animate-pulse rounded-5xl bg-surface/40" />}
          </div>
        </div>
      </div>

      {/* Copy and specs */}
      <div className="container relative z-10 mt-2 flex flex-1 2xl:max-w-[1600px] max-xl:order-2 max-xl:mt-8 flex-col justify-end gap-8 xl:mt-0 xl:flex-row xl:items-end xl:justify-between">
        <div className="hero-rise text-center xl:max-w-[20rem] xl:[@media(max-height:820px)]:max-w-[23.5rem] xl:text-left">
          <h1 className="text-[clamp(1.9rem,3vw,2.75rem)] font-bold leading-[1.05] tracking-[-0.04em]">{t(s.heroTitle)}</h1>
          <p className="mx-auto mt-4 max-w-sm text-[17px] leading-relaxed text-foreground/75 xl:mx-0">{t(s.heroText)}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 xl:justify-start xl:flex-col xl:items-start xl:[@media(max-height:820px)]:flex-row">
            <Link to={model ? `/models/${model.slug}` : "/models"} className="btn-primary group">
              {model ? t("Explore {name}", { name: model.name }) : t("Explore models")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <button className="btn-glass" onClick={() => openEnquiry({ type: "test-ride", product: model, color: color?.name, title: t("Book a test ride") })}>
              {t("Book a test ride")}
            </button>
          </div>
        </div>
        {specs.length > 0 && (
          <dl key={model?._id} className="hero-rise grid grid-cols-2 gap-x-8 gap-y-5 xl:[@media(max-height:820px)]:gap-y-2 text-center [animation-delay:250ms] xl:w-52 xl:grid-cols-1 xl:text-right">
            {specs.map((x) => (
              <div key={x.l}>
                <dd className="whitespace-nowrap text-xl font-bold tracking-tight sm:text-2xl xl:text-xl 2xl:text-3xl">{x.v}</dd>
                <dt className="text-sm text-foreground/70">{t(x.l)}</dt>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* Controls */}
      {model && (
        <div className="container relative z-10 mt-7 max-xl:order-1 max-xl:mt-3">
          <div className="glass-strong hero-rise mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-5 gap-y-3 rounded-4xl px-5 py-3 [animation-delay:400ms]">
            {models.length > 1 && (
              <div className="inline-flex rounded-full bg-line/[0.06] p-1" role="group" aria-label={t("Model")}>
                {models.map((m, i) => (
                  <button
                    key={m._id}
                    aria-pressed={m._id === model._id}
                    onClick={() => {
                      setMi(i);
                      setCi(0);
                      setPicked(true);
                    }}
                    className={cn("rounded-full px-5 py-2 text-sm font-semibold transition", m._id === model._id ? "bg-surface shadow-sm" : "text-foreground/80 hover:text-foreground")}
                  >
                    <ModelName name={m.name} />
                  </button>
                ))}
              </div>
            )}
            <ColorSwatches
              colors={model.shots}
              value={index}
              label={t("{name} colours", { name: model.name })}
              onChange={(i) => {
                setPlaying(false);
                setCi(i);
              }}
            />
            <div className="flex items-center gap-3">
              <span className="min-w-[9.5rem] text-center text-sm font-semibold">{t(color?.name)}</span>
              <button
                className="grid h-10 w-10 place-items-center rounded-full bg-line/[0.06] hover:bg-line/10"
                aria-label={playing ? t("Pause colour slideshow") : t("Play colour slideshow")}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
