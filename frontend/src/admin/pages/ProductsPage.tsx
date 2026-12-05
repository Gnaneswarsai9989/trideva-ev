import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bike, Eye, EyeOff, ImagePlus, Loader2, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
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
import { api, ApiError, assetUrl } from "@/lib/api";
import { formatINR } from "@/lib/site";
import type { FeatureGroup, GalleryItem, Product, ProductColor, ProductSpecs } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "../AuthProvider";
import { ColorsEditor, FeatureGroupsEditor, GalleryEditor } from "../components/ProductEditors";
import { EmptyState, PageHeader, Panel, Segmented, Spinner } from "../components/ui";

type FormState = {
  name: string;
  description: string;
  price: string;
  tag: string;
  category: string;
  alt: string;
  image: string;
  stock: string;
  sortOrder: string;
  isActive: boolean;
  isFeatured: boolean;
  specs: Required<ProductSpecs>;
  colors: ProductColor[];
  featureGroups: FeatureGroup[];
  gallery: GalleryItem[];
};

const blankSpecs: Required<ProductSpecs> = { range: "", motor: "", topSpeed: "", battery: "", chargingTime: "", voltage: "", controller: "", storage: "" };

const blank: FormState = {
  name: "",
  description: "",
  price: "",
  tag: "",
  category: "E-Bike",
  alt: "",
  image: "",
  stock: "0",
  sortOrder: "0",
  isActive: true,
  isFeatured: false,
  specs: blankSpecs,
  colors: [],
  featureGroups: [],
  gallery: [],
};

const toForm = (p: Product): FormState => ({
  name: p.name,
  description: p.description || "",
  price: p.price ? String(p.price) : "",
  tag: p.tag || "",
  category: p.category || "",
  alt: p.alt || "",
  image: p.image || "",
  stock: String(p.stock ?? 0),
  sortOrder: String(p.sortOrder ?? 0),
  isActive: p.isActive,
  isFeatured: p.isFeatured,
  specs: { ...blankSpecs, ...p.specs },
  colors: p.colors ?? [],
  featureGroups: p.featureGroups ?? [],
  gallery: p.gallery ?? [],
});

