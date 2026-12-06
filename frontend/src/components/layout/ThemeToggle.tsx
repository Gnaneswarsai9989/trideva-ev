import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/i18n";

export const THEME_KEY = "trideva:theme";
type Theme = "light" | "dark";

const saved = (): Theme => (localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light");

/**
 * Applies the visitor's light/dark choice to <html> while the public site is mounted.
 * The admin console stays light, so the class is removed when the site unmounts.
 * index.html applies the saved choice before first paint to avoid a flash.
 */
export function useSiteTheme() {
  const [theme, setTheme] = useState<Theme>(saved);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0d1117" : "#f3f6f8");
    return () => root.classList.remove("dark");
  }, [theme]);
  const toggle = () =>
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      return next;
    });
  return { theme, toggle };
}

export default function ThemeToggle({ theme, toggle }: ReturnType<typeof useSiteTheme>) {
  const { t } = useI18n();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? t("Switch to light mode") : t("Switch to dark mode")}
      title={dark ? t("Light mode") : t("Dark mode")}
      className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-full transition hover:bg-line/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <Sun className={`absolute h-[18px] w-[18px] transition-all duration-500 ${dark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`} />
      <Moon className={`absolute h-[18px] w-[18px] transition-all duration-500 ${dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`} />
    </button>
  );
}
