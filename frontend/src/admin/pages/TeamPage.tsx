import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Loader2, Plus, Trash2 } from "lucide-react";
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
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { useAuth } from "../AuthProvider";
import { fmtDate, PageHeader, Panel, Spinner } from "../components/ui";

export default function TeamPage() {
  const qc = useQueryClient();
  const { user: me } = useAuth();
  const [form, setForm] = useState<{ name: string; email: string; password: string; role: User["role"] } | null>(null);
  const [reset, setReset] = useState<{ user: User; password: string } | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);

  const { data: users, isLoading, error } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => api<{ users: User[] }>("/admin/users").then((r) => r.users),
    retry: false,
  });
  const done = (msg: string) => () => {
    toast.success(msg);
    setForm(null);
    setReset(null);
    qc.invalidateQueries({ queryKey: ["admin", "users"] });
  };
  const onError = (e: Error) => toast.error(e.message);

  const create = useMutation({ mutationFn: () => api("/admin/users", { method: "POST", body: form }), onSuccess: done("Account created"), onError });
  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: object }) => api(`/admin/users/${id}`, { method: "PATCH", body }),
    onSuccess: done("Account updated"),
    onError,
  });
  const remove = useMutation({ mutationFn: (id: string) => api(`/admin/users/${id}`, { method: "DELETE" }), onSuccess: done("Account deleted"), onError });

  const label = "text-[13px] font-medium text-foreground/80";
  return (
    <>
      <PageHeader
        title="Team"
        description="Admins can do everything. Editors can manage content but can't delete or manage accounts."
        actions={
          <button className="btn-primary py-2.5 text-sm" onClick={() => setForm({ name: "", email: "", password: "", role: "editor" })}>
            <Plus className="h-4 w-4" /> Add person
          </button>
        }
      />
      <Panel className="overflow-hidden">
        {isLoading ? (
          <div className="grid h-40 place-items-center"><Spinner /></div>
        ) : error ? (
          <p className="p-6 text-sm text-muted-foreground">{error.message}</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {users?.map((u) => (
              <li key={u._id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{u.name}{u._id === me?._id && <span className="ml-2 text-xs text-muted-foreground">You</span>}</div>
                  <div className="truncate text-sm text-muted-foreground">{u.email}{u.lastLoginAt && ` · last sign-in ${fmtDate(u.lastLoginAt)}`}</div>
                </div>
                <select
                  className="glass-input h-10 w-auto text-sm"
                  aria-label={`Role for ${u.name}`}
                  value={u.role}
                  disabled={u._id === me?._id}
                  onChange={(e) => update.mutate({ id: u._id, body: { role: e.target.value } })}
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                </select>
                {u._id !== me?._id && (
                  <>
                    <button className="btn-glass px-3 py-2" aria-label={`Set a new password for ${u.name}`} onClick={() => setReset({ user: u, password: "" })}><KeyRound className="h-4 w-4" /></button>
                    <button className="btn-glass px-3 py-2 text-destructive" aria-label={`Delete ${u.name}`} onClick={() => setDeleting(u)}><Trash2 className="h-4 w-4" /></button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Dialog open={!!form || !!reset} onOpenChange={(o) => { if (!o) { setForm(null); setReset(null); } }}>
        <DialogContent className="max-w-[calc(100vw-1.5rem)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{reset ? `New password for ${reset.user.name}` : "Add person"}</DialogTitle>
            <DialogDescription>At least 8 characters with a letter and a number. Share it with them privately.</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (reset) update.mutate({ id: reset.user._id, body: { password: reset.password } });
              else create.mutate();
            }}
          >
            {form && (
              <>
                <label className="block space-y-1.5"><span className={label}>Name</span><input className="glass-input" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                <label className="block space-y-1.5"><span className={label}>Email</span><input className="glass-input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
                <label className="block space-y-1.5">
                  <span className={label}>Role</span>
                  <select className="glass-input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as User["role"] })}>
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
              </>
            )}
            <label className="block space-y-1.5">
              <span className={label}>Password</span>
              <input
                className="glass-input"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={reset ? reset.password : form?.password ?? ""}
                onChange={(e) => (reset ? setReset({ ...reset, password: e.target.value }) : form && setForm({ ...form, password: e.target.value }))}
              />
            </label>
            <button className="btn-primary w-full" disabled={create.isPending || update.isPending}>
              {(create.isPending || update.isPending) && <Loader2 className="h-4 w-4 animate-spin" />} {reset ? "Set password" : "Create account"}
            </button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.name}'s account?</AlertDialogTitle>
            <AlertDialogDescription>They will lose access to the admin panel straight away.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction className="rounded-full bg-destructive hover:bg-destructive/90" onClick={() => deleting && remove.mutate(deleting._id)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
