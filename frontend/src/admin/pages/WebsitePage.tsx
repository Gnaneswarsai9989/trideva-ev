import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { api } from "@/lib/api";
import type { SiteSettings } from "@/lib/site";
import { PageHeader, Panel, Spinner } from "../components/ui";

type Form = Omit<SiteSettings, "phones" | "addressLines" | "lat" | "lng"> & { phones: string; addressLines: string; lat: string; lng: string };

const toForm = (s: SiteSettings): Form => ({ ...s, phones: s.phones.join("\n"), addressLines: s.addressLines.join("\n"), lat: String(s.lat), lng: String(s.lng) });
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Panel className="p-6">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      <div className="space-y-4">{children}</div>
    </Panel>
  );
}

export default function WebsitePage() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Form | null>(null);
  const { data, isError } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => api<{ settings: SiteSettings }>("/settings").then((r) => r.settings),
  });

  useEffect(() => {
    if (data) setForm(toForm(data));
  }, [data]);

  const save = useMutation({
    mutationFn: (f: Form) =>
      api<{ settings: SiteSettings }>("/admin/settings", {
        method: "PATCH",
        body: { ...f, phones: lines(f.phones), addressLines: lines(f.addressLines) },
      }),
    onSuccess: ({ settings }) => {
      qc.setQueryData(["admin", "settings"], settings);
      qc.setQueryData(["settings"], settings);
      toast.success("Website updated");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isError) return <PageHeader title="Website" description="Couldn't load the settings. Check that the API server is running." />;
  if (!form) return <div className="grid h-60 place-items-center"><Spinner /></div>;

  const field = (k: keyof Form, label: string, opts: { rows?: number; type?: string; placeholder?: string; hint?: string } = {}) => {
    const props = {
      id: k,
      className: "glass-input",
      placeholder: opts.placeholder,
      value: String(form[k]),
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value }),
    };
    return (
      <div className="space-y-1.5">
        <label htmlFor={k} className="text-[13px] font-medium text-foreground/80">{label}</label>
        {opts.rows ? <textarea rows={opts.rows} {...props} /> : <input type={opts.type ?? "text"} {...props} />}
        {opts.hint && <p className="text-xs text-muted-foreground">{opts.hint}</p>}
      </div>
    );
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(form);
      }}
    >
      <PageHeader
        title="Website"
        description="Text, contact details and links used across the site."
        actions={
          <button className="btn-primary py-2.5 text-sm" disabled={save.isPending}>
            {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
          </button>
        }
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <Group title="Home page">
          {field("heroTitle", "Main headline", { hint: "The first word goes on its own line." })}
          {field("heroText", "Text under the headline", { rows: 3 })}
          {field("tagline", "Tagline (footer)")}
        </Group>
        <Group title="Announcement and popup">
          {field("announcement", "Announcement bar", { placeholder: "Leave empty to hide" })}
          {field("announcementLink", "Announcement link", { placeholder: "/models/stormx" })}
          <label className="flex items-center justify-between gap-4 rounded-2xl bg-white/60 p-4 text-sm ring-1 ring-black/5">
            Show the welcome enquiry popup
            <Switch checked={form.welcomePopup} onCheckedChange={(v) => setForm({ ...form, welcomePopup: v })} />
          </label>
        </Group>
        <Group title="Contact">
          {field("phones", "Phone numbers", { rows: 3, hint: "One per line." })}
          {field("whatsapp", "WhatsApp number", { placeholder: "+91 98765 43210", hint: "For the WhatsApp button on every page. Empty uses your first phone number." })}
          {field("email", "Email", { type: "email" })}
          {field("hours", "Opening hours")}
        </Group>
        <Group title="Location">
          {field("addressLines", "Address", { rows: 3, hint: "One line each." })}
          {field("mapsLink", "Google Maps link", { type: "url" })}
          <div className="grid grid-cols-2 gap-3">
            {field("lat", "Map latitude")}
            {field("lng", "Map longitude")}
          </div>
        </Group>
        <Group title="Social links">
          {field("facebook", "Facebook", { type: "url" })}
          {field("instagram", "Instagram", { type: "url" })}
          {field("youtube", "YouTube", { type: "url" })}
        </Group>
      </div>
    </form>
  );
}
