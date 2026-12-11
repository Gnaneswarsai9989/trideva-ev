import { useI18n } from "@/i18n";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Mail, MapPin, Navigation, Phone, Play, Plus, Search, Star } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { useContent, useSettings } from "@/hooks/use-site";
import { usePublicProducts } from "@/hooks/use-products";
import { assetUrl, catalogSrcSet, cdnImage } from "@/lib/api";
import { SPEC_LABELS } from "@/lib/types";
import { telHref, type GalleryImage } from "@/lib/site";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./shared";
import heroVideo from "@/assets/trideva2.mp4";
import filmVideoAsset from "@/assets/TRIDEVA.mp4";
import ModelName from "@/components/product/ModelName";

// ── Brand film ──────────────────────────────────────────
function LazyVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return setNear(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <video
      ref={ref}
      className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60"
      src={near ? src : undefined}
      autoPlay={!still}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
    />
  );
}

export function Film() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { filmPreview, filmVideo } = useSettings();
  const preview = filmPreview ? assetUrl(filmPreview) : heroVideo;
  const film = filmVideo ? assetUrl(filmVideo) : filmVideoAsset;
  return (
    <section aria-label={t("Brand film")} className="container py-10">
      <div className="reveal relative isolate grid min-h-[60vh] place-items-center overflow-hidden rounded-5xl bg-black text-center text-white">
        <LazyVideo src={preview} />
        <div className="p-8">
          <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">{t("See Trideva in motion.")}</h2>
          <button className="btn-pill mt-8 bg-white px-7 text-neutral-900 hover:bg-white/90" onClick={() => setOpen(true)}>
            <Play className="h-4 w-4 fill-current" /> {t("Watch the film")}
          </button>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100vw-1.5rem)] overflow-hidden border-white/10 bg-black p-0 sm:max-w-5xl [&>button]:bg-white/80 [&>button]:opacity-100">
          <DialogTitle className="sr-only">{t("Trideva brand film")}</DialogTitle>
          {open && <video src={film} className="aspect-video w-full" controls autoPlay playsInline />}
        </DialogContent>
      </Dialog>
    </section>
  );
}

