import type { FestiveTheme } from "@/lib/themes";

/** Theme emoji, except the tricolour, which is drawn because Windows shows the flag emoji as "IN". */
export default function FestiveIcon({ theme, className }: { theme: FestiveTheme; className?: string }) {
  if (theme.id === "tricolour")
    return (
      <span aria-hidden className={`inline-flex h-[0.8em] w-[1.2em] flex-col overflow-hidden rounded-[2px] align-[-0.05em] ring-1 ring-black/10 ${className ?? ""}`}>
        <span className="flex-1 bg-[#FF9933]" />
        <span className="relative flex-1 bg-white">
          <span className="absolute left-1/2 top-1/2 h-[70%] w-[0.3em] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#000080]" />
        </span>
        <span className="flex-1 bg-[#138808]" />
      </span>
    );
  return <span aria-hidden className={className}>{theme.icon}</span>;
}
