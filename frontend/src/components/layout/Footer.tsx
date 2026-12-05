import { useI18n } from "@/i18n";
import { Link } from "react-router-dom";
import { Facebook, Instagram, Youtube } from "lucide-react";
import { SITE_NAME, telHref } from "@/lib/site";
import { useSettings } from "@/hooks/use-site";
import { usePublicProducts } from "@/hooks/use-products";
import { NAV } from "./Navbar";
import { assetUrl, cdnImage } from "@/lib/api";

const logo = assetUrl(cdnImage("site/logo-96.webp"));

export default function Footer() {
  const { t } = useI18n();
  const s = useSettings();
  const { data: products } = usePublicProducts();
  const socials = [
    { icon: Facebook, href: s.facebook, label: "Facebook" },
    { icon: Instagram, href: s.instagram, label: "Instagram" },
    { icon: Youtube, href: s.youtube, label: "YouTube" },
  ].filter((x) => x.href);
  const heading = "text-sm font-semibold text-white";
  const link = "text-white/70 transition hover:text-white";

  return (
    <footer className="relative isolate overflow-hidden bg-[#0d1216] text-white">
      <div aria-hidden className="absolute -top-40 left-1/2 -z-10 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="container py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.4fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-white">
                <img src={logo} alt="" className="h-9 w-9 object-contain" />
              </span>
              <span className="text-lg font-semibold">{SITE_NAME}</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">{t("Electric mobility from Nellore, Andhra Pradesh.")} {t(s.tagline)}</p>
            <div className="mt-5 flex gap-2">
              {socials.map(({ icon: I, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
                  <I className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h2 className={heading}>{t("Explore")}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV.map((l) => (
                <li key={l.to}><Link to={l.to} className={link}>{t(l.label)}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={heading}>{t("Models")}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {products?.map((p) => (
                <li key={p._id}><Link to={`/models/${p.slug}`} className={link}>{p.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={heading}>{t("Contact")}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {s.email && <li><a href={`mailto:${s.email}`} className={link}>{s.email}</a></li>}
              {s.phones.map((p) => (
                <li key={p}><a href={telHref(p)} className={link}>{p}</a></li>
              ))}
              <li className="text-white/70">{s.addressLines.join(", ")}</li>
            </ul>
          </div>
        </div>
        <p className="mt-14 border-t border-white/10 pt-6 text-sm text-white/60">
          © {new Date().getFullYear()} {SITE_NAME}. {t("All rights reserved.")}
        </p>
      </div>
    </footer>
  );
}
