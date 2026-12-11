import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Check, ExternalLink, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import FestiveEffects from "@/components/festive/FestiveEffects";
import FestiveIcon from "@/components/festive/FestiveIcon";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/lib/site";
import { AUTO_SCHEDULE, FESTIVE, activeTheme, festive, type ThemeId } from "@/lib/themes";
import { PageHeader, Panel, Spinner } from "../components/ui";

type Form = Pick<SiteSettings, "theme" | "themeGreeting" | "themeGreetingOn">;

function Card({ selected, onSelect, title, description, children, previewId }: { selected: boolean; onSelect: () => void; title: React.ReactNode; description: string; children: React.ReactNode; previewId?: string }) {
  return (
    <div className={cn("group relative overflow-hidden rounded-3xl bg-white/70 p-2 ring-1 transition", selected ? "ring-2 ring-primary shadow-lg shadow-primary/10" : "ring-black/[0.06] hover:ring-black/15")}>
      <button type="button" onClick={onSelect} aria-pressed={selected} className="block w-full text-left focus-visible:outline-none">
        <div className="relative h-36 overflow-hidden rounded-2xl">{children}</div>
        <div className="flex items-start gap-3 px-2 pb-1 pt-3">
          <div className="min-w-0 flex-1">
            <div className="font-semibold">{title}</div>
            <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{description}</p>
          </div>
          <span className={cn("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ring-1 transition", selected ? "bg-primary text-white ring-primary" : "ring-black/15")}>
            {selected && <Check className="h-3.5 w-3.5" />}
          </span>
        </div>
      </button>
      {previewId && (
        <a
          href={`/?festive=${previewId}`}
          target="_blank"
          rel="noreferrer"
          className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white opacity-0 backdrop-blur transition group-hover:opacity-100 focus-visible:opacity-100"
        >
          Preview on site <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}

export default function ThemesPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Form | null>(null);
  const { data, isError } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => api<{ settings: SiteSettings }>("/settings").then((r) => r.settings),
  });
  useEffect(() => {
    if (data) setForm({ theme: data.theme ?? "none", themeGreeting: data.themeGreeting ?? "", themeGreetingOn: data.themeGreetingOn ?? true });
  }, [data]);

  const save = useMutation({
    mutationFn: (f: Form) => api<{ settings: SiteSettings }>("/admin/settings", { method: "PATCH", body: f }),
    onSuccess: ({ settings }) => {
      qc.setQueryData(["admin", "settings"], settings);
      qc.setQueryData(["settings"], settings);
      toast.success("Theme saved. It's live on the website.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isError) return <PageHeader title="Themes" description="Couldn't load the settings. Check that the API server is running." />;
  if (!form) return <div className="grid h-60 place-items-center"><Spinner /></div>;

  const set = (patch: Partial<Form>) => setForm({ ...form, ...patch });
  const pickTheme = (id: ThemeId) => set({ theme: id });
  const showing = activeTheme(form.theme);
  const dirty = !!data && (data.theme !== form.theme || data.themeGreeting !== form.themeGreeting || data.themeGreetingOn !== form.themeGreetingOn);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(form);
      }}
    >
      <PageHeader
        title="Themes"
        description="Festive decorations on the public website. Pick one, preview it, then save."
        actions={
          <button type="submit" className="btn-primary" disabled={save.isPending || !dirty}>
            {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save theme
          </button>
        }
      />

      <Panel className="mb-6 flex flex-wrap items-center gap-3 p-4 text-sm">
        <Sparkles className="h-5 w-5 text-primary" />
        <span className="font-medium">On the website now:</span>
        <span>{showing ? <><FestiveIcon theme={showing} /> {showing.name}</> : "No theme"}</span>
        {form.theme === "auto" && <span className="text-muted-foreground">(automatic, based on today's date)</span>}
        {dirty && <span className="ml-auto rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-500/20">Unsaved changes</span>}
      </Panel>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card selected={form.theme === "none"} onSelect={() => pickTheme("none")} title="No theme" description="The normal website, with no decorations." previewId="none">
          <div className="grid h-full place-items-center bg-gradient-to-br from-slate-100 to-slate-200 text-sm font-medium text-slate-500">Standard look</div>
        </Card>
        <Card selected={form.theme === "auto"} onSelect={() => pickTheme("auto")} title="Automatic" description="Switches on by itself around fixed-date festivals (see the calendar below).">
          <div className="grid h-full place-items-center bg-gradient-to-br from-emerald-100 via-sky-100 to-amber-100">
            <CalendarClock className="h-10 w-10 text-emerald-700/70" />
          </div>
        </Card>
        {FESTIVE.map((th) => (
          <Card key={th.id} selected={form.theme === th.id} onSelect={() => pickTheme(th.id)} title={<><FestiveIcon theme={th} /> {th.name}</>} description={th.description} previewId={th.id}>
            <div className="absolute inset-0" style={{ background: th.preview }} />
            <FestiveEffects effect={th.effect} />
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel className="p-6">
          <h2 className="text-lg font-semibold">Greeting</h2>
          <p className="mt-1 text-sm text-muted-foreground">A small message in the corner of the website while a theme is on. Visitors can close it.</p>
          <label className="mt-5 flex items-center justify-between gap-4">
            <span className="text-sm font-medium">Show the greeting</span>
            <Switch checked={form.themeGreetingOn} onCheckedChange={(v) => set({ themeGreetingOn: v })} />
          </label>
          <div className="mt-4 space-y-1.5">
            <label htmlFor="themeGreeting" className="text-[13px] font-medium text-foreground/80">Custom message</label>
            <input
              id="themeGreeting"
              className="glass-input"
              maxLength={120}
              disabled={!form.themeGreetingOn}
              placeholder={showing?.greeting ?? festive("christmas")!.greeting}
              value={form.themeGreeting}
              onChange={(e) => set({ themeGreeting: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">Leave empty to use each theme's own greeting (translated into Chinese and Swahili). A custom message is shown as typed.</p>
          </div>
        </Panel>

        <Panel className="p-6">
          <h2 className="text-lg font-semibold">Automatic calendar</h2>
          <p className="mt-1 text-sm text-muted-foreground">Used when <span className="font-medium text-foreground">Automatic</span> is selected. Diwali and Holi move every year, so choose those by hand.</p>
          <ul className="mt-4 divide-y divide-black/5 text-sm">
            {AUTO_SCHEDULE.map((r) => {
              const th = festive(r.id)!;
              return (
                <li key={r.label} className="flex items-center justify-between py-2.5">
                  <span><FestiveIcon theme={th} /> {th.name}</span>
                  <span className="text-muted-foreground">{r.label}</span>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </form>
  );
}
