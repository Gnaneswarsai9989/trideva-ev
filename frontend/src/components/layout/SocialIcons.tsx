import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Network = "instagram" | "facebook" | "x" | "youtube";

/** Round, brand-coloured social icons (Instagram gradient, Facebook blue, X black, YouTube red). */
const ICONS: Record<Network, { label: string; bg: string; glyph: ReactNode }> = {
  instagram: {
    label: "Instagram",
    bg: "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)",
    glyph: (
      <g fill="none" stroke="#fff" strokeWidth="1.9">
        <rect x="6" y="6" width="12" height="12" rx="3.6" />
        <circle cx="12" cy="12" r="2.9" />
        <circle cx="15.5" cy="8.5" r="0.4" fill="#fff" strokeWidth="0.9" />
      </g>
    ),
  },
  facebook: {
    label: "Facebook",
    bg: "#1877F2",
    glyph: <path fill="#fff" d="M13.4 19.5v-6.1h2.05l.31-2.38H13.4V9.5c0-.69.19-1.16 1.18-1.16h1.26V6.21A16.9 16.9 0 0 0 14 6.12c-1.82 0-3.07 1.11-3.07 3.15v1.76H8.88v2.38h2.06v6.1h2.46Z" />,
  },
  x: {
    label: "X",
    bg: "#000",
    glyph: <path fill="#fff" d="M15.75 6.5h1.84l-4.02 4.6 4.73 6.25h-3.7l-2.9-3.79-3.32 3.79H6.54l4.3-4.92L6.3 6.5h3.8l2.62 3.47 3.03-3.47Zm-.65 9.75h1.02L9.53 7.54H8.44l6.66 8.71Z" />,
  },
  youtube: {
    label: "YouTube",
    bg: "#FF0000",
    glyph: <path fill="#fff" d="M10 8.6v6.8l5.6-3.4L10 8.6Z" />,
  },
};

export default function SocialIcons({ links, className }: { links: Partial<Record<Network, string>>; className?: string }) {
  const order: Network[] = ["instagram", "facebook", "x", "youtube"];
  const shown = order.filter((n) => links[n]);
  if (!shown.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-3", className)}>
      {shown.map((n) => (
        <li key={n}>
          <a
            href={links[n]}
            target="_blank"
            rel="noreferrer"
            aria-label={ICONS[n].label}
            className="grid h-11 w-11 place-items-center rounded-full shadow-lg shadow-black/30 ring-1 ring-white/15 transition duration-300 hover:-translate-y-0.5 hover:scale-105 hover:shadow-xl"
            style={{ background: ICONS[n].bg }}
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden>
              {ICONS[n].glyph}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
