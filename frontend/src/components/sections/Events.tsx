import { useMemo, useState } from "react";
import { ArrowUpRight, CalendarDays, Clapperboard, MapPin, Play } from "lucide-react";
import { useI18n } from "@/i18n";
import { useContent, useSettings } from "@/hooks/use-site";
import logo from "@/assets/brand/trideva-emblem.webp";
import { assetUrl } from "@/lib/api";
import type { EventItem } from "@/lib/site";
import { cn } from "@/lib/utils";
import { parseVideo, PLATFORM_LABEL, type VideoSource } from "@/lib/video";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const LOCALE = { en: "en-IN", zh: "zh-CN", sw: "sw-KE" } as const;
const IG_GRADIENT = "radial-gradient(circle at 30% 107%, #fdf497 0%, #fd5949 40%, #d6249f 62%, #285AEB 95%)";

function useDate() {
  const { lang } = useI18n();
  return (d: string) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString(LOCALE[lang], { day: "numeric", month: "long", year: "numeric" }) : "");
}

/** Newest first by event date; undated events come last, in the admin's order. */
const byDate = (a: EventItem, b: EventItem) => (b.date || "").localeCompare(a.date || "");

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
    </svg>
  );
}

/** Plays any supported source in place. */
function Player({ src, title, poster, autoPlay }: { src: VideoSource; title: string; poster?: string; autoPlay?: boolean }) {
  const { t } = useI18n();
  if (src.kind === "instagram")
    return (
      <div className="mx-auto h-[min(78vh,700px)] w-full max-w-[420px] overflow-hidden rounded-4xl bg-white shadow-2xl ring-1 ring-line/10">
        <iframe src={src.embed} title={title} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; clipboard-write" className="h-full w-full border-0" />
      </div>
    );
  if (src.kind === "youtube")
    return (
      <div className={cn("mx-auto w-full overflow-hidden rounded-4xl bg-black shadow-2xl", src.vertical ? "aspect-[9/16] max-h-[78vh] max-w-[420px]" : "aspect-video")}>
        <iframe
          src={src.embed + (autoPlay ? "&autoplay=1" : "")}
          title={title}
          loading="lazy"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    );
  if (src.kind === "file")
    return (
      <video src={src.src} poster={poster} controls playsInline autoPlay={autoPlay} preload="metadata" className="mx-auto max-h-[78vh] w-full rounded-4xl bg-black shadow-2xl" />
    );
  return (
    <a href={src.url} target="_blank" rel="noreferrer" className="btn-primary">
      {t("Watch video")} <ArrowUpRight className="h-4 w-4" />
    </a>
  );
}

function Meta({ e, src, light }: { e: EventItem; src: VideoSource; light?: boolean }) {
  const { t } = useI18n();
  const fmt = useDate();
  const chip = cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium", light ? "bg-white/15 text-white backdrop-blur" : "bg-line/[0.05] text-foreground/75 ring-1 ring-line/[0.06]");
  return (
    <div className="flex flex-wrap gap-2">
      <span className={chip}>
        {src.kind === "instagram" ? <InstagramGlyph className="h-3.5 w-3.5" /> : <Clapperboard className="h-3.5 w-3.5" />}
        {t(PLATFORM_LABEL[src.kind])}
      </span>
      {e.date && <span className={chip}><CalendarDays className="h-3.5 w-3.5" />{fmt(e.date)}</span>}
      {e.location && <span className={chip}><MapPin className="h-3.5 w-3.5" />{e.location}</span>}
    </div>
  );
}

