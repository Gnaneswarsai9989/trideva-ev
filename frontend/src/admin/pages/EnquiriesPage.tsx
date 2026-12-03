import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Download, Mail, MapPin, Phone, Search, Store, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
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
import { api, downloadUrl } from "@/lib/api";
import { ENQUIRY_STATUSES, ENQUIRY_TYPES, type Enquiry, type EnquiryStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "../AuthProvider";
import { EmptyState, fmtDate, PageHeader, Panel, Spinner, STATUS_META, StatusBadge, TYPE_LABEL, timeAgo } from "../components/ui";

type ListRes = { items: Enquiry[]; total: number; page: number; pages: number };

function useDebounced<T>(v: T, ms = 300) {
  const [d, setD] = useState(v);
  useEffect(() => {
    const t = setTimeout(() => setD(v), ms);
    return () => clearTimeout(t);
  }, [v, ms]);
  return d;
}

function EnquiryDetail({ id, onClose }: { id: string | null; onClose: () => void }) {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [note, setNote] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: enquiry, isLoading } = useQuery({
    queryKey: ["admin", "enquiry", id],
    queryFn: () => api<{ enquiry: Enquiry }>(`/admin/enquiries/${id}`).then((r) => r.enquiry),
    enabled: !!id,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "enquiries"] });
    qc.invalidateQueries({ queryKey: ["admin", "stats"] });
  };

  const update = useMutation({
    mutationFn: (body: { status?: EnquiryStatus; note?: string }) =>
      api<{ enquiry: Enquiry }>(`/admin/enquiries/${id}`, { method: "PATCH", body }).then((r) => r.enquiry),
    onSuccess: (e) => {
      qc.setQueryData(["admin", "enquiry", id], e);
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const remove = useMutation({
    mutationFn: () => api(`/admin/enquiries/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Enquiry deleted");
      invalidate();
      onClose();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <Sheet open={!!id} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {isLoading || !enquiry ? (
          <div className="grid h-full place-items-center">
            <SheetTitle className="sr-only">Loading enquiry</SheetTitle>
            <Spinner />
          </div>
        ) : (
          <div className="space-y-6">
            <SheetHeader className="text-left">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="rounded-full bg-black/5 px-2 py-0.5 font-medium">{TYPE_LABEL[enquiry.type]}</span>
                <span>{fmtDate(enquiry.createdAt, true)}</span>
              </div>
              <SheetTitle className="text-2xl">{enquiry.name}</SheetTitle>
              <SheetDescription>{enquiry.productName ? `Interested in ${enquiry.productName}${enquiry.color ? `, ${enquiry.color}` : ""}` : "General enquiry"}</SheetDescription>
            </SheetHeader>

            <div className="grid gap-2 rounded-2xl bg-white/70 p-4 text-sm ring-1 ring-black/5">
              <a href={`tel:${enquiry.phone}`} className="flex items-center gap-3 hover:text-primary"><Phone className="h-4 w-4 text-muted-foreground" />{enquiry.phone}</a>
              <a href={`mailto:${enquiry.email}`} className="flex items-center gap-3 break-all hover:text-primary"><Mail className="h-4 w-4 shrink-0 text-muted-foreground" />{enquiry.email}</a>
              {enquiry.dealershipName && <div className="flex items-center gap-3"><Store className="h-4 w-4 text-muted-foreground" />{enquiry.dealershipName}</div>}
              {(enquiry.city || enquiry.address) && (
                <div className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />{[enquiry.address, enquiry.city].filter(Boolean).join(", ")}</div>
              )}
            </div>

            {enquiry.message && (
              <div>
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Message</h3>
                <p className="whitespace-pre-wrap rounded-2xl bg-white/70 p-4 text-sm ring-1 ring-black/5">{enquiry.message}</p>
              </div>
            )}

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</h3>
              <div className="flex flex-wrap gap-2">
                {ENQUIRY_STATUSES.map((s) => (
                  <button
                    key={s}
                    disabled={update.isPending}
                    onClick={() => update.mutate({ status: s })}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition",
                      enquiry.status === s ? cn(STATUS_META[s].cls, "ring-2") : "bg-white/60 ring-black/5 hover:bg-white"
                    )}
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_META[s].dot)} />
                    {STATUS_META[s].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Activity notes</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!note.trim()) return;
                  update.mutate({ note: note.trim() }, { onSuccess: () => setNote("") });
                }}
                className="flex gap-2"
              >
                <input className="glass-input h-10" placeholder="Add a note — e.g. called, sent quote…" value={note} onChange={(e) => setNote(e.target.value)} />
                <button className="btn-primary px-4 py-2 text-sm" disabled={!note.trim() || update.isPending}>Add</button>
              </form>
              <ul className="mt-3 space-y-2">
                {[...enquiry.notes].reverse().map((n) => (
                  <li key={n._id} className="rounded-2xl bg-white/60 p-3 text-sm ring-1 ring-black/5">
                    <p className="whitespace-pre-wrap">{n.text}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{n.author} · {timeAgo(n.createdAt)}</p>
                  </li>
                ))}
                {enquiry.notes.length === 0 && <li className="text-sm text-muted-foreground">No notes yet.</li>}
              </ul>
            </div>

            {user?.role === "admin" && (
              <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-2 text-sm font-medium text-destructive hover:underline">
                <Trash2 className="h-4 w-4" /> Delete enquiry
              </button>
            )}
          </div>
        )}

        <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this enquiry?</AlertDialogTitle>
              <AlertDialogDescription>This permanently removes the enquiry and its notes. This can't be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
              <AlertDialogAction className="rounded-full bg-destructive hover:bg-destructive/90" onClick={() => remove.mutate()}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SheetContent>
    </Sheet>
  );
}

export default function EnquiriesPage() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "all";
  const type = params.get("type") || "all";
  const page = Number(params.get("page")) || 1;
  const openId = params.get("open");
  const [q, setQ] = useState(params.get("q") || "");
  const dq = useDebounced(q);

  const setParam = (k: string, v: string | null) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        if (v === null || v === "" || v === "all") n.delete(k);
        else n.set(k, v);
        if (k !== "page" && k !== "open") n.delete("page");
        return n;
      },
      { replace: true }
    );

  useEffect(() => {
    if (dq !== (params.get("q") || "")) setParam("q", dq);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq]);

  const qs = new URLSearchParams({ page: String(page), limit: "15", status, type, ...(dq && { q: dq }) });
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin", "enquiries", qs.toString()],
    queryFn: () => api<ListRes>(`/admin/enquiries?${qs}`),
    placeholderData: keepPreviousData,
  });

  const selectCls = "glass-input h-10 w-auto cursor-pointer pr-8 text-sm";

  return (
    <>
      <PageHeader
        title="Enquiries"
        description={data ? `${data.total} ${data.total === 1 ? "enquiry" : "enquiries"}` : "Leads from the website"}
        actions={
          <a href={downloadUrl("/admin/enquiries/export")} className="btn-glass py-2 text-sm">
            <Download className="h-4 w-4" /> Export CSV
          </a>
        }
      />

      <Panel className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-black/5 p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input className="glass-input h-10 pl-10 text-sm" placeholder="Search name, email, phone, dealership…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <select className={selectCls} value={status} onChange={(e) => setParam("status", e.target.value)} aria-label="Filter by status">
              <option value="all">All statuses</option>
              {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
            </select>
            <select className={selectCls} value={type} onChange={(e) => setParam("type", e.target.value)} aria-label="Filter by type">
              <option value="all">All types</option>
              {ENQUIRY_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid h-60 place-items-center"><Spinner /></div>
        ) : !data?.items.length ? (
          <EmptyState icon={Users} title="No enquiries found" text={dq || status !== "all" || type !== "all" ? "Try adjusting your search or filters." : "Enquiries submitted on the website will show up here."} />
        ) : (
          <div className={cn("overflow-x-auto transition-opacity", isFetching && "opacity-60")}>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="hidden px-4 py-3 font-medium md:table-cell">Interest</th>
                  <th className="hidden px-4 py-3 font-medium lg:table-cell">Location</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {data.items.map((e) => (
                  <tr key={e._id} onClick={() => setParam("open", e._id)} className="cursor-pointer transition-colors hover:bg-white/60">
                    <td className="px-4 py-3">
                      <div className="font-medium">{e.name}</div>
                      <div className="text-xs text-muted-foreground">{e.phone} · {e.email}</div>
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <div>{TYPE_LABEL[e.type]}</div>
                      <div className="text-xs text-muted-foreground">{[e.productName, e.color].filter(Boolean).join(" · ") || e.dealershipName || "—"}</div>
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">{e.city || "—"}</td>
                    <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                    <td className="hidden px-4 py-3 text-right text-muted-foreground sm:table-cell" title={fmtDate(e.createdAt, true)}>{timeAgo(e.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.pages > 1 && (
          <div className="flex items-center justify-between border-t border-black/5 px-4 py-3 text-sm">
            <span className="text-muted-foreground">Page {data.page} of {data.pages}</span>
            <div className="flex gap-2">
              <button className="btn-glass px-3 py-1.5" disabled={page <= 1} onClick={() => setParam("page", String(page - 1))} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
              <button className="btn-glass px-3 py-1.5" disabled={page >= data.pages} onClick={() => setParam("page", String(page + 1))} aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        )}
      </Panel>

      <EnquiryDetail id={openId} onClose={() => setParam("open", null)} />
    </>
  );
}
