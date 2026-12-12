import { useI18n } from "@/i18n";
import { Link } from "react-router-dom";
import { Clock, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { SITE_NAME, telHref } from "@/lib/site";
import { useSettings } from "@/hooks/use-site";
import { usePublicProducts } from "@/hooks/use-products";
import { NAV } from "./Navbar";
import logo from "@/assets/brand/trideva-emblem.webp";
import SocialIcons from "./SocialIcons";

/** One contact line with a coloured icon in front. */
function ContactRow({ icon: Icon, color, children }: { icon: LucideIcon; color: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white shadow-md shadow-black/30" style={{ background: color }}>
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 pt-1.5 leading-snug">{children}</span>
    </li>
  );
}

export default function Footer() {
  const { t } = useI18n();
  const s = useSettings();
  const { data: products } = usePublicProducts();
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
            <SocialIcons className="mt-6" links={{ instagram: s.instagram, facebook: s.facebook, x: s.x, youtube: s.youtube }} />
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
            <ul className="mt-4 space-y-3 text-sm">
              {s.email && (
                <ContactRow icon={Mail} color="linear-gradient(135deg,#f97316,#ea4335)">
                  <a href={`mailto:${s.email}`} className={`${link} break-all`}>{s.email}</a>
                </ContactRow>
              )}
              {s.phones.map((p) => (
                <ContactRow key={p} icon={Phone} color="linear-gradient(135deg,#34d399,#16a34a)">
                  <a href={telHref(p)} className={link}>{p}</a>
                </ContactRow>
              ))}
              {s.hours && (
                <ContactRow icon={Clock} color="linear-gradient(135deg,#fbbf24,#d97706)">
                  <span className="text-white/70">{t(s.hours)}</span>
                </ContactRow>
              )}
              <ContactRow icon={MapPin} color="linear-gradient(135deg,#60a5fa,#2563eb)">
                {s.mapsLink ? (
                  <a href={s.mapsLink} target="_blank" rel="noreferrer" className={link}>{s.addressLines.join(", ")}</a>
                ) : (
                  <span className="text-white/70">{s.addressLines.join(", ")}</span>
                )}
              </ContactRow>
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
