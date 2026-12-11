import { useI18n } from "@/i18n";
import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowRight, ArrowUp, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { waHref } from "@/lib/site";
import { useSettings } from "@/hooks/use-site";
import { useReveal } from "@/hooks/use-reveal";
import { EnquiryProvider, useEnquiry } from "@/components/enquiry/EnquiryProvider";
import Navbar from "./Navbar";
import Footer from "./Footer";
import FestiveLayer from "@/components/festive/FestiveLayer";

/** Shows the welcome enquiry popup once per browser session, on the home page. */
function WelcomePrompt() {
  const { t } = useI18n();
  const { openEnquiry } = useEnquiry();
  const { welcomePopup } = useSettings();
  const { pathname } = useLocation();
  useEffect(() => {
    if (!welcomePopup || pathname !== "/" || sessionStorage.getItem("trideva:welcome")) return;
    const timer = setTimeout(() => {
      if (document.querySelector('[role="dialog"]')) return;
      sessionStorage.setItem("trideva:welcome", "1");
      openEnquiry({ type: "general", title: t("Welcome to Trideva") });
    }, 9000);
    return () => clearTimeout(timer);
  }, [openEnquiry, welcomePopup, pathname, t]);
  return null;
}

function Announcement() {
  const { t } = useI18n();
  const { announcement, announcementLink } = useSettings();
  const [closed, setClosed] = useState(() => sessionStorage.getItem("trideva:announcement"));
  const shown = !!announcement && closed !== announcement;
  useEffect(() => {
    document.documentElement.style.setProperty("--announcement", shown ? "2.5rem" : "0px");
  }, [shown]);
  if (!shown) return null;
  const body = (
    <span className="inline-flex items-center gap-1.5">
      {t(announcement)}
      {announcementLink && <ArrowRight className="h-3.5 w-3.5 shrink-0" />}
    </span>
  );
  return (
    <div className="relative z-40 bg-foreground px-12 py-2.5 text-center text-sm font-medium text-background">
      {!announcementLink ? body : announcementLink.startsWith("/") ? <Link to={announcementLink}>{body}</Link> : <a href={announcementLink}>{body}</a>}
      <button
        aria-label={t("Dismiss announcement")}
        className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full hover:bg-background/15"
        onClick={() => {
          sessionStorage.setItem("trideva:announcement", announcement);
          setClosed(announcement);
        }}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function FloatingButtons() {
  const { t } = useI18n();
  const { whatsapp: own, phones } = useSettings();
  const whatsapp = own || phones[0]; // falls back to the main phone number
  const [show, setShow] = useState(false);
  useEffect(() => {
    const f = () => setShow(window.scrollY > 900);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label={t("Back to top")}
        tabIndex={show ? 0 : -1}
        className={cn("glass-strong grid h-12 w-12 place-items-center rounded-full transition-all", show ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0")}
      >
        <ArrowUp className="h-5 w-5" />
      </button>
      {whatsapp && (
        <a
          href={waHref(whatsapp)}
          target="_blank"
          rel="noreferrer"
          aria-label={t("Chat with us on WhatsApp")}
          className="group relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl shadow-emerald-900/30 transition hover:scale-105"
        >
          <span aria-hidden className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366] opacity-30 [animation-duration:2.2s]" />
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8" aria-hidden>
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          <span aria-hidden className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-foreground px-3.5 py-2 text-sm font-medium text-background opacity-0 transition group-hover:opacity-100 sm:block">
            {t("Chat on WhatsApp")}
          </span>
        </a>
      )}
    </div>
  );
}

function ScrollManager() {
  const { pathname, hash } = useLocation();
  const prev = useRef(pathname);
  useEffect(() => {
    if (hash) {
      // Wait for late content (models, images) so the target doesn't shift.
      const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" }), 350);
      return () => clearTimeout(timer);
    }
    if (prev.current !== pathname) window.scrollTo({ top: 0, behavior: "instant" });
    prev.current = pathname;
  }, [pathname, hash]);
  return null;
}

export default function SiteLayout() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  useReveal();
  return (
    <EnquiryProvider>
      <div className="min-h-screen overflow-x-clip bg-background">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
          {t("Skip to content")}
        </a>
        <Announcement />
        <Navbar />
        <main id="main" key={pathname} className="page-in">
          <Outlet />
        </main>
        <Footer />
      </div>
      <FloatingButtons />
      <FestiveLayer />
      <ScrollManager />
      <WelcomePrompt />
    </EnquiryProvider>
  );
}
