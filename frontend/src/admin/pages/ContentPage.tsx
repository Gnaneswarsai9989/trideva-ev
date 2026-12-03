import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Images, Loader2, MapPin, MessageSquareQuote, Pencil, Plus, HelpCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import { api, assetUrl } from "@/lib/api";
import type { ContentType } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useAuth } from "../AuthProvider";
import { UploadTile } from "../components/ProductEditors";
import { EmptyState, PageHeader, Panel, Spinner } from "../components/ui";

type Field = { key: string; label: string; kind?: "textarea" | "image" | "rating" | "fit" | "email" | "url"; required?: boolean; placeholder?: string };
type Item = Record<string, string | number | boolean> & { _id: string; isActive: boolean; sortOrder: number };
type Config = { title: string; one: string; description: string; icon: React.ElementType; fields: Field[]; primary: string; secondary: (i: Item) => string };

const CONFIG: Record<ContentType, Config> = {
  gallery: {
    title: "Gallery",
    one: "photo",
    description: "Photos on the Gallery page. The first six also show on the home page.",
    icon: Images,
    primary: "title",
    secondary: (i) => (i.fit === "contain" ? "Cut-out" : "Full photo"),
    fields: [
      { key: "image", label: "Photo", kind: "image", required: true },
      { key: "title", label: "Caption" },
      { key: "fit", label: "Display", kind: "fit" },
    ],
  },
  dealers: {
    title: "Dealers",
    one: "dealer",
    description: "Shown on the Dealers page with search by city.",
    icon: MapPin,
    primary: "name",
    secondary: (i) => [i.city, i.state, i.phone].filter(Boolean).join(" · "),
    fields: [
      { key: "name", label: "Dealer name", required: true },
      { key: "city", label: "City", required: true },
      { key: "state", label: "State" },
      { key: "phone", label: "Phone" },
      { key: "email", label: "Email", kind: "email" },
      { key: "mapUrl", label: "Google Maps link", kind: "url", placeholder: "https://maps.app.goo.gl/…" },
      { key: "address", label: "Address", kind: "textarea" },
    ],
  },
  testimonials: {
    title: "Testimonials",
    one: "testimonial",
    description: "Real customer reviews. The section stays hidden until you add one.",
    icon: MessageSquareQuote,
    primary: "name",
    secondary: (i) => `${i.rating}/5 · ${String(i.text)}`,
    fields: [
      { key: "name", label: "Customer name", required: true },
      { key: "city", label: "City" },
      { key: "product", label: "Model", placeholder: "StormX" },
      { key: "rating", label: "Rating", kind: "rating" },
      { key: "text", label: "Review", kind: "textarea", required: true },
      { key: "image", label: "Photo (optional)", kind: "image" },
    ],
  },
  faqs: {
    title: "FAQs",
    one: "question",
    description: "Shown on the home and Contact pages.",
    icon: HelpCircle,
    primary: "question",
    secondary: (i) => String(i.answer),
    fields: [
      { key: "question", label: "Question", required: true },
      { key: "answer", label: "Answer", kind: "textarea", required: true },
    ],
  },
};

const blank = (c: Config, sortOrder: number) =>
  ({ ...Object.fromEntries(c.fields.map((f) => [f.key, f.kind === "rating" ? 5 : f.kind === "fit" ? "cover" : ""])), isActive: true, sortOrder }) as Omit<Item, "_id">;

