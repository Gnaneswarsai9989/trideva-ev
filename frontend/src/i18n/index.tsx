import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { zh } from "./zh";
import { sw } from "./sw";

export const LANGUAGES = [
  { code: "en", label: "English", short: "EN", html: "en" },
  { code: "zh", label: "中文", short: "中文", html: "zh-Hans" },
  { code: "sw", label: "Kiswahili", short: "SW", html: "sw" },
] as const;

export type Lang = (typeof LANGUAGES)[number]["code"];
type Vars = Record<string, string | number | undefined>;

/**
 * English text is the key. Website text and the bundled content (models, FAQs,
 * colours) have translations; anything added later in the admin shows in English
 * until a translation is added to zh.ts / sw.ts.
 */
const DICTS: Record<Exclude<Lang, "en">, Record<string, string>> = { zh, sw };
const STORAGE_KEY = "trideva:lang";

function initialLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (LANGUAGES.some((l) => l.code === saved)) return saved as Lang;
  const nav = navigator.language.toLowerCase();
  if (nav.startsWith("zh")) return "zh";
  if (nav.startsWith("sw")) return "sw";
  return "en";
}

const fill = (s: string, vars?: Vars) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined ? m : String(vars[k]))) : s;

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (text: string | undefined, vars?: Vars) => string };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((l: Lang) => {
    localStorage.setItem(STORAGE_KEY, l);
    setLangState(l);
  }, []);

  useEffect(() => {
    document.documentElement.lang = LANGUAGES.find((l) => l.code === lang)!.html;
  }, [lang]);

  const t = useCallback(
    (text: string | undefined, vars?: Vars) => {
      if (!text) return "";
      const dict = lang === "en" ? undefined : DICTS[lang];
      return fill(dict?.[text.trim()] ?? text, vars);
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const c = useContext(I18nContext);
  if (!c) throw new Error("useI18n must be used inside <I18nProvider>");
  return c;
}
