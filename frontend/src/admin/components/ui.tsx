import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { EnquiryStatus, EnquiryType } from "@/lib/types";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight md:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("glass rounded-3xl", className)}>{children}</div>;
}

export const STATUS_META: Record<EnquiryStatus, { label: string; cls: string; dot: string }> = {
  new: { label: "New", cls: "bg-sky-500/10 text-sky-700 ring-sky-500/20", dot: "bg-sky-500" },
  contacted: { label: "Contacted", cls: "bg-amber-500/10 text-amber-700 ring-amber-500/20", dot: "bg-amber-500" },
  qualified: { label: "Qualified", cls: "bg-violet-500/10 text-violet-700 ring-violet-500/20", dot: "bg-violet-500" },
  converted: { label: "Converted", cls: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20", dot: "bg-emerald-500" },
  closed: { label: "Closed", cls: "bg-zinc-500/10 text-zinc-600 ring-zinc-500/20", dot: "bg-zinc-400" },
};

export const TYPE_LABEL: Record<EnquiryType, string> = {
  product: "Product",
  dealership: "Dealership",
  "test-ride": "Test ride",
  general: "General",
  b2b: "B2B",
  battery: "Battery",
};

export function StatusBadge({ status }: { status: EnquiryStatus }) {
  const m = STATUS_META[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", m.cls)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", m.dot)} />
      {m.label}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: React.ElementType; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-black/[0.04]">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </span>
      <p className="mt-4 font-medium">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <div className={cn("h-5 w-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary", className)} />;
}

export const fmtDate = (d: string | Date, withTime = false) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime && { hour: "numeric", minute: "2-digit" }),
  }).format(new Date(d));

export const timeAgo = (d: string) => {
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.round(h / 24);
  if (days < 30) return `${days}d ago`;
  return fmtDate(d);
};

/** Segmented control in the iOS style. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (v: NoInfer<T>) => void;
  options: { value: NoInfer<T>; label: string }[];
  className?: string;
}) {
  return (
    <div className={cn("inline-flex rounded-full bg-black/[0.05] p-1", className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all",
            value === o.value ? "bg-white text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
