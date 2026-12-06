import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Section heading on the home page, with a link to the full page. */
export function SectionHeader({ id, title, lead, to, linkLabel }: { id?: string; title: ReactNode; lead?: string; to?: string; linkLabel?: string }) {
  return (
    <header className="reveal mb-8 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <h2 id={id} className="section-title">{title}</h2>
        {lead && <p className="mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">{lead}</p>}
      </div>
      {to && (
        <Link to={to} className="btn-glass shrink-0 self-start md:self-auto">
          {linkLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </header>
  );
}

type HeroProps = {
  title: ReactNode;
  lead: string;
  /** split: text + product on a glass pedestal · card: glass text card over the image · center: centred over a colour mesh · showroom: dark studio line-up of colours */
  variant?: "split" | "card" | "center" | "showroom";
  eyebrow?: string;
  chips?: string[];
  image?: string;
  imageAlt?: string;
  /** showroom only: the line-up, centre one is the hero */
  images?: string[];
  tint?: string;
  tint2?: string;
};

/** Soft colour blobs the glass panels blur over. */
function Mesh({ tint, tint2 }: { tint: string; tint2: string }) {
  return (
    <div aria-hidden className="absolute inset-0 -z-20 overflow-hidden bg-[hsl(var(--stage))]">
      <div className="absolute inset-0 opacity-[0.08] dark:opacity-[0.14]" style={{ backgroundColor: tint }} />
      <div className="absolute -right-[10%] -top-[35%] aspect-square w-[60%] animate-float rounded-full opacity-40 blur-[110px] dark:opacity-30" style={{ backgroundColor: tint }} />
      <div className="absolute -bottom-[45%] -left-[10%] aspect-square w-[50%] animate-float rounded-full opacity-25 blur-[120px] [animation-delay:-6s] dark:opacity-20" style={{ backgroundColor: tint2 }} />
      <div className="noise absolute inset-0" />
    </div>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <span className="eyebrow mb-5">{children}</span>;
}

function Chips({ items, className }: { items?: string[]; className?: string }) {
  if (!items?.length) return null;
  return (
    <ul className={cn("mt-7 flex flex-wrap gap-2.5", className)}>
      {items.map((c) => (
        <li key={c} className="glass rounded-full px-4 py-2 text-sm font-medium text-foreground/80">{c}</li>
      ))}
    </ul>
  );
}

const titleCls = "text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.05] tracking-[-0.04em]";
const leadCls = "mt-5 max-w-xl text-base leading-relaxed text-foreground/70 md:text-lg";

/** Banner at the top of each separate page. Each page picks a variant so they don't all look alike. */
export function PageHero({ title, lead, variant = "split", eyebrow, chips, image, imageAlt = "", images, tint = "#1f8f67", tint2 = "#19a7c4" }: HeroProps) {
  const shell = "relative isolate overflow-hidden pt-28 md:pt-32";

  if (variant === "card") {
    return (
      <section className={shell}>
        <Mesh tint={tint} tint2={tint2} />
        <div className="container grid items-center gap-4 pb-12 md:pb-16 lg:grid-cols-[minmax(0,30rem)_1fr]">
          <div className="glass-strong relative z-10 max-w-[30rem] rounded-4xl p-6 animate-in fade-in slide-in-from-bottom-6 duration-700 md:p-8 lg:-mr-10">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h1 className="text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.035em]">{title}</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-foreground/70 md:text-base">{lead}</p>
            {!!chips?.length && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {chips.map((c) => (
                  <li key={c} className="rounded-full bg-line/[0.05] px-3 py-1.5 text-[13px] font-medium text-foreground/75 ring-1 ring-line/[0.06]">{c}</li>
                ))}
              </ul>
            )}
          </div>
          {image && (
            <div className="relative -mt-6 lg:mt-0">
              <div aria-hidden className="absolute inset-[8%] rounded-[3rem] opacity-30 blur-2xl" style={{ backgroundColor: tint }} />
              <img src={image} alt={imageAlt} className="relative mx-auto aspect-[4/3] w-full max-w-lg object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.25)] animate-in fade-in slide-in-from-right-8 duration-700" />
            </div>
          )}
        </div>
      </section>
    );
  }

  if (variant === "center") {
    return (
      <section className={shell}>
        <Mesh tint={tint} tint2={tint2} />
        <div className="container flex flex-col items-center pb-16 text-center md:pb-20">
          <div className="flex max-w-3xl flex-col items-center py-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h1 className={titleCls}>{title}</h1>
            <p className={cn(leadCls, "mx-auto")}>{lead}</p>
            <Chips items={chips} className="justify-center" />
          </div>
          {image && (
            <div className="glass mt-8 w-full max-w-3xl rounded-5xl p-4 md:p-6">
              <img src={image} alt={imageAlt} className="mx-auto aspect-[16/9] w-full object-contain animate-in fade-in zoom-in-95 duration-700" />
            </div>
          )}
        </div>
      </section>
    );
  }

  if (variant === "showroom") {
    const pics = (images ?? []).slice(0, 5);
    const mid = Math.floor(pics.length / 2);
    // Each step away from the centre gets smaller, dimmer and tucked behind its neighbour.
    const look = (i: number) => {
      const d = Math.abs(i - mid);
      return {
        cls: cn(d === 0 ? "w-[46%] md:w-[30%] z-30" : d === 1 ? "w-[34%] md:w-[22%] z-20 -mx-[5%] md:-mx-[3%]" : "hidden md:block w-[17%] z-10 -mx-[2%]"),
        style: { opacity: d === 0 ? 1 : d === 1 ? 0.75 : 0.4, animationDelay: `${150 + d * 120}ms` },
      };
    };
    const reflection = { WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.22), transparent 55%)", maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.22), transparent 55%)" };
    return (
      <section className="relative isolate overflow-hidden bg-[#07090c] pt-28 text-white md:pt-32">
        {/* Spotlight and paint glows */}
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[70%] w-[70%] -translate-x-1/2 rounded-[50%] bg-white/[0.07] blur-[90px]" />
          <div className="absolute bottom-[10%] left-[15%] h-[40%] w-[35%] rounded-full opacity-30 blur-[120px]" style={{ backgroundColor: tint }} />
          <div className="absolute bottom-[10%] right-[15%] h-[40%] w-[35%] rounded-full opacity-25 blur-[120px]" style={{ backgroundColor: tint2 }} />
          <div className="noise absolute inset-0" />
        </div>

        <div className="container text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
          {eyebrow && <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 backdrop-blur-xl">{eyebrow}</span>}
          <h1 className="bg-gradient-to-b from-white to-white/60 bg-clip-text text-[clamp(2.6rem,6vw,5rem)] font-bold leading-none tracking-[-0.045em] text-transparent">{title}</h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-white/60 md:text-lg">{lead}</p>
        </div>

        {/* Line-up on a glossy floor: every scooter's box shares one bottom edge, reflections hang below it */}
        <div className="relative mt-8 md:mt-10">
          <div className="relative flex items-end justify-center px-2">
            {pics.map((src, i) => {
              const { cls, style } = look(i);
              return (
                <div key={src} className={cn("relative shrink-0 animate-in fade-in slide-in-from-bottom-6 fill-mode-both duration-1000", cls)} style={style}>
                  <img src={src} alt={i === mid ? imageAlt : ""} className="relative z-10 aspect-[4/3] w-full object-contain drop-shadow-[0_20px_18px_rgba(0,0,0,0.55)]" />
                  <img src={src} alt="" aria-hidden className="pointer-events-none absolute left-0 top-[86%] aspect-[4/3] w-full -scale-y-100 object-contain" style={reflection} />
                </div>
              );
            })}
            {/* Horizon line where the wheels meet the floor */}
            <div aria-hidden className="absolute inset-x-0 bottom-[1.8vw] h-px bg-gradient-to-r from-transparent via-white/25 to-transparent md:bottom-[1.1vw]" />
          </div>
          <div aria-hidden className="h-[14vw] bg-gradient-to-b from-white/[0.025] to-transparent md:h-[9vw]" />
        </div>
        {!!chips?.length && (
          <ul className="relative -mt-[6vw] flex flex-wrap justify-center gap-2.5 px-4 pb-14 md:-mt-[4vw] md:pb-16">
            {chips.map((c) => (
              <li key={c} className="rounded-full border border-white/[0.12] bg-white/[0.06] px-4 py-2 text-sm font-medium text-white/80 backdrop-blur-xl">{c}</li>
            ))}
          </ul>
        )}
      </section>
    );
  }

  // split
  return (
    <section className={shell}>
      <Mesh tint={tint} tint2={tint2} />
      <div className={cn("container grid items-center gap-6 pb-14 md:pb-16", image && "md:grid-cols-[1.05fr_1fr]")}>
        <div className="py-6 animate-in fade-in slide-in-from-left-6 duration-700">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h1 className={titleCls}>{title}</h1>
          <p className={leadCls}>{lead}</p>
          <Chips items={chips} />
        </div>
        {image && (
          <div className="relative">
            <div aria-hidden className="glass absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
            <div aria-hidden className="absolute inset-x-[16%] bottom-[7%] h-[6%] rounded-[50%] bg-black/30 blur-xl" />
            <img src={image} alt={imageAlt} className="relative mx-auto aspect-[4/3] w-full max-w-lg object-contain animate-in fade-in slide-in-from-right-8 duration-700" />
          </div>
        )}
      </div>
    </section>
  );
}