export default function ContentPage({ type }: { type: ContentType }) {
  const c = CONFIG[type];
  const qc = useQueryClient();
  const { user } = useAuth();
  const [form, setForm] = useState<Partial<Item> | null>(null);
  const [deleting, setDeleting] = useState<Item | null>(null);

  const { data: items, isLoading, isError } = useQuery({
    queryKey: ["admin", "content", type],
    queryFn: () => api<{ items: Item[] }>(`/admin/content/${type}`).then((r) => r.items),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "content", type] });
    qc.invalidateQueries({ queryKey: ["content", type] });
  };
  const onError = (e: Error) => toast.error(e.message);

  const save = useMutation({
    mutationFn: (f: Partial<Item>) => {
      const body = Object.fromEntries([...c.fields.map((x) => x.key), "isActive", "sortOrder"].map((k) => [k, f[k]]));
      return f._id ? api(`/admin/content/${type}/${f._id}`, { method: "PATCH", body }) : api(`/admin/content/${type}`, { method: "POST", body });
    },
    onSuccess: () => {
      toast.success("Saved");
      setForm(null);
      refresh();
    },
    onError,
  });
  const toggle = useMutation({
    mutationFn: (i: Item) => api(`/admin/content/${type}/${i._id}`, { method: "PATCH", body: { isActive: !i.isActive } }),
    onSuccess: refresh,
    onError,
  });
  const remove = useMutation({
    mutationFn: (i: Item) => api(`/admin/content/${type}/${i._id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Deleted");
      refresh();
    },
    onError,
  });

  const add = (
    <button className="btn-primary py-2.5 text-sm" onClick={() => setForm(blank(c, Math.max(0, ...(items ?? []).map((i) => i.sortOrder + 1))))}>
      <Plus className="h-4 w-4" /> Add {c.one}
    </button>
  );

  const input = (f: Field) => {
    const value = form?.[f.key] ?? "";
    const set = (v: string | number) => setForm((p) => p && { ...p, [f.key]: v });
    switch (f.kind) {
      case "textarea":
        return <textarea id={f.key} className="glass-input" rows={5} required={f.required} value={String(value)} onChange={(e) => set(e.target.value)} />;
      case "rating":
        return (
          <select id={f.key} className="glass-input" value={Number(value)} onChange={(e) => set(Number(e.target.value))}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
          </select>
        );
      case "fit":
        return (
          <select id={f.key} className="glass-input" value={String(value)} onChange={(e) => set(e.target.value)}>
            <option value="cover">Fill the tile (normal photo)</option>
            <option value="contain">Show whole image (transparent cut-out)</option>
          </select>
        );
      case "image":
        return (
          <div className="flex items-center gap-3">
            {value && <img src={assetUrl(String(value))} alt="" className="h-20 w-28 rounded-xl bg-white object-contain ring-1 ring-black/5" />}
            <UploadTile label={`Upload ${f.label.toLowerCase()}`} onUploaded={(urls) => set(urls[0])} />
            <input id={f.key} className="glass-input text-sm" placeholder="or paste an image link" required={f.required} value={String(value)} onChange={(e) => set(e.target.value)} />
          </div>
        );
      default:
        return <input id={f.key} className="glass-input" type={f.kind ?? "text"} placeholder={f.placeholder} required={f.required} value={String(value)} onChange={(e) => set(e.target.value)} />;
    }
  };

  return (
    <>
      <PageHeader title={c.title} description={c.description} actions={add} />
      <Panel className="overflow-hidden">
        {isLoading ? (
          <div className="grid h-60 place-items-center"><Spinner /></div>
        ) : isError ? (
          <EmptyState icon={c.icon} title="Couldn't load this list" text="Check that the API server is running and try again." />
        ) : !items?.length ? (
          <EmptyState icon={c.icon} title={`No ${c.title.toLowerCase()} yet`} action={add} />
        ) : (
          <ul className="divide-y divide-black/5">
            {items.map((i) => (
              <li key={i._id} className={cn("flex items-center gap-4 p-4", !i.isActive && "opacity-55")}>
                {"image" in i && i.image && <img src={assetUrl(String(i.image))} alt="" className="h-14 w-20 shrink-0 rounded-xl bg-white object-contain ring-1 ring-black/5" />}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{String(i[c.primary] || "Untitled")}{!i.isActive && <span className="ml-2 text-xs text-muted-foreground">Hidden</span>}</div>
                  <div className="truncate text-sm text-muted-foreground">{c.secondary(i)}</div>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button className="btn-glass px-3 py-2" onClick={() => setForm(i)} aria-label={`Edit ${i[c.primary] || c.one}`}><Pencil className="h-3.5 w-3.5" /></button>
                  <button className="btn-glass px-3 py-2" onClick={() => toggle.mutate(i)} aria-label={i.isActive ? "Hide from website" : "Show on website"}>
                    {i.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                  {user?.role === "admin" && (
                    <button className="btn-glass px-3 py-2 text-destructive" onClick={() => setDeleting(i)} aria-label={`Delete ${i[c.primary] || c.one}`}><Trash2 className="h-3.5 w-3.5" /></button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Dialog open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-h-[92vh] max-w-[calc(100vw-1.5rem)] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{form?._id ? `Edit ${c.one}` : `Add ${c.one}`}</DialogTitle>
            <DialogDescription>Changes appear on the website right away.</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (form) save.mutate(form);
            }}
          >
            {c.fields.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <label htmlFor={f.key} className="text-[13px] font-medium text-foreground/80">{f.label}{f.required && " *"}</label>
                {input(f)}
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-3 text-sm">
                <Switch checked={!!form?.isActive} onCheckedChange={(v) => setForm((p) => p && { ...p, isActive: v })} /> Show on website
              </label>
              <label className="flex items-center gap-3 text-sm">
                Order
                <input type="number" className="glass-input h-10 w-20" value={form?.sortOrder ?? 0} onChange={(e) => setForm((p) => p && { ...p, sortOrder: Number(e.target.value) })} />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn-glass py-2.5" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="btn-primary py-2.5" disabled={save.isPending}>
                {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this {c.one}?</AlertDialogTitle>
            <AlertDialogDescription>This can't be undone. To remove it only from the website, hide it instead.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction className="rounded-full bg-destructive hover:bg-destructive/90" onClick={() => deleting && remove.mutate(deleting)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
