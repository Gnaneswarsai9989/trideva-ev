import { useI18n } from "@/i18n";
import { Camera } from "lucide-react";
import { assetUrl, catalogSrcSet } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ProductColor } from "@/lib/types";

/** Cut-out photos on a soft panel; a colour without photos shows its paint swatch, never another colour. */
export function ProductStage({
  src,
  alt,
  color,
  className,
  imgClassName,
  eager,
}: {
  src?: string;
  alt: string;
  color?: ProductColor;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className={cn("relative overflow-hidden bg-gradient-to-b from-surface to-muted", className)}>
      {color && (
        <div
          aria-hidden
          className="absolute inset-x-[10%] bottom-[4%] h-1/2 rounded-full opacity-20 blur-3xl transition-colors duration-700"
          style={{ backgroundColor: color.hex }}
        />
      )}
      {src ? (
        <img
          key={src}
          src={assetUrl(src)}
          srcSet={catalogSrcSet(src)}
          sizes="(min-width: 1024px) 50vw, 100vw"
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          className={cn("relative h-full w-full object-contain animate-in fade-in duration-500", imgClassName)}
        />
      ) : (
        <div className="relative grid h-full place-items-center p-6 text-center">
          <div>
            <span
              className="mx-auto block h-20 w-20 rounded-full shadow-xl ring-4 ring-white"
              style={{ backgroundImage: "linear-gradient(135deg, rgba(255,255,255,.45), transparent 60%)", backgroundColor: color?.hex }}
            />
            <p className="mt-4 font-semibold">{t(color?.name)}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Camera className="h-3.5 w-3.5" /> {t("Photo coming soon")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function ColorSwatches({
  colors,
  value,
  onChange,
  size = "sm",
  label,
}: {
  colors: ProductColor[];
  value: number;
  onChange: (i: number) => void;
  size?: "sm" | "lg";
  label: string;
}) {
  const { t } = useI18n();
  return (
    <div className="flex flex-wrap gap-2.5" role="group" aria-label={label}>
      {colors.map((c, i) => (
        <button
          key={c.name}
          type="button"
          aria-pressed={i === value}
          aria-label={t(c.name)}
          title={t(c.name)}
          onClick={() => onChange(i)}
          className={cn(
            "rounded-full border border-line/10 shadow-inner ring-offset-2 ring-offset-background transition-all hover:scale-110",
            size === "lg" ? "h-10 w-10" : "h-7 w-7",
            i === value ? "ring-2 ring-foreground" : "ring-0"
          )}
          style={{ backgroundImage: "linear-gradient(135deg, rgba(255,255,255,.4), transparent 55%)", backgroundColor: c.hex }}
        />
      ))}
    </div>
  );
}
