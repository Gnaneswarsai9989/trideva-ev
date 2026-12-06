import { useI18n } from "@/i18n";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { usePublicProducts } from "@/hooks/use-products";
import { assetUrl, catalogSrcSet } from "@/lib/api";
import { cn } from "@/lib/utils";

/** The scooter turns through its angles while its features change as you scroll. */
export default function ScrollStory() {
  const { t } = useI18n();
  const { data } = usePublicProducts();
  const ref = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  const model = data?.find((p) => p.featureGroups?.length >= 2 && p.colors?.some((c) => c.images.length >= 3));
  const color = model && (model.colors.filter((c) => c.images.length >= 4).slice(-1)[0] ?? model.colors.find((c) => c.images.length >= 3));
  const steps = model ? model.featureGroups.slice(0, 4) : [];
  const count = steps.length;

  useEffect(() => {
    if (!count) return;
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
      setStep(Math.min(count - 1, Math.floor(progress * count)));
      if (bar.current) bar.current.style.transform = `scaleY(${progress})`;
    };
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [count]);

  if (!model || !color) return null;

  return (
    <section ref={ref} aria-label={t("{name} in detail", { name: model.name })} className="relative bg-[#0b1014] text-white" style={{ height: `${count * 90 + 60}svh` }}>
      <div className="sticky top-0 isolate flex h-[100svh] items-center overflow-hidden">
        <div aria-hidden className="absolute right-[-10%] top-1/2 -z-10 aspect-square w-[75vmax] -translate-y-1/2 rounded-full opacity-60 blur-[120px]" style={{ backgroundColor: color.hex }} />
        <div className="container grid w-full content-center items-center gap-4 pt-20 lg:grid-cols-[1fr_1.35fr] lg:gap-10 lg:pt-12">
          <div className="relative order-2 pl-7 lg:order-1 lg:pl-10">
            <div aria-hidden className="absolute bottom-0 left-0 top-0 w-1 overflow-hidden rounded-full bg-white/15">
              <div ref={bar} className="h-full origin-top rounded-full bg-emerald-400" style={{ transform: "scaleY(0)" }} />
            </div>
            <div className="grid">
              {steps.map((g, i) => (
                <div
                  key={g.title}
                  aria-hidden={i !== step}
                  className={cn(
                    "col-start-1 row-start-1 transition-all duration-700 ease-out",
                    i === step ? "opacity-100" : i < step ? "-translate-y-10 opacity-0" : "translate-y-10 opacity-0",
                    i !== step && "pointer-events-none invisible"
                  )}
                >
                  <h2 className="text-[clamp(1.75rem,3.2vw,2.75rem)] font-bold leading-[1.05] tracking-[-0.04em]">{t(g.title)}</h2>
                  <ul className="mt-5 space-y-2 text-base text-white/85 md:text-lg lg:mt-8 lg:space-y-3">
                    {g.items.slice(0, 7).map((it) => (
                      <li key={it}>{t(it)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <Link to={`/models/${model.slug}`} className="btn-pill group mt-6 bg-white text-neutral-900 hover:bg-white/90 lg:mt-10">
              {t("See the {name}", { name: model.name })} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="relative order-1 mx-auto aspect-[4/3] w-full max-w-[min(100%,46svh)] lg:order-2 lg:max-w-none">
            <div aria-hidden className="absolute inset-x-[12%] bottom-0 h-[9%] rounded-[50%] bg-black/70 blur-2xl" />
            {steps.map((_, i) => (
              <img
                key={i}
                src={assetUrl(color.images[i % color.images.length])}
                srcSet={catalogSrcSet(color.images[i % color.images.length])}
                sizes="(min-width: 1024px) 55vw, 100vw"
                alt={i === step ? t("Trideva {model} in {color}", { model: model.name, color: t(color.name) }) : ""}
                aria-hidden={i !== step}
                loading="lazy"
                className={cn(
                  "absolute inset-0 h-full w-full object-contain transition-all duration-700 ease-out",
                  i === step ? "scale-100 opacity-100" : i < step ? "-translate-x-[8%] scale-95 opacity-0" : "translate-x-[8%] scale-95 opacity-0"
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Moving strip of the models' real ride features. */
export function FeatureMarquee() {
  const { t } = useI18n();
  const { data } = usePublicProducts();
  const items = [...new Set((data ?? []).flatMap((p) => p.featureGroups?.find((g) => /ride/i.test(g.title))?.items ?? []))];
  if (items.length < 3) return null;
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-line/5 bg-surface py-5">
      <p className="sr-only">{t("Features:")} {items.map((i) => t(i)).join(", ")}</p>
      <div aria-hidden className="marquee flex w-max">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {row.map((item, i) => (
              <span key={i} className="flex items-center whitespace-nowrap text-base font-semibold tracking-tight md:text-lg">
                {t(item)}
                <span className="mx-7 h-2 w-2 rounded-full bg-primary" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
