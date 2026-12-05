import { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { api, assetUrl } from "@/lib/api";
import type { FeatureGroup, GalleryItem, ProductColor } from "@/lib/types";

function Section({ title, hint, action, children }: { title: string; hint?: string; action: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white/50 p-4 ring-1 ring-black/5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
        {action}
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="btn-glass shrink-0 px-3 py-1.5 text-xs">
      <Plus className="h-3.5 w-3.5" /> {children}
    </button>
  );
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-destructive hover:bg-destructive/10">
      <Trash2 className="h-4 w-4" />
    </button>
  );
}

export function UploadTile({ onUploaded, label }: { onUploaded: (urls: string[]) => void; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function upload(list: FileList | null) {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    if (files.length > 10) return toast.error("Upload up to 10 images at a time");
    if (files.some((f) => f.size > 10 * 1024 * 1024)) return toast.error("Each image must be under 10 MB");
    setBusy(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("images", f));
      const { urls } = await api<{ urls: string[] }>("/admin/uploads", { method: "POST", body: fd });
      onUploaded(urls);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() => ref.current?.click()}
        aria-label={label}
        className="grid h-16 w-20 place-items-center rounded-xl border-2 border-dashed border-black/10 text-muted-foreground hover:border-primary/40 hover:text-primary"
      >
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
      </button>
      <input ref={ref} type="file" multiple hidden accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => upload(e.target.files)} />
    </>
  );
}

export function ColorsEditor({ value, onChange }: { value: ProductColor[]; onChange: (v: ProductColor[]) => void }) {
  // Uploads finish later, so always apply them to the newest list.
  const latest = useRef(value);
  latest.current = value;
  const patch = (i: number, p: Partial<ProductColor>) => onChange(latest.current.map((c, j) => (j === i ? { ...c, ...p } : c)));

  return (
    <Section
      title="Colours and photos"
      hint="The first photo is the main one. Colours without photos show a swatch on the website."
      action={<AddButton onClick={() => onChange([...value, { name: "", note: "", hex: "#9ca3af", images: [] }])}>Colour</AddButton>}
    >
      {value.length === 0 && <p className="text-sm text-muted-foreground">No colours yet.</p>}
      {value.map((c, i) => (
        <div key={i} className="rounded-2xl bg-white/70 p-3 ring-1 ring-black/5">
          <div className="flex items-center gap-2">
            <input type="color" aria-label="Colour swatch" value={c.hex} onChange={(e) => patch(i, { hex: e.target.value })} className="h-10 w-10 shrink-0 cursor-pointer rounded-xl border border-black/10 bg-transparent p-0.5" />
            <input className="glass-input h-10 text-sm" aria-label="Colour name" placeholder="Colour name" required value={c.name} onChange={(e) => patch(i, { name: e.target.value })} />
            <input className="glass-input h-10 text-sm" aria-label="Finish" placeholder="Finish (optional)" value={c.note ?? ""} onChange={(e) => patch(i, { note: e.target.value })} />
            <RemoveButton label={`Remove ${c.name || "colour"}`} onClick={() => onChange(value.filter((_, j) => j !== i))} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {c.images.map((src, k) => (
              <div key={src} className="relative h-16 w-20 rounded-xl bg-white ring-1 ring-black/5">
                <img src={assetUrl(src)} alt={`${c.name} ${k + 1}`} className="h-full w-full rounded-xl object-contain" />
                {k === 0 ? (
                  <span className="absolute bottom-0.5 left-0.5 rounded-full bg-foreground px-1.5 text-[10px] font-medium text-white">Main</span>
                ) : (
                  <button
                    type="button"
                    aria-label={`Make photo ${k + 1} the main photo`}
                    title="Make main photo"
                    onClick={() => patch(i, { images: [src, ...c.images.filter((x) => x !== src)] })}
                    className="absolute bottom-0.5 left-0.5 grid h-6 w-6 place-items-center rounded-full bg-white shadow hover:text-primary"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Remove photo ${k + 1}`}
                  onClick={() => patch(i, { images: c.images.filter((x) => x !== src) })}
                  className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white shadow hover:text-destructive"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <UploadTile label={`Upload photos for ${c.name || "this colour"}`} onUploaded={(urls) => patch(i, { images: [...(latest.current[i]?.images ?? []), ...urls] })} />
          </div>
        </div>
      ))}
    </Section>
  );
}

export function FeatureGroupsEditor({ value, onChange }: { value: FeatureGroup[]; onChange: (v: FeatureGroup[]) => void }) {
  const patch = (i: number, p: Partial<FeatureGroup>) => onChange(value.map((g, j) => (j === i ? { ...g, ...p } : g)));
  return (
    <Section title="Feature sections" hint="One feature per line." action={<AddButton onClick={() => onChange([...value, { title: "", items: [] }])}>Section</AddButton>}>
      {value.length === 0 && <p className="text-sm text-muted-foreground">No feature sections yet.</p>}
      {value.map((g, i) => (
        <div key={i} className="rounded-2xl bg-white/70 p-3 ring-1 ring-black/5">
          <div className="mb-2 flex gap-2">
            <input className="glass-input h-10 text-sm font-medium" aria-label="Section title" placeholder="Wheels & brakes" required value={g.title} onChange={(e) => patch(i, { title: e.target.value })} />
            <RemoveButton label={`Remove ${g.title || "section"}`} onClick={() => onChange(value.filter((_, j) => j !== i))} />
          </div>
          <textarea className="glass-input text-sm" aria-label={`${g.title || "Section"} features`} rows={Math.max(3, g.items.length)} value={g.items.join("\n")} onChange={(e) => patch(i, { items: e.target.value.split("\n") })} />
        </div>
      ))}
    </Section>
  );
}

export function GalleryEditor({ value, onChange }: { value: GalleryItem[]; onChange: (v: GalleryItem[]) => void }) {
  const latest = useRef(value);
  latest.current = value;
  return (
    <Section
      title="Close-up photos"
      hint="Shown under “A closer look”."
      action={<UploadTile label="Upload close-up photos" onUploaded={(urls) => onChange([...latest.current, ...urls.map((image) => ({ image, caption: "" }))])} />}
    >
      {value.map((g, i) => (
        <div key={g.image} className="flex items-center gap-2">
          <img src={assetUrl(g.image)} alt="" className="h-12 w-16 shrink-0 rounded-xl object-cover" />
          <input className="glass-input h-10 text-sm" aria-label="Caption" placeholder="Caption" value={g.caption ?? ""} onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))} />
          <RemoveButton label="Remove photo" onClick={() => onChange(value.filter((_, j) => j !== i))} />
        </div>
      ))}
    </Section>
  );
}
