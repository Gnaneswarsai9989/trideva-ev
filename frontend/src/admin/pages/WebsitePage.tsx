import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { api, assetUrl } from "@/lib/api";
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

const MAX_VIDEO_MB = 100;

/** Upload a video (stored on Cloudinary when it's set up) or paste a link. */
function VideoField({ id, label, hint, value, onChange }: { id: string; label: string; hint: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function upload(file?: File) {
    if (!file) return;
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) return toast.error(`Videos must be under ${MAX_VIDEO_MB} MB`);
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("video", file);
      const { url } = await api<{ url: string }>("/admin/uploads/video", { method: "POST", body: fd });
      onChange(url);
      toast.success("Video uploaded. Save changes to publish it.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-foreground/80">{label}</label>
      {value && <video src={assetUrl(value)} className="aspect-video w-full rounded-2xl bg-black" controls muted playsInline preload="metadata" />}
      <div className="flex gap-2">
        <input id={id} className="glass-input text-sm" placeholder="Empty uses the built-in video" value={value} onChange={(e) => onChange(e.target.value)} />
        <button type="button" className="btn-pill shrink-0 bg-white px-4 text-sm ring-1 ring-black/10 hover:bg-white/80" disabled={busy} onClick={() => ref.current?.click()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} {busy ? "Uploading…" : "Upload"}
        </button>
        {value && (
          <button type="button" aria-label={`Clear ${label.toLowerCase()}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-black/5" onClick={() => onChange("")}>
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">{hint}</p>
      <input ref={ref} type="file" hidden accept="video/mp4,video/webm,video/quicktime" onChange={(e) => upload(e.target.files?.[0])} />
    </div>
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
          {field("heroWord", "Big title behind the scooter", { placeholder: "Empty shows the model name (StormX, Gravix…)", hint: "Up to 20 letters. Shown when the page opens; when a visitor picks a model, its own name takes over. Leave empty to always show the model name." })}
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
        <Group title="Brand film">
          <VideoField
            id="filmPreview"
            label="Background loop"
            hint={`Short, silent clip that plays behind "See Trideva in motion". MP4, WEBM or MOV · max ${MAX_VIDEO_MB} MB.`}
            value={form.filmPreview}
            onChange={(v) => setForm({ ...form, filmPreview: v })}
          />
          <VideoField
            id="filmVideo"
            label="Full film"
            hint={`Opens when visitors press "Watch the film". MP4, WEBM or MOV · max ${MAX_VIDEO_MB} MB.`}
            value={form.filmVideo}
            onChange={(v) => setForm({ ...form, filmVideo: v })}
          />
        </Group>
        <Group title="Social links">
          {field("facebook", "Facebook", { type: "url" })}
          {field("instagram", "Instagram", { type: "url" })}
          {field("youtube", "YouTube", { type: "url" })}
          {field("x", "X (Twitter)", { type: "url", placeholder: "https://x.com/…", hint: "Leave empty to hide the icon." })}
        </Group>
      </div>
    </form>
  );
}