// ── Compare ─────────────────────────────────────────────
export function Compare() {
  const { t } = useI18n();
  const { data } = usePublicProducts();
  const models = (data ?? []).filter((p) => p.featureGroups?.length).slice(0, 4);
  if (models.length < 2) return null;
  const specs = SPEC_LABELS.filter(([k]) => models.some((m) => m.specs?.[k]));
  const groups = [...new Set(models.flatMap((m) => m.featureGroups.map((g) => g.title)))];
  const th = "w-40 py-5 pr-4 text-left align-top text-sm font-medium text-muted-foreground";

  return (
    <section aria-labelledby="compare-title" className="py-20 md:py-28">
      <div className="container">
        <SectionHeader id="compare-title" title={t("Compare models")} />
        <div className="reveal glass overflow-x-auto rounded-4xl p-6 md:p-9" tabIndex={0} role="region" aria-label={t("Model comparison table")}>
          <table className="w-full min-w-[640px]">
            <thead>
              <tr>
                <td />
                {models.map((m) => {
                  const img = m.colors?.find((c) => c.images.length)?.images[0] || m.image;
                  return (
                    <th key={m._id} scope="col" className="pb-6 pr-6 text-left align-bottom">
                      {img && <img src={assetUrl(img)} alt="" className="mb-3 h-32 object-contain" />}
                      <span className="text-xl font-semibold tracking-tight"><ModelName name={m.name} /></span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {specs.map(([k, label]) => (
                <tr key={k} className="border-t border-line/10">
                  <th scope="row" className={th}>{t(label)}</th>
                  {models.map((m) => <td key={m._id} className="py-5 pr-6 align-top font-semibold">{m.specs?.[k] || t("Not listed")}</td>)}
                </tr>
              ))}
              {groups.map((title) => (
                <tr key={title} className="border-t border-line/10">
                  <th scope="row" className={th}>{t(title)}</th>
                  {models.map((m) => (
                    <td key={m._id} className="py-5 pr-6 align-top">
                      <ul className="space-y-1">{(m.featureGroups.find((g) => g.title === title)?.items ?? ["Not listed"]).map((i) => <li key={i}>{t(i)}</li>)}</ul>
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-line/10">
                <th scope="row" className={th}>{t("Colours")}</th>
                {models.map((m) => (
                  <td key={m._id} className="py-5 pr-6 align-top">
                    <ul className="space-y-2">
                      {m.colors.map((c) => (
                        <li key={c.name} className="flex items-center gap-2.5">
                          <span className="h-4 w-4 rounded-full border border-line/10" style={{ backgroundColor: c.hex }} /> {t(c.name)}
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// ── Gallery ─────────────────────────────────────────────
/** Full groups of five make a 4-column block; leftovers widen to fill the last row. */
function tileSpan(i: number, total: number) {
  const full = total - (total % 5);
  if (i < full) return i % 5 === 0 ? "col-span-2 row-span-2" : "";
  const left = total % 5;
  if (left === 1) return "col-span-2 md:col-span-4";
  if (left === 2) return "md:col-span-2";
  return left === 3 && i === full ? "col-span-2" : "";
}

export function Gallery({ home }: { home?: boolean }) {
  const { t } = useI18n();
  const { data } = useContent("gallery");
  const [active, setActive] = useState<GalleryImage | null>(null);
  const items = home ? data?.slice(0, 5) : data;
  if (!items?.length) return home || !data ? null : <p className="container py-24 text-center text-lg text-muted-foreground">{t("Photos are coming soon.")}</p>;

  return (
    <section id="gallery" aria-label={t("Gallery")} className="py-20 md:py-28">
      <div className="container">
        {home && <SectionHeader title={t("Look closer.")} to="/gallery" linkLabel={t("Full gallery")} />}
        <div className="grid auto-rows-[160px] grid-cols-2 gap-3 md:auto-rows-[240px] md:grid-cols-4 md:gap-4">
          {items.map((g, i) => (
            <button
              key={g._id}
              onClick={() => setActive(g)}
              aria-label={t("Open {title}", { title: t(g.title) || t("Photo") })}
              className={cn(
                "reveal group relative overflow-hidden rounded-3xl md:rounded-4xl",
                g.fit === "contain" ? "bg-gradient-to-b from-surface to-muted" : "bg-foreground",
                tileSpan(i, items.length)
              )}
            >
              <img src={assetUrl(g.image)} srcSet={catalogSrcSet(g.image)} sizes="(min-width: 768px) 25vw, 50vw" alt="" loading="lazy" className={cn("h-full w-full transition-transform duration-700 group-hover:scale-105", g.fit === "contain" ? "object-contain p-3" : "object-cover")} />
              {g.title && <span className="glass-strong absolute bottom-3 left-3 rounded-full px-3 py-1 text-xs font-medium sm:text-sm">{t(g.title)}</span>}
            </button>
          ))}
        </div>
      </div>
      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-[calc(100vw-1.5rem)] gap-3 p-3 sm:max-w-5xl" aria-describedby={undefined}>
          <img src={assetUrl(active?.image)} alt={t(active?.title) || t("Photo")} className="max-h-[78vh] w-full rounded-2xl bg-white object-contain" />
          <DialogTitle className={cn("px-2 pb-1 text-base", !active?.title && "sr-only")}>{t(active?.title) || t("Photo")}</DialogTitle>
        </DialogContent>
      </Dialog>
    </section>
  );
}

// ── Dealers ─────────────────────────────────────────────
export function Dealers({ home }: { home?: boolean }) {
  const { t } = useI18n();
  const { openEnquiry } = useEnquiry();
  const { data } = useContent("dealers");
  const [q, setQ] = useState("");
  const list = useMemo(
    () => (data ?? []).filter((d) => [d.name, d.city, d.state, d.address].join(" ").toLowerCase().includes(q.trim().toLowerCase())),
    [data, q]
  );
  const become = () => openEnquiry({ type: "dealership", title: t("Become a Trideva dealer") });

  const cta = (
    <div className="reveal relative isolate overflow-hidden rounded-5xl bg-[#0d1216] px-7 py-14 text-white md:px-14 md:py-20">
      <div aria-hidden className="absolute -right-24 top-0 -z-10 h-full w-2/3 bg-emerald-500/25 blur-[90px]" />
      <img src={assetUrl(cdnImage("catalog/metallic-grey-1.webp"))} alt="" loading="lazy" className="pointer-events-none absolute -bottom-4 right-0 -z-10 hidden w-[46%] lg:block" />
      <div className="max-w-xl">
        <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">{t("Bring Trideva to your city.")}</h2>
        <p className="mt-5 text-lg text-white/75">{t("Tell us about your business and location. Our team will get in touch to discuss a dealership.")}</p>
        <button className="btn-pill mt-8 bg-white px-7 text-neutral-900 hover:bg-white/90" onClick={become}>
          {t("Become a dealer")} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
  if (home) return <section aria-label={t("Dealerships")} className="container py-10">{cta}</section>;

  return (
    <section aria-label={t("Find a dealer")} className="py-16 md:py-20">
      <div className="container">
        {!!data?.length && (
          <>
            <label className="relative mb-8 block max-w-md">
              <span className="sr-only">{t("Search dealers")}</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input className="glass-input h-12 bg-surface pl-11" placeholder={t("Search by city or name")} value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <div className="mb-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {list.map((d) => (
                <article key={d._id} className="glass rounded-4xl p-7">
                  <h2 className="text-xl font-semibold">{d.name}</h2>
                  <p className="text-primary">{[d.city, d.state].filter(Boolean).join(", ")}</p>
                  <div className="mt-4 space-y-2 text-[15px] text-muted-foreground">
                    {d.address && <p className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{d.address}</p>}
                    {d.phone && <a href={telHref(d.phone)} className="flex gap-2.5 hover:text-primary"><Phone className="mt-0.5 h-4 w-4 shrink-0" />{d.phone}</a>}
                    {d.email && <a href={`mailto:${d.email}`} className="flex gap-2.5 break-all hover:text-primary"><Mail className="mt-0.5 h-4 w-4 shrink-0" />{d.email}</a>}
                    {d.mapUrl && <a href={d.mapUrl} target="_blank" rel="noreferrer" className="flex gap-2.5 font-medium text-primary hover:underline"><Navigation className="mt-0.5 h-4 w-4 shrink-0" />{t("Directions")}</a>}
                  </div>
                </article>
              ))}
              {list.length === 0 && <p className="text-muted-foreground">{t("No dealers match your search.")}</p>}
            </div>
          </>
        )}
        {cta}
      </div>
    </section>
  );
}

// ── Testimonials (hidden until added in the admin) ──────
export function Testimonials() {
  const { t } = useI18n();
  const { data } = useContent("testimonials");
  if (!data?.length) return null;
  return (
    <section aria-labelledby="reviews-title" className="aurora relative py-20 md:py-28">
      <div className="container">
        <SectionHeader id="reviews-title" title={t("What riders say")} />
        <div className="-mx-5 flex snap-x gap-5 overflow-x-auto px-5 pb-4 scrollbar-none" tabIndex={0} role="region" aria-label={t("Customer reviews")}>
          {data.map((tm) => (
            <figure key={tm._id} className="glass flex w-[85vw] max-w-md shrink-0 snap-start flex-col rounded-4xl p-8">
              <div className="flex gap-0.5" role="img" aria-label={t("{n} out of 5 stars", { n: tm.rating })}>
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={cn("h-4 w-4", i < tm.rating ? "fill-amber-400 text-amber-400" : "text-line/15")} />)}
              </div>
              <blockquote className="mt-4 flex-1 text-lg leading-relaxed">{tm.text}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                {tm.image && <img src={assetUrl(tm.image)} loading="lazy" decoding="async" width={48} height={48} alt="" className="h-12 w-12 rounded-full object-cover" />}
                <div>
                  <div className="font-semibold">{tm.name}</div>
                  <div className="text-sm text-muted-foreground">{[tm.city, tm.product].filter(Boolean).join(" · ")}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── FAQ ─────────────────────────────────────────────────
export function FaqList() {
  const { t } = useI18n();
  const { data } = useContent("faqs");
  if (!data?.length) return null;
  return (
    <section id="faq" aria-labelledby="faq-title" className="py-20 md:py-28">
      <div className="container grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <h2 id="faq-title" className="section-title reveal">{t("Questions, answered.")}</h2>
        <div className="reveal">
          {data.map((f) => (
            <details key={f._id} className="group border-t border-line/10 last:border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {t(f.question)}
                <Plus className="h-5 w-5 shrink-0 text-primary transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="whitespace-pre-line pb-6 pr-10 text-muted-foreground">{t(f.answer)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
