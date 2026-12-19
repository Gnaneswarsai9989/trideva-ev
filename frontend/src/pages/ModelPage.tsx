import { useI18n } from "@/i18n";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check } from "lucide-react";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { ColorSwatches, ProductStage } from "@/components/product/ProductStage";
import { api, ApiError, assetUrl, bootData, catalogSrcSet } from "@/lib/api";
import { formatINR } from "@/lib/site";
import { usePageTitle } from "@/hooks/use-site";
import { SPEC_LABELS, type Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { cdnImage } from "@/lib/api";
import ModelName from "@/components/product/ModelName";
import Signature from "@/components/sections/Signature";
import { brochureFor } from "@/lib/brochure";

const fallbackImg = cdnImage("site/ai-bike.png");

function Model({ p }: { p: Product }) {
  const { t } = useI18n();
  const { openEnquiry } = useEnquiry();
  const colors = p.colors ?? [];
  const [ci, setCi] = useState(0);
  const [shot, setShot] = useState(0);
  const color = colors[ci];
  const images = color ? color.images : [p.image || fallbackImg];
  const brochure = brochureFor(p.name);
  const specs = SPEC_LABELS.map(([k, label]) => ({ label, value: p.specs?.[k] })).filter((s) => s.value);

  const pickColor = (i: number) => {
    setCi(i);
    setShot(0);
  };

  return (
    <div className="aurora pb-24 pt-28">
      <div className="container">
        <Link to="/models" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> {t("All models")}
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <div className="min-w-0">
            <div className="glass rounded-5xl p-3">
              <ProductStage
                src={images[shot]}
                alt={[p.name, t(color?.name)].filter(Boolean).join(", ")}
                color={color}
                eager
                className="aspect-[4/3] rounded-4xl"
                imgClassName="p-2 md:p-6"
              />
            </div>
            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto p-1 scrollbar-none">
                {images.map((src, i) => (
                  <button
                    key={src}
                    onClick={() => setShot(i)}
                    aria-label={t("View photo {i} of {n}", { i: i + 1, n: images.length })}
                    aria-pressed={i === shot}
                    className={cn("glass h-20 w-28 shrink-0 rounded-2xl p-1.5 transition", i === shot ? "ring-2 ring-foreground" : "opacity-70 hover:opacity-100")}
                  >
                    <img src={assetUrl(src)} srcSet={catalogSrcSet(src)} sizes="112px" alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:sticky lg:top-24">
            <span className="eyebrow">{t(p.category)}</span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl"><ModelName name={p.name} /></h1>
            {p.description && <p className="mt-4 text-base leading-relaxed text-muted-foreground">{t(p.description)}</p>}
            {p.price > 0 && (
              <p className="mt-4 text-xl text-muted-foreground">
                {t("from")} <span className="font-semibold text-foreground">{formatINR(p.price)}</span>
              </p>
            )}

            {color && (
              <div className="glass mt-7 rounded-3xl p-5">
                <p className="mb-4" aria-live="polite">
                  <span className="text-sm text-muted-foreground">{t("Colour")} </span>
                  <span className="font-semibold">{t(color.name)}</span>
                  {color.note && <span className="text-sm text-muted-foreground"> · {t(color.note)}</span>}
                </p>
                <ColorSwatches colors={colors} value={ci} onChange={pickColor} size="lg" label={t("{name} colours", { name: p.name })} />
              </div>
            )}

            {specs.length > 0 && (
              <dl className="mt-4 grid grid-cols-2 gap-3">
                {specs.map((s) => (
                  <div key={s.label} className="glass rounded-3xl p-4">
                    <dd className="text-lg font-semibold tracking-tight">{s.value}</dd>
                    <dt className="mt-0.5 text-sm text-muted-foreground">{t(s.label)}</dt>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button className="btn-brand flex-1" onClick={() => openEnquiry({ type: "product", product: p, color: color?.name })}>
                {t("Enquire now")}
              </button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              {t("Images are for representation. Badging, finish and equipment may differ on the actual vehicle.")}
            </p>
          </div>
        </div>

        {p.featureGroups?.length > 0 && (
          <section className="mt-20" aria-labelledby="spec-title">
            <h2 id="spec-title" className="text-center text-2xl font-semibold tracking-tight md:text-3xl">{t("Specifications")}</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {p.featureGroups.map((g) => (
                <div key={g.title} className="glass rounded-4xl p-7">
                  <h3 className="text-xl font-semibold">{t(g.title)}</h3>
                  <ul className="mt-5 space-y-3">
                    {g.items.map((it) => (
                      <li key={it} className="flex gap-3 text-[15px]">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10">
                          <Check className="h-3 w-3 text-primary" />
                        </span>
                        {t(it)}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {brochure && (
          <section className="mt-20" aria-labelledby="full-spec-title">
            <h2 id="full-spec-title" className="text-center text-2xl font-semibold tracking-tight md:text-3xl">{t("Full specifications")}</h2>
            <div className="mx-auto mt-10 grid max-w-5xl gap-5 lg:grid-cols-[1.4fr_1fr]">
              <dl className="glass divide-y divide-line/10 rounded-4xl px-7 py-3">
                {brochure.specs.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-6 py-3.5">
                    <dt className="text-[15px] text-muted-foreground">{t(k)}</dt>
                    <dd className="text-right font-semibold">{t(v)}</dd>
                  </div>
                ))}
              </dl>
              <div className="glass rounded-4xl p-7">
                <h3 className="text-xl font-semibold">{t("Ride & security features")}</h3>
                <ul className="mt-5 flex flex-wrap gap-2.5">
                  {brochure.features.map((f) => (
                    <li key={f} className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-2 text-sm font-medium text-primary">
                      <Check className="h-3.5 w-3.5" /> {t(f)}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-xs text-muted-foreground">{t("Images are for representation. Badging, finish and equipment may differ on the actual vehicle. Specifications subject to change.")}</p>
              </div>
            </div>
          </section>
        )}

        {p.gallery?.length > 0 && (
          <section className="mt-20" aria-labelledby="detail-title">
            <h2 id="detail-title" className="text-center text-2xl font-semibold tracking-tight md:text-3xl">{t("A closer look")}</h2>
            <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-6">
              {p.gallery.map((g, i) => (
                <figure key={g.image} className={cn("glass overflow-hidden rounded-4xl p-2", i < 2 ? "lg:col-span-3" : "lg:col-span-2", i === 0 && "col-span-2")}>
                  <img src={assetUrl(g.image)} srcSet={catalogSrcSet(g.image)} sizes="(min-width: 1024px) 50vw, 100vw" alt={t(g.caption) || p.name} loading="lazy" className="aspect-[4/3] w-full rounded-[1.6rem] object-cover" />
                  {g.caption && <figcaption className="px-3 pb-1.5 pt-3 text-sm font-medium">{t(g.caption)}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>
      <div className="mt-20">
        <Signature />
      </div>
    </div>
  );
}

export default function ModelPage() {
  const { t } = useI18n();
  const { slug = "" } = useParams();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["public-products", slug],
    queryFn: () => api<{ product: Product }>(`/products/${encodeURIComponent(slug)}`).then((r) => r.product),
    initialData: () => (bootData.products as Product[] | undefined)?.find((x) => x.slug === slug),
    staleTime: 60_000,
  });
  usePageTitle(data?.name ?? "Models");

  if (data) return <Model key={data._id} p={data} />;
  const missing = error instanceof ApiError && error.status === 404;
  return (
    <div className="grid min-h-[80vh] place-items-center px-4">
      {isLoading ? (
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
      ) : (
        <div className="glass-strong max-w-md rounded-4xl p-9 text-center">
          <h1 className="text-2xl font-semibold">{missing ? t("Model not found") : t("We couldn't load this model")}</h1>
          {missing ? (
            <Link to="/models" className="btn-primary mt-6">{t("See all models")}</Link>
          ) : (
            <button onClick={() => refetch()} className="btn-primary mt-6">{t("Try again")}</button>
          )}
        </div>
      )}
    </div>
  );
}
