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

/** Banner at the top of each separate page. */
export function PageHero({ title, lead, image, imageAlt = "", tint = "#1f8f67" }: { title: ReactNode; lead: string; image?: string; imageAlt?: string; tint?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-[#f3f6f8] pt-28 md:pt-32">
      <div aria-hidden className="absolute inset-0 -z-20 opacity-10" style={{ backgroundColor: tint }} />
      <div aria-hidden className="absolute -right-[8%] -top-[30%] -z-10 aspect-square w-[55%] rounded-full opacity-35 blur-[100px]" style={{ backgroundColor: tint }} />
      <div className={cn("container grid items-center gap-6 pb-14 md:pb-16", image && "md:grid-cols-[1.1fr_1fr]")}>
        <div className="py-6">
          <h1 className="text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.08] tracking-[-0.04em]">{title}</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/70 md:text-lg">{lead}</p>
        </div>
        {image && (
          <div className="relative">
            <div aria-hidden className="absolute inset-x-[14%] bottom-[5%] h-[7%] rounded-[50%] bg-black/30 blur-xl" />
            <img src={image} alt={imageAlt} className="relative mx-auto aspect-[4/3] w-full max-w-lg object-contain animate-in fade-in slide-in-from-right-8 duration-700" />
          </div>
        )}
      </div>
    </section>
  );
}
