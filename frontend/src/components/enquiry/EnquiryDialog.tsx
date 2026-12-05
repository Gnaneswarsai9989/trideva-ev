import { useI18n } from "@/i18n";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api, ApiError, assetUrl, cdnImage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { EnquiryType } from "@/lib/types";
import type { EnquiryIntent } from "./EnquiryProvider";

const logo = assetUrl(cdnImage("site/logo-96.webp"));

const TYPES: { value: EnquiryType; label: string }[] = [
  { value: "general", label: "General" },
  { value: "test-ride", label: "Test ride" },
  { value: "dealership", label: "Dealership" },
  { value: "product", label: "Product" },
  { value: "b2b", label: "B2B" },
  { value: "battery", label: "Battery" },
];

/** Only offered when the form is opened for them (product page, B2B page, Batteries page). */
const CONTEXTUAL: EnquiryType[] = ["product", "b2b", "battery"];
const BUSINESS: EnquiryType[] = ["dealership", "b2b", "battery"];

const PLACEHOLDER: Partial<Record<EnquiryType, string>> = {
  "test-ride": "Preferred date and time",
  b2b: "Model, quantity and where you need them",
  battery: "Capacity, voltage, quantity and what it's for",
};

const empty = { name: "", email: "", phone: "", dealershipName: "", city: "", address: "", message: "" };

type Props = { open: boolean; onOpenChange: (o: boolean) => void; intent: EnquiryIntent };

export default function EnquiryDialog({ open, onOpenChange, intent }: Props) {
  const { t } = useI18n();
  const [type, setType] = useState<EnquiryType>(intent.type);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (open) {
      setType(intent.type);
      setErrors({});
      setDone(false);
    }
  }, [open, intent]);

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: "" }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      await api("/enquiries", {
        method: "POST",
        body: {
          ...form,
          type,
          product: intent.product?._id ?? "",
          productName: intent.product?.name ?? "",
          color: intent.color ?? "",
        },
      });
      setDone(true);
      setForm(empty);
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      }
      toast.error(err instanceof Error ? err.message : t("Something went wrong"));
    } finally {
      setSubmitting(false);
    }
  }

  const field = (k: keyof typeof empty, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block space-y-1.5">
      <span className="text-[13px] font-medium text-foreground/80">{t(label)}</span>
      <input
        className={cn("glass-input", errors[k] && "border-destructive/60 focus:ring-destructive/10")}
        value={form[k]}
        onChange={set(k)}
        disabled={submitting}
        aria-invalid={!!errors[k]}
        {...props}
      />
      {errors[k] && <span className="text-xs text-destructive">{errors[k]}</span>}
    </label>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[92vh] max-w-[calc(100vw-1.5rem)] overflow-y-auto p-0 sm:max-w-xl scrollbar-none"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          document.getElementById("enquiry-name")?.focus();
        }}
      >
        {done ? (
          <div className="flex flex-col items-center px-8 py-14 text-center animate-fade-up">
            <div className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-primary/10">
              <CheckCircle2 className="h-9 w-9 text-primary" />
            </div>
            <DialogTitle className="text-2xl font-semibold">{t("Thank you!")}</DialogTitle>
            <DialogDescription className="mt-2 max-w-sm text-base">
              {t("We've received your enquiry. Our team will reach out within one business day.")}
            </DialogDescription>
            <button className="btn-primary mt-8" onClick={() => onOpenChange(false)}>
              {t("Done")}
            </button>
          </div>
        ) : (
          <>
            <DialogHeader className="block border-b border-black/5 px-6 pb-5 pt-6 text-left sm:text-left">
              <div className="flex items-center gap-3.5">
                <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                  {intent.product?.image ? (
                    <img src={assetUrl(intent.product.image)} alt="" className="h-full w-full object-contain" />
                  ) : (
                    <img src={logo} alt="" className="h-9 w-9 object-contain" />
                  )}
                </div>
                <div className="min-w-0">
                  <DialogTitle className="text-xl font-semibold">
                    {intent.title || (intent.product ? t("Enquire about {name}", { name: intent.product.name }) : t("Get in touch"))}
                  </DialogTitle>
                  <DialogDescription className="mt-0.5">
                    {intent.color ? t("Colour: {color}", { color: t(intent.color) }) : t("Tell us a little about you — we'll take it from there.")}
                  </DialogDescription>
                </div>
              </div>

              <div className="pt-5">
              <div className="inline-flex w-full rounded-full bg-black/[0.05] p-1" role="radiogroup" aria-label={t("Enquiry type")}>
                {TYPES.filter((ty) => !CONTEXTUAL.includes(ty.value) || ty.value === intent.type || (ty.value === "product" && intent.product)).map((ty) => (
                  <button
                    key={ty.value}
                    type="button"
                    role="radio"
                    aria-checked={type === ty.value}
                    onClick={() => setType(ty.value)}
                    className={cn(
                      "flex-1 rounded-full px-3 py-1.5 text-[13px] font-medium transition-all",
                      type === ty.value ? "bg-white text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t(ty.label)}
                  </button>
                ))}
              </div>
              </div>
            </DialogHeader>

            <form onSubmit={submit} className="space-y-4 px-6 py-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {field("name", "Full name", { id: "enquiry-name", required: true, autoComplete: "name", placeholder: t("Your name") })}
                {field("phone", "Phone", { required: true, type: "tel", autoComplete: "tel", placeholder: "+91 98765 43210" })}
              </div>
              {field("email", "Email", { required: true, type: "email", autoComplete: "email", placeholder: "you@example.com" })}
              <div className="grid gap-4 sm:grid-cols-2">
                {BUSINESS.includes(type)
                  ? field("dealershipName", type === "dealership" ? "Business / dealership" : "Company", { required: type !== "battery", placeholder: t("Company name") })
                  : null}
                {field("city", "City", { autoComplete: "address-level2", placeholder: "Nellore" })}
              </div>
              {type === "dealership" && field("address", "Address", { placeholder: t("Showroom address") })}
              <label className="block space-y-1.5">
                <span className="text-[13px] font-medium text-foreground/80">{t("Message")} <span className="text-muted-foreground">{t("(optional)")}</span></span>
                <textarea
                  className="glass-input resize-none"
                  rows={3}
                  value={form.message}
                  onChange={set("message")}
                  disabled={submitting}
                  placeholder={t(PLACEHOLDER[type] ?? "How can we help?")}
                />
              </label>

              <button type="submit" disabled={submitting} className="btn-brand w-full py-3.5">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {submitting ? t("Sending…") : t("Submit enquiry")}
              </button>
              <p className="text-center text-xs text-muted-foreground">
                {t("We'll only use your details to respond to this enquiry.")}
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
