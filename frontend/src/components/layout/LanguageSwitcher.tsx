import { Check, Globe } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LANGUAGES, useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

export default function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  const current = LANGUAGES.find((l) => l.code === lang)!;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 data-[state=open]:bg-black/5"
      >
        <Globe className="h-[18px] w-[18px]" />
        <span lang={current.html}>{current.short}</span>
        <span className="sr-only">{`${t("Language")}: ${current.label}`}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="w-44 rounded-2xl border-white/70 bg-white/90 p-1.5 shadow-xl backdrop-blur-2xl">
        {LANGUAGES.map((l) => (
          <DropdownMenuItem
            key={l.code}
            lang={l.html}
            onSelect={() => setLang(l.code)}
            className={cn("cursor-pointer justify-between rounded-xl px-3 py-2.5 text-[15px]", l.code === lang && "font-semibold")}
          >
            {l.label}
            {l.code === lang && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
