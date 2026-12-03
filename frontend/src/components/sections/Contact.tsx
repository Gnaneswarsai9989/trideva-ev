import { useI18n } from "@/i18n";
import { useState } from "react";
import { Clock, Loader2, Mail, MapPin, Navigation, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { telHref } from "@/lib/site";
import { useSettings } from "@/hooks/use-site";
import { SectionHeader } from "./shared";
import { cn } from "@/lib/utils";

const empty = { name: "", email: "", phone: "", subject: "", message: "" };

export default function Contact({ home }: { home?: boolean }) {
  const { t } = useI18n();
  const site = useSettings();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: "" }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setErrors({});
    try {
      await api("/messages", { method: "POST", body: form });
      toast.success(t("Message sent"), { description: t("Thanks for reaching out — we'll reply soon.") });
      setForm(empty);
    } catch (err) {
      if (err instanceof ApiError && err.details) setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      toast.error(err instanceof Error ? err.message : t("Could not send message"));
    } finally {
      setSending(false);
    }
  }

  const mapSrc = `https://maps.google.com/maps?q=${site.lat},${site.lng}&z=15&output=embed`;

  const info = [
    { icon: Phone, label: t("Call us"), lines: site.phones, href: telHref },
    { icon: Mail, label: t("Email"), lines: [site.email], href: (l: string) => `mailto:${l}` },
    { icon: Clock, label: t("Hours"), lines: [t(site.hours)] },
    { icon: MapPin, label: t("Visit"), lines: site.addressLines },
  ].filter((i) => i.lines.some(Boolean));

  const err = (k: string) => errors[k] && <span className="text-xs text-destructive">{errors[k]}</span>;

  return (
    <section id="contact" aria-label={t("Contact")} className="relative overflow-hidden py-20 md:py-28">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[32rem] w-[60rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-200/40 via-cyan-200/40 to-lime-200/40 blur-3xl" />
      <div className="container relative">
        {home && <SectionHeader id="contact-title" title={t("Let's talk.")} lead={t("Questions about a model, a dealership or service? Send us a message or call.")} to="/contact" linkLabel={t("Contact page")} />}

        <div className="grid gap-5 lg:grid-cols-5">
          <form onSubmit={submit} className="reveal glass-strong space-y-4 rounded-4xl p-6 md:p-9 lg:col-span-3" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5">
                <span className="text-[13px] font-medium text-foreground/80">{t("Name")}</span>
                <input className={cn("glass-input", errors.name && "border-destructive/60")} value={form.name} onChange={set("name")} required autoComplete="name" placeholder={t("Your name")} />
                {err("name")}
              </label>
              <label className="space-y-1.5">
                <span className="text-[13px] font-medium text-foreground/80">{t("Email")}</span>
                <input className={cn("glass-input", errors.email && "border-destructive/60")} type="email" value={form.email} onChange={set("email")} required autoComplete="email" placeholder="you@example.com" />
                {err("email")}
              </label>
              <label className="space-y-1.5">
                <span className="text-[13px] font-medium text-foreground/80">{t("Phone")} <span className="text-muted-foreground">{t("(optional)")}</span></span>
                <input className={cn("glass-input", errors.phone && "border-destructive/60")} type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="+91 98765 43210" />
                {err("phone")}
              </label>
              <label className="space-y-1.5">
                <span className="text-[13px] font-medium text-foreground/80">{t("Subject")}</span>
                <input className="glass-input" value={form.subject} onChange={set("subject")} placeholder={t("What's this about?")} />
              </label>
            </div>
            <label className="block space-y-1.5">
              <span className="text-[13px] font-medium text-foreground/80">{t("Message")}</span>
              <textarea className={cn("glass-input min-h-[150px] resize-y", errors.message && "border-destructive/60")} value={form.message} onChange={set("message")} required placeholder={t("Tell us what you need…")} />
              {err("message")}
            </label>
            <button type="submit" disabled={sending} className="btn-primary w-full py-3.5 sm:w-auto sm:px-8">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {sending ? t("Sending…") : t("Send message")}
            </button>
          </form>

          <div className="reveal grid gap-5 lg:col-span-2">
            <div className="glass grid gap-5 rounded-4xl p-6 sm:grid-cols-2 md:p-7 lg:grid-cols-1 xl:grid-cols-2">
              {info.map(({ icon: Icon, label, lines, href }) => (
                <div key={label} className="flex gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary/10">
                    <Icon className="h-[18px] w-[18px] text-primary" />
                  </span>
                  <div className="min-w-0 text-sm">
                    <div className="font-semibold">{label}</div>
                    {lines.map((l) =>
                      href ? (
                        <a key={l} href={href(l)} className="block text-muted-foreground hover:text-primary">{l}</a>
                      ) : (
                        <div key={l} className="text-muted-foreground">{l}</div>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="glass relative min-h-[280px] overflow-hidden rounded-4xl p-2">
              <iframe
                title={t("Trideva EV Industries location")}
                src={mapSrc}
                className="h-full min-h-[264px] w-full rounded-[1.6rem] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a href={site.mapsLink} target="_blank" rel="noreferrer" className="glass-strong absolute bottom-5 right-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium shadow-lg">
                <Navigation className="h-4 w-4 text-primary" /> {t("Directions")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