function SourceLink({ src }: { src: VideoSource }) {
  const { t } = useI18n();
  if (src.kind !== "instagram" && src.kind !== "youtube") return null;
  return (
    <a href={src.url} target="_blank" rel="noreferrer" className="btn-glass mt-6 w-fit">
      {src.kind === "instagram" ? <InstagramGlyph className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      {src.kind === "instagram" ? t("Watch on Instagram") : t("Watch on YouTube")} <ArrowUpRight className="h-4 w-4" />
    </a>
  );
}

/** Card artwork: the admin's cover, else the YouTube thumbnail or a frame of the video, else an Instagram-style gradient. */
function Poster({ e, src }: { e: EventItem; src: VideoSource }) {
  if (e.image) return <img src={assetUrl(e.image)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />;
  if (src.kind === "youtube") return <img src={src.thumb} alt="" loading="lazy" className="h-full w-full scale-[1.35] object-cover transition-transform duration-700 group-hover:scale-[1.42]" />;
  if (src.kind === "file") return <video src={`${src.src}#t=0.5`} muted playsInline preload="metadata" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />;
  return (
    <div className="relative h-full w-full overflow-hidden transition-transform duration-700 group-hover:scale-105" style={{ background: src.kind === "instagram" ? IG_GRADIENT : "linear-gradient(160deg,#0f2a44,#1f8f67)" }}>
      {src.kind === "instagram" ? <InstagramGlyph className="absolute -right-10 -top-10 h-56 w-56 rotate-12 text-white/20" /> : <Clapperboard className="absolute -right-8 -top-8 h-48 w-48 rotate-12 text-white/15" />}
    </div>
  );
}

function Card({ e, onOpen }: { e: EventItem; onOpen: () => void }) {
  const { t } = useI18n();
  const src = parseVideo(e.video);
  return (
    <article className="reveal">
      <button type="button" onClick={onOpen} aria-label={t("Play {title}", { title: e.title })} className="group relative block aspect-[4/5] w-full overflow-hidden rounded-4xl bg-foreground text-left shadow-lg ring-1 ring-line/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30">
        <Poster e={e} src={src} />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />
        <span aria-hidden className="absolute left-1/2 top-[42%] grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-white/20 text-white shadow-xl backdrop-blur-xl transition duration-500 group-hover:scale-110 group-hover:bg-white/30">
          <Play className="ml-1 h-7 w-7 fill-current" />
        </span>
        <div className="absolute inset-x-0 bottom-0 p-5">
          <Meta e={e} src={src} light />
          <h3 className="mt-3 line-clamp-2 text-xl font-semibold leading-snug text-white">{e.title}</h3>
          {e.description && <p className="mt-1.5 line-clamp-2 text-sm text-white/75">{e.description}</p>}
        </div>
      </button>
    </article>
  );
}

function Featured({ e }: { e: EventItem }) {
  const { t } = useI18n();
  const src = parseVideo(e.video);
  return (
    <article className="reveal relative">
      <div aria-hidden className="absolute -inset-4 -z-10 rounded-[3rem] opacity-60 blur-3xl" style={{ background: "linear-gradient(120deg,rgba(214,36,159,.25),rgba(40,90,235,.2),rgba(31,143,103,.25))" }} />
      <div className="glass-strong grid items-center gap-8 rounded-5xl p-5 md:p-8 lg:grid-cols-[minmax(0,440px)_1fr] lg:gap-14">
        <Player src={src} title={e.title} poster={e.image ? assetUrl(e.image) : undefined} />
        <div className="px-1 pb-2 lg:py-6">
          <span className="eyebrow mb-5">{t("Latest")}</span>
          <Meta e={e} src={src} />
          <h2 className="mt-4 text-[clamp(1.7rem,3.2vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.035em]">{e.title}</h2>
          {e.description && <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-muted-foreground md:text-lg">{e.description}</p>}
          <SourceLink src={src} />
        </div>
      </div>
    </article>
  );
}

/** Instagram profile card: handle from the link in Admin → Website, with Follow and Reels buttons. */
function InstagramPanel() {
  const { t } = useI18n();
  const { instagram } = useSettings();
  const handle = instagram.match(/instagram\.com\/([\w.]+)/i)?.[1];
  if (!handle) return null;
  const profile = `https://www.instagram.com/${handle}/`;
  return (
    <div className="reveal relative mb-14 rounded-5xl p-[1.5px] shadow-xl shadow-fuchsia-900/10" style={{ background: IG_GRADIENT }}>
      <div className="glass-strong flex flex-col items-center gap-6 rounded-[calc(2.5rem-1.5px)] bg-surface/90 p-6 text-center md:flex-row md:p-8 md:text-left">
        <a href={profile} target="_blank" rel="noreferrer" aria-hidden tabIndex={-1} className="shrink-0 rounded-full p-[3px]" style={{ background: IG_GRADIENT }}>
          <span className="block rounded-full bg-surface p-[3px]">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-white">
              <img src={logo} alt="" className="h-14 w-14 object-contain" />
            </span>
          </span>
        </a>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-center gap-1.5 md:justify-start">
            <span className="text-lg font-bold">{handle}</span>
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-label={t("Verified")} role="img">
              <path fill="#0095F6" d="m12 1.5 2.5 1.8 3.1-.1 1 2.9 2.5 1.9-.9 3 .9 3-2.5 1.9-1 2.9-3.1-.1L12 22.5l-2.5-1.8-3.1.1-1-2.9-2.5-1.9.9-3-.9-3 2.5-1.9 1-2.9 3.1.1L12 1.5Z" />
              <path fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="m8.2 12.2 2.5 2.5 5.1-5.2" />
            </svg>
          </div>
          <p className="mt-1 text-muted-foreground">{t("Reels from our factory, launches and rides. Follow us for the latest from Trideva.")}</p>
        </div>
        <div className="flex shrink-0 flex-wrap justify-center gap-3">
          <a href={profile} target="_blank" rel="noreferrer" className="btn-pill text-white shadow-lg shadow-fuchsia-600/25 hover:brightness-110" style={{ background: IG_GRADIENT }}>
            <InstagramGlyph className="h-4 w-4" /> {t("Follow on Instagram")}
          </a>
          <a href={`${profile}reels/`} target="_blank" rel="noreferrer" className="btn-glass">
            <Play className="h-4 w-4" /> {t("Watch reels")} <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default function Events() {
  const { t } = useI18n();
  const { data, isLoading } = useContent("events");
  const list = useMemo(() => [...(data ?? [])].sort(byDate), [data]);
  const [open, setOpen] = useState<EventItem | null>(null);
  const openSrc = open ? parseVideo(open.video) : null;

  if (isLoading)
    return (
      <div className="container py-16">
        <div className="h-[420px] animate-pulse rounded-5xl bg-line/[0.05]" />
      </div>
    );
  if (!list.length)
    return (
      <section className="container py-16 md:py-20">
        <InstagramPanel />
        <div className="glass mx-auto max-w-lg rounded-5xl px-8 py-12 text-center">
          <Clapperboard className="mx-auto h-10 w-10 text-primary" />
          <p className="mt-4 text-lg font-semibold">{t("Events are coming soon.")}</p>
          <p className="mt-1 text-muted-foreground">{t("Follow us on Instagram for the latest from Trideva.")}</p>
        </div>
      </section>
    );

  const [first, ...rest] = list;
  return (
    <section aria-label={t("Events")} className="py-16 md:py-20">
      <div className="container">
        <InstagramPanel />
        <Featured e={first} />
        {!!rest.length && (
          <>
            <h2 className="section-title reveal mb-8 mt-20 md:mb-10">{t("More events")}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((e) => <Card key={e._id} e={e} onOpen={() => setOpen(e)} />)}
            </div>
          </>
        )}
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[94vh] max-w-[calc(100vw-1.5rem)] overflow-y-auto p-4 sm:max-w-5xl md:p-6">
          {open && openSrc && (
            <div className="grid items-start gap-6 md:grid-cols-[minmax(0,420px)_1fr]">
              <Player src={openSrc} title={open.title} poster={open.image ? assetUrl(open.image) : undefined} autoPlay />
              <div className="md:py-4">
                <Meta e={open} src={openSrc} />
                <DialogTitle className="mt-4 text-2xl font-bold leading-tight tracking-tight md:text-3xl">{open.title}</DialogTitle>
                <DialogDescription asChild>
                  <div className="mt-3 whitespace-pre-line text-base leading-relaxed text-muted-foreground">{open.description}</div>
                </DialogDescription>
                <SourceLink src={openSrc} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
