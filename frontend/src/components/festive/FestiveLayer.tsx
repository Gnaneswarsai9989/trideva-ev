import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { useI18n } from "@/i18n";
import { useSettings } from "@/hooks/use-site";
import { activeTheme, festive } from "@/lib/themes";
import FestiveEffects from "./FestiveEffects";
import FestiveIcon from "./FestiveIcon";

/**
 * The festive theme chosen in Admin → Themes: a full-page effect plus a small greeting.
 * `?festive=<id>` previews any theme (or `none`) without saving, which the admin's Preview button uses.
 */
export default function FestiveLayer() {
  const { t } = useI18n();
  const s = useSettings();
  const { search } = useLocation();
  const preview = new URLSearchParams(search).get("festive");
  const theme = useMemo(() => (preview ? (preview === "none" ? undefined : festive(preview)) : activeTheme(s.theme)), [preview, s.theme]);

  const key = `trideva:greeting:${theme?.id}`;
  const [greet, setGreet] = useState(false);
  useEffect(() => {
    setGreet(false);
    if (!theme || !s.themeGreetingOn || sessionStorage.getItem(key)) return;
    const timer = setTimeout(() => setGreet(true), 1500);
    return () => clearTimeout(timer);
  }, [theme, s.themeGreetingOn, key]);

  if (!theme) return null;
  const text = s.themeGreeting.trim() || t(theme.greeting);

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-30">
        <FestiveEffects key={theme.id} effect={theme.effect} />
      </div>
      {greet && (
        <div role="status" className="glass-strong fixed bottom-5 left-5 z-40 flex max-w-[calc(100vw-7rem)] items-center gap-3 rounded-full py-2 pl-3 pr-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <FestiveIcon theme={theme} className="text-xl leading-none" />
          <span className="text-sm font-semibold">{text}</span>
          <button
            type="button"
            aria-label={t("Close greeting")}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-line/5 hover:text-foreground"
            onClick={() => {
              sessionStorage.setItem(key, "1");
              setGreet(false);
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}
