import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { KeyRound, Loader2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { useAuth } from "../AuthProvider";
import { Integrations } from "../components/Integrations";
import { fmtDate, PageHeader, Panel } from "../components/ui";

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name ?? "", email: user?.email ?? "" });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });

  const saveProfile = useMutation({
    mutationFn: () => api<{ user: User }>("/auth/profile", { method: "PATCH", body: profile }),
    onSuccess: ({ user }) => {
      setUser(user);
      toast.success("Profile updated");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const savePw = useMutation({
    mutationFn: () =>
      api("/auth/password", { method: "PATCH", body: { currentPassword: pw.currentPassword, newPassword: pw.newPassword } }),
    onSuccess: () => {
      toast.success("Password changed");
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const label = "text-[13px] font-medium text-foreground/80";

  return (
    <>
      <PageHeader title="Settings" description="Your account and connected services." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10"><UserRound className="h-5 w-5 text-primary" /></span>
            <div>
              <h2 className="font-semibold">Profile</h2>
              <p className="text-xs text-muted-foreground">
                Role: {user?.role} {user?.lastLoginAt && `· Last sign-in ${fmtDate(user.lastLoginAt, true)}`}
              </p>
            </div>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); saveProfile.mutate(); }} className="space-y-4">
            <label className="block space-y-1.5">
              <span className={label}>Name</span>
              <input className="glass-input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
            </label>
            <label className="block space-y-1.5">
              <span className={label}>Email</span>
              <input className="glass-input" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} required />
            </label>
            <button className="btn-primary py-2.5 text-sm" disabled={saveProfile.isPending}>
              {saveProfile.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save profile
            </button>
          </form>
        </Panel>

        <Panel className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10"><KeyRound className="h-5 w-5 text-primary" /></span>
            <div>
              <h2 className="font-semibold">Password</h2>
              <p className="text-xs text-muted-foreground">At least 8 characters with a letter and a number.</p>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pw.newPassword !== pw.confirm) return toast.error("New passwords don't match");
              savePw.mutate();
            }}
            className="space-y-4"
          >
            <label className="block space-y-1.5">
              <span className={label}>Current password</span>
              <input className="glass-input" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required />
            </label>
            <label className="block space-y-1.5">
              <span className={label}>New password</span>
              <input className="glass-input" type="password" autoComplete="new-password" minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
            </label>
            <label className="block space-y-1.5">
              <span className={label}>Confirm new password</span>
              <input className="glass-input" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required />
            </label>
            <button className="btn-primary py-2.5 text-sm" disabled={savePw.isPending}>
              {savePw.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Change password
            </button>
          </form>
        </Panel>
        {user?.role === "admin" && (
          <div className="lg:col-span-2">
            <Integrations />
          </div>
        )}
      </div>
    </>
  );
}