function ProductDialog({ product, open, onOpenChange }: { product: Product | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState<FormState>(blank);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setForm(product ? toForm(product) : blank);
    setFile(null);
    setPreview("");
    setErrors({});
  }, [open, product]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const save = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      const { specs, colors, featureGroups, gallery, isActive, isFeatured, ...rest } = form;
      Object.entries(rest).forEach(([k, v]) => fd.append(k, v));
      if (!fd.get("price")) fd.set("price", "0");
      fd.append("specs", JSON.stringify(specs));
      fd.append("colors", JSON.stringify(colors));
      fd.append(
        "featureGroups",
        JSON.stringify(featureGroups.map((g) => ({ title: g.title, items: g.items.map((i) => i.trim()).filter(Boolean) })))
      );
      fd.append("gallery", JSON.stringify(gallery));
      fd.append("isActive", String(isActive));
      fd.append("isFeatured", String(isFeatured));
      if (file) fd.append("imageFile", file);
      return product
        ? api(`/admin/products/${product._id}`, { method: "PATCH", body: fd })
        : api("/admin/products", { method: "POST", body: fd });
    },
    onSuccess: () => {
      toast.success(product ? "Product updated" : "Product created");
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["public-products"] });
      onOpenChange(false);
    },
    onError: (err: Error) => {
      if (err instanceof ApiError && err.details) setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      toast.error(err.message);
    },
  });

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));
  const setSpec = (k: keyof FormState["specs"], v: string) => setForm((f) => ({ ...f, specs: { ...f.specs, [k]: v } }));

  const pick = (f?: File) => {
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) return toast.error("Image must be under 10 MB");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const imgSrc = preview || assetUrl(form.image);
  const label = "text-[13px] font-medium text-foreground/80";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-[calc(100vw-1.5rem)] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{product ? "Edit product" : "New product"}</DialogTitle>
          <DialogDescription>{product ? "Changes go live on the website immediately." : "Add a new model to your lineup."}</DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
          className="grid gap-6 md:grid-cols-[220px_1fr]"
        >
          {/* Image */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                pick(e.dataTransfer.files[0]);
              }}
              className="group relative grid aspect-square w-full place-items-center overflow-hidden rounded-3xl border-2 border-dashed border-black/10 bg-white/50 transition hover:border-primary/40"
            >
              {imgSrc ? (
                <>
                  <img src={imgSrc} alt="" className="h-full w-full object-contain" />
                  <span className="absolute inset-0 grid place-items-center bg-black/40 text-sm font-medium text-white opacity-0 transition group-hover:opacity-100">Replace image</span>
                </>
              ) : (
                <span className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                  <ImagePlus className="h-7 w-7" /> Upload image
                  <span className="text-xs">JPG, PNG, WEBP · max 10 MB</span>
                </span>
              )}
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
            <input className="glass-input h-10 text-sm" placeholder="…or paste image URL" value={file ? "" : form.image} disabled={!!file} onChange={(e) => set("image", e.target.value)} />
            <div className="space-y-2 rounded-2xl bg-white/60 p-3 ring-1 ring-black/5">
              <label className="flex items-center justify-between text-sm">
                Visible on website <Switch checked={form.isActive} onCheckedChange={(v) => set("isActive", v)} />
              </label>
              <label className="flex items-center justify-between text-sm">
                Featured <Switch checked={form.isFeatured} onCheckedChange={(v) => set("isFeatured", v)} />
              </label>
            </div>
          </div>

          {/* Fields */}
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 sm:col-span-2">
                <span className={label}>Name *</span>
                <input className={cn("glass-input", errors.name && "border-destructive/60")} value={form.name} onChange={(e) => set("name", e.target.value)} required />
                {errors.name && <span className="text-xs text-destructive">{errors.name}</span>}
              </label>
              <label className="space-y-1.5 sm:col-span-2">
                <span className={label}>Description</span>
                <textarea className="glass-input resize-none" rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} />
              </label>
              <label className="space-y-1.5">
                <span className={label}>Price (₹) <span className="text-muted-foreground">— 0 hides price</span></span>
                <input className="glass-input" type="number" min={0} value={form.price} onChange={(e) => set("price", e.target.value)} />
              </label>
              <label className="space-y-1.5">
                <span className={label}>Badge</span>
                <input className="glass-input" placeholder="New, Bestseller…" value={form.tag} onChange={(e) => set("tag", e.target.value)} />
              </label>
              <label className="space-y-1.5">
                <span className={label}>Category</span>
                <input className="glass-input" value={form.category} onChange={(e) => set("category", e.target.value)} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1.5">
                  <span className={label}>Stock</span>
                  <input className="glass-input" type="number" min={0} value={form.stock} onChange={(e) => set("stock", e.target.value)} />
                </label>
                <label className="space-y-1.5">
                  <span className={label}>Sort order</span>
                  <input className="glass-input" type="number" value={form.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} />
                </label>
              </div>
            </div>

            <fieldset className="rounded-2xl bg-white/50 p-4 ring-1 ring-black/5">
              <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Specifications</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {([
                  ["voltage", "Voltage", "60 V / 72 V"],
                  ["controller", "Controller", "30 A"],
                  ["storage", "Under-seat storage", "45 L"],
                  ["range", "Range", "60 km"],
                  ["motor", "Motor", "250 W"],
                  ["topSpeed", "Top speed", "25 km/h"],
                  ["battery", "Battery", "36V 10Ah"],
                  ["chargingTime", "Charging", "4 h"],
                ] as const).map(([k, l, ph]) => (
                  <label key={k} className="space-y-1">
                    <span className="text-xs text-muted-foreground">{l}</span>
                    <input className="glass-input h-10 text-sm" placeholder={ph} value={form.specs[k]} onChange={(e) => setSpec(k, e.target.value)} />
                  </label>
                ))}
              </div>
            </fieldset>

            <ColorsEditor value={form.colors} onChange={(v) => set("colors", v)} />
            <FeatureGroupsEditor value={form.featureGroups} onChange={(v) => set("featureGroups", v)} />
            <GalleryEditor value={form.gallery} onChange={(v) => set("gallery", v)} />

            <label className="block space-y-1.5">
              <span className={label}>Image alt text</span>
              <input className="glass-input" placeholder="Describe the image for accessibility" value={form.alt} onChange={(e) => set("alt", e.target.value)} />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn-glass py-2.5" onClick={() => onOpenChange(false)}>Cancel</button>
              <button type="submit" className="btn-primary py-2.5" disabled={save.isPending}>
                {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {product ? "Save changes" : "Create product"}
              </button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ProductsPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "hidden">("all");
  const [editing, setEditing] = useState<Product | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const { data: products, isLoading } = useQuery({
    queryKey: ["admin", "products", status, q],
    queryFn: () => api<{ products: Product[] }>(`/admin/products?status=${status}&q=${encodeURIComponent(q)}`).then((r) => r.products),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "products"] });
    qc.invalidateQueries({ queryKey: ["public-products"] });
  };

  const toggle = useMutation({
    mutationFn: (p: Product) => api(`/admin/products/${p._id}`, { method: "PATCH", body: { isActive: !p.isActive } }),
    onSuccess: refresh,
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (p: Product) => api(`/admin/products/${p._id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Product deleted");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const openNew = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Products"
        description="Manage the models shown on your website."
        actions={<button className="btn-primary py-2.5 text-sm" onClick={openNew}><Plus className="h-4 w-4" /> New product</button>}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input className="glass-input h-10 bg-white/70 pl-10 text-sm" placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Segmented value={status} onChange={setStatus} options={[{ value: "all", label: "All" }, { value: "active", label: "Live" }, { value: "hidden", label: "Hidden" }]} />
      </div>

      {isLoading ? (
        <div className="grid h-60 place-items-center"><Spinner /></div>
      ) : !products?.length ? (
        <Panel>
          <EmptyState icon={Bike} title="No products yet" text="Create your first model to show it on the website." action={<button className="btn-primary text-sm" onClick={openNew}><Plus className="h-4 w-4" /> New product</button>} />
        </Panel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((p) => (
            <Panel key={p._id} className={cn("group overflow-hidden p-2 transition", !p.isActive && "opacity-70")}>
              <div className="relative aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-white to-emerald-50">
                {p.image ? (
                  <img src={assetUrl(p.image)} alt={p.alt || p.name} className="h-full w-full object-contain" />
                ) : (
                  <div className="grid h-full place-items-center text-muted-foreground"><Bike className="h-10 w-10" /></div>
                )}
                <div className="absolute left-2.5 top-2.5 flex gap-1.5">
                  <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md", p.isActive ? "bg-emerald-500/90 text-white" : "bg-black/50 text-white")}>
                    {p.isActive ? "Live" : "Hidden"}
                  </span>
                  {p.isFeatured && <span className="grid h-5 w-5 place-items-center rounded-full bg-amber-400/90 text-white"><Star className="h-3 w-3 fill-white" /></span>}
                </div>
              </div>
              <div className="px-3 pb-2 pt-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">{p.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {p.category} · {p.price ? formatINR(p.price) : "Price hidden"} · {p.stock} in stock
                    </p>
                  </div>
                  {p.tag && <span className="shrink-0 rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-medium">{p.tag}</span>}
                </div>
                {p.colors?.length > 0 && (
                  <div className="mt-3 flex items-center gap-1.5">
                    {p.colors.map((c) => (
                      <span key={c.name} title={c.images.length ? c.name : `${c.name} (no photo)`} className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: c.hex }} />
                    ))}
                    <span className="ml-1 text-xs text-muted-foreground">
                      {p.colors.length} colours
                      {p.colors.some((c) => !c.images.length) && `, ${p.colors.filter((c) => !c.images.length).length} without photos`}
                    </span>
                  </div>
                )}
                <div className="mt-3 flex gap-1.5">
                  <button className="btn-glass flex-1 py-2 text-xs" onClick={() => { setEditing(p); setDialogOpen(true); }}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button className="btn-glass px-3 py-2 text-xs" onClick={() => toggle.mutate(p)} title={p.isActive ? "Hide from website" : "Show on website"} aria-label={p.isActive ? "Hide from website" : "Show on website"}>
                    {p.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                  {user?.role === "admin" && (
                    <button className="btn-glass px-3 py-2 text-xs text-destructive" onClick={() => setDeleting(p)} aria-label="Delete product">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}

      <ProductDialog product={editing} open={dialogOpen} onOpenChange={setDialogOpen} />

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{deleting?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>The product and its uploaded image will be removed permanently. Existing enquiries keep the product name.</AlertDialogDescription>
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
