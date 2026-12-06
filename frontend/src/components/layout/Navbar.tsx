import { useI18n } from "@/i18n";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle, { useSiteTheme } from "./ThemeToggle";
import { assetUrl, cdnImage } from "@/lib/api";

const logo = assetUrl(cdnImage("site/logo-96.webp"));

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/models", label: "Models" },
  { to: "/gallery", label: "Gallery" },
  { to: "/about", label: "About" },
  { to: "/b2b", label: "B2B" },
  { to: "/batteries", label: "Batteries" },
  { to: "/dealers", label: "Dealers" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { openEnquiry } = useEnquiry();
  const { pathname } = useLocation();
  const theme = useSiteTheme();

  useEffect(() => setOpen(false), [pathname]);

  const testRide = () => {
    setOpen(false);
    openEnquiry({ type: "test-ride", title: t("Book a test ride") });
  };

  return (
    <header className="sticky top-0 z-50 h-0 px-3 sm:px-5">
      <nav aria-label={t("Main menu")} className="glass-strong mx-auto flex max-w-6xl translate-y-3 items-center justify-between rounded-full py-2 pl-3 pr-2 sm:translate-y-4">
        <Link to="/" className="flex items-center gap-2.5 rounded-full pr-2">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-sm ring-1 ring-line/5">
            <img src={logo} alt="" className="h-8 w-8 object-contain" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">
            Trideva <span className="text-muted-foreground">EV</span>
          </span>
        </Link>

        <ul className="hidden items-center lg:flex">
          {NAV.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "block whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors xl:px-3.5",
                    isActive ? "bg-foreground/[0.07] text-foreground" : "text-foreground/65 hover:text-foreground"
                  )
                }
              >
                {t(l.label)}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <ThemeToggle {...theme} />
          <LanguageSwitcher />
          <button onClick={testRide} className="hidden rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-all hover:bg-foreground/85 active:scale-95 sm:inline-flex lg:hidden xl:inline-flex">
            {t("Book a test ride")}
          </button>
          <button
            className="grid h-11 w-11 place-items-center rounded-full hover:bg-line/5 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? t("Close menu") : t("Open menu")}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="glass-strong mx-auto mt-6 max-h-[calc(100svh-7rem)] max-w-6xl origin-top overflow-y-auto rounded-4xl bg-surface/90 p-3 animate-in fade-in zoom-in-95 duration-200 lg:hidden">
          <ul>
            {NAV.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  end={l.to === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => cn("block rounded-2xl px-4 py-3 text-lg font-medium", isActive ? "bg-foreground/[0.07]" : "hover:bg-line/5")}
                >
                  {t(l.label)}
                </NavLink>
              </li>
            ))}
          </ul>
          <button className="btn-primary mt-2 w-full" onClick={testRide}>
            {t("Book a test ride")}
          </button>
        </div>
      )}
    </header>
  );
}
