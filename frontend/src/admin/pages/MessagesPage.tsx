import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, ArchiveRestore, ArrowLeft, Inbox, Mail, MailOpen, Phone, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Message } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "../AuthProvider";
import { EmptyState, fmtDate, PageHeader, Panel, Segmented, Spinner, timeAgo } from "../components/ui";

type Filter = "inbox" | "unread" | "archived";

export default function MessagesPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>("inbox");
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "messages", filter, q],
    queryFn: () => api<{ items: Message[]; unread: number }>(`/admin/messages?filter=${filter}&q=${encodeURIComponent(q)}`),
  });

  const selected = data?.items.find((m) => m._id === selectedId) ?? null;

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "messages"] });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<Pick<Message, "isRead" | "isArchived">> }) =>
      api(`/admin/messages/${id}`, { method: "PATCH", body }),
    onSuccess: refresh,
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api(`/admin/messages/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Message deleted");
      setSelectedId(null);
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // Mark as read when opened.
  useEffect(() => {
    if (selected && !selected.isRead) update.mutate({ id: selected._id, body: { isRead: true } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?._id]);

  return (
    <>
      <PageHeader
        title="Messages"
        description={data ? `${data.unread} unread` : "From the contact form"}
        actions={
          <Segmented value={filter} onChange={(f) => { setFilter(f); setSelectedId(null); }} options={[{ value: "inbox", label: "Inbox" }, { value: "unread", label: "Unread" }, { value: "archived", label: "Archived" }]} />
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(300px,380px)_1fr]">
        <Panel className={cn("overflow-hidden", selected && "hidden lg:block")}>
          <div className="border-b border-black/5 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input className="glass-input h-10 pl-10 text-sm" placeholder="Search messages…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
          {isLoading ? (
            <div className="grid h-60 place-items-center"><Spinner /></div>
          ) : !data?.items.length ? (
            <EmptyState icon={Inbox} title="Nothing here" text="Messages from the contact form will appear here." />
          ) : (
            <ul className="max-h-[70vh] divide-y divide-black/5 overflow-y-auto">
              {data.items.map((m) => (
                <li key={m._id}>
                  <button
                    onClick={() => setSelectedId(m._id)}
                    className={cn("w-full px-4 py-3 text-left transition hover:bg-white/60", selectedId === m._id && "bg-white/80")}
                  >
                    <div className="flex items-center gap-2">
                      {!m.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                      <span className={cn("flex-1 truncate text-sm", !m.isRead ? "font-semibold" : "font-medium")}>{m.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(m.createdAt)}</span>
                    </div>
                    <div className="mt-0.5 truncate text-sm">{m.subject || "(no subject)"}</div>
                    <div className="truncate text-xs text-muted-foreground">{m.message}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel className={cn("min-h-[400px] p-6", !selected && "hidden lg:block")}>
          {!selected ? (
            <EmptyState icon={MailOpen} title="Select a message" text="Choose a message from the list to read it." />
          ) : (
            <article>
              <button onClick={() => setSelectedId(null)} className="mb-4 inline-flex items-center gap-1 text-sm text-primary lg:hidden">
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">{selected.subject || "(no subject)"}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{selected.name} · {fmtDate(selected.createdAt, true)}</p>
                </div>
                <div className="flex gap-1.5">
                  <button className="btn-glass px-3 py-2 text-xs" onClick={() => update.mutate({ id: selected._id, body: { isRead: !selected.isRead } })}>
                    {selected.isRead ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                    {selected.isRead ? "Mark unread" : "Mark read"}
                  </button>
                  <button
                    className="btn-glass px-3 py-2 text-xs"
                    onClick={() => {
                      update.mutate({ id: selected._id, body: { isArchived: !selected.isArchived } });
                      setSelectedId(null);
                    }}
                  >
                    {selected.isArchived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                    {selected.isArchived ? "Restore" : "Archive"}
                  </button>
                  {user?.role === "admin" && (
                    <button
                      className="btn-glass px-3 py-2 text-xs text-destructive"
                      onClick={() => window.confirm("Delete this message permanently?") && remove.mutate(selected._id)}
                      aria-label="Delete message"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 text-sm">
                <a href={`mailto:${selected.email}?subject=${encodeURIComponent("Re: " + (selected.subject || "Your message to Trideva"))}`} className="btn-primary py-2 text-sm">
                  <Mail className="h-4 w-4" /> Reply by email
                </a>
                {selected.phone && (
                  <a href={`tel:${selected.phone}`} className="btn-glass py-2 text-sm"><Phone className="h-4 w-4" /> {selected.phone}</a>
                )}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{selected.email}</p>

              <div className="mt-6 whitespace-pre-wrap rounded-2xl bg-white/70 p-5 text-[15px] leading-relaxed ring-1 ring-black/5">{selected.message}</div>
            </article>
          )}
        </Panel>
      </div>
    </>
  );
}
