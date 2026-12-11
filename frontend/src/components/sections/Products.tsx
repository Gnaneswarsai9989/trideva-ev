import { useI18n } from "@/i18n";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./shared";
import { Link } from "react-router-dom";
import { ArrowRight, RefreshCw } from "lucide-react";
import { ColorSwatches, ProductStage } from "@/components/product/ProductStage";
import { usePublicProducts } from "@/hooks/use-products";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { formatINR } from "@/lib/site";
import { SPEC_LABELS, type Product } from "@/lib/types";
import { cdnImage } from "@/lib/api";
import ModelName from "@/components/product/ModelName";

const fallbackImg = cdnImage("site/ai-bike.png");

function ProductCard({ p }: { p: Product }) {
  const { t } = useI18n();
  const { openEnquiry } = useEnquiry();
  const colors = p.colors ?? [];
  const [ci, setCi] = useState(0);
  const color = colors[ci];
  const src = color ? color.images[0] : p.image || fallbackImg;
  const specs = SPEC_LABELS.map(([k, label]) => ({ label, value: p.specs?.[k] })).filter((x) => x.value).slice(0, 3);

  return (
    <article className="glass glass-hover group flex flex-col overflow-hidden rounded-4xl p-2.5">
      <Link to={`/models/${p.slug}`} className="relative block rounded-[1.6rem]">
        <ProductStage
          src={src}
          alt={[p.name, t(color?.name)].filter(Boolean).join(", ")}
          color={color}
          className="aspect-[4/3] rounded-[1.6rem]"
          imgClassName="p-3 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        {p.tag && (
          <span className="glass-strong absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold text-foreground">{t(p.tag)}</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col px-3.5 pb-3 pt-5">
        {color && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <ColorSwatches colors={colors} value={ci} onChange={setCi} label={t("{name} colours", { name: p.name })} />
            <span className="text-sm font-medium" aria-live="polite">{t(color.name)}</span>
          </div>
        )}
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-semibold tracking-tight">
            <Link to={`/models/${p.slug}`} className="hover:text-primary"><ModelName name={p.name} /></Link>
          </h3>
          {p.price > 0 && (
            <span className="shrink-0 pt-1.5 text-sm text-muted-foreground">
              {t("from")} <span className="font-semibold text-foreground">{formatINR(p.price)}</span>
            </span>
          )}
        </div>
        {p.description && <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-muted-foreground">{t(p.description)}</p>}

        {specs.length > 0 && (
          <dl className="mt-5 grid grid-cols-3 gap-2">
            {specs.map(({ label, value }) => (
              <div key={label} className="rounded-2xl bg-surface/60 px-2 py-3 text-center ring-1 ring-line/[0.04]">
                <dd className="text-sm font-semibold">{value}</dd>
                <dt className="mt-0.5 text-xs text-muted-foreground">{t(label)}</dt>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-auto flex gap-2 pt-5">
          <button onClick={() => openEnquiry({ type: "product", product: p, color: color?.name })} className="btn-primary flex-1 py-2.5 text-sm">
            {t("Enquire now")}
          </button>
          <Link to={`/models/${p.slug}`} className="btn-glass px-4 py-2.5 text-sm" aria-label={t("{name} details", { name: p.name })}>
            {t("Details")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function SkeletonCard() {
  return (
    <div className="glass rounded-4xl p-2.5">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem] bg-line/[0.04]">
        <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-surface/60 to-transparent" />
      </div>
      <div className="space-y-3 px-3.5 py-5">
        <div className="h-5 w-2/3 rounded-full bg-line/[0.06]" />
        <div className="h-4 w-full rounded-full bg-line/[0.04]" />
        <div className="h-4 w-4/5 rounded-full bg-line/[0.04]" />
      </div>
    </div>
  );
}

export default function Products({ home }: { home?: boolean }) {
  const { t } = useI18n();
  const { data: products, isLoading, isError, refetch } = usePublicProducts();
  const { openEnquiry } = useEnquiry();

  return (
    <section id="models" aria-label={t("Models")} className="aurora relative py-20 md:py-28">
      <div className="container">
        {home && <SectionHeader id="models-title" title={t("Find your ride.")} lead={t("Pick a colour and see it change.")} to="/models" linkLabel={t("Compare models")} />}

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : isError ? (
          <div className="glass mx-auto max-w-md rounded-3xl p-8 text-center">
            <p className="font-medium">{t("We couldn't load the models right now.")}</p>
            <button onClick={() => refetch()} className="btn-glass mt-5 text-sm">
              <RefreshCw className="h-4 w-4" /> {t("Try again")}
            </button>
          </div>
        ) : !products?.length ? (
          <div className="glass mx-auto max-w-md rounded-3xl p-8 text-center">
            <p className="font-medium">{t("New models are on the way.")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("Leave your details and we'll tell you first.")}</p>
            <button onClick={() => openEnquiry()} className="btn-primary mt-5 text-sm">{t("Notify me")}</button>
          </div>
        ) : (
          <div className={cn("grid gap-6 md:grid-cols-2", products.length > 2 && "lg:grid-cols-3")}>
            {products.map((p) => (
              <ProductCard key={p._id} p={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
