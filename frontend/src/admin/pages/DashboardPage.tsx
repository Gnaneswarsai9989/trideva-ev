import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Bike, Inbox, Sparkles, TrendingUp, Users } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import type { Stats } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "../AuthProvider";
import { EmptyState, PageHeader, Panel, Segmented, Spinner, STATUS_META, StatusBadge, TYPE_LABEL, timeAgo } from "../components/ui";

const BRAND = "hsl(156 72% 34%)";
const GRID = "rgba(16,24,40,0.06)";
const AXIS = { fontSize: 12, fill: "hsl(220 9% 46%)" };

function ChartTooltip({ active, payload, label, fmt }: { active?: boolean; payload?: { value: number }[]; label?: string; fmt?: (l: string) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/70 bg-white/90 px-3 py-2 text-xs shadow-lg backdrop-blur-xl">
      <div className="text-muted-foreground">{fmt ? fmt(String(label)) : label}</div>
      <div className="mt-0.5 font-semibold text-foreground">{payload[0].value} enquiries</div>
    </div>
  );
}

function Kpi({ label, value, sub, icon: Icon, trend }: { label: string; value: string | number; sub?: string; icon: React.ElementType; trend?: number }) {
  return (
    <Panel className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10">
          <Icon className="h-[18px] w-[18px] text-primary" />
        </span>
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight">{value}</div>
      <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        {trend !== undefined && (
          <span className={cn("inline-flex items-center font-semibold", trend >= 0 ? "text-emerald-600" : "text-rose-600")}>
            {trend >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {Math.abs(trend)}%
          </span>
        )}
        {sub}
      </div>
    </Panel>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [days, setDays] = useState<"7" | "30" | "90">("30");
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin", "stats", days],
    queryFn: () => api<Stats>(`/admin/stats?days=${days}`),
    refetchInterval: 60_000,
  });

  const shortDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const greeting = (() => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  })();

  return (
    <>
      <PageHeader
        title={`${greeting}, ${user?.name?.split(" ")[0] ?? "there"}`}
        description="Here's what's happening with Trideva today."
        actions={
          <Segmented
            value={days}
            onChange={setDays}
            options={[
              { value: "7", label: "7 days" },
              { value: "30", label: "30 days" },
              { value: "90", label: "90 days" },
            ]}
          />
        }
      />

      {isLoading ? (
        <div className="grid h-72 place-items-center"><Spinner className="h-7 w-7" /></div>
      ) : isError || !data ? (
        <Panel><EmptyState icon={TrendingUp} title="Couldn't load analytics" text="Check that the API server is running and try again." /></Panel>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <Kpi label="Enquiries" value={data.kpis.periodEnquiries} trend={data.kpis.periodChange} sub={`vs previous ${days} days`} icon={TrendingUp} />
            <Kpi label="Awaiting reply" value={data.kpis.newEnquiries} sub="status: new" icon={Sparkles} />
            <Kpi label="Conversion rate" value={`${data.kpis.conversionRate}%`} sub={`of ${data.kpis.totalEnquiries} total`} icon={Users} />
            <Kpi label="Live products" value={`${data.kpis.activeProducts}/${data.kpis.totalProducts}`} sub={`${data.kpis.unreadMessages} unread messages`} icon={Bike} />
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <Panel className="p-5 xl:col-span-2">
              <div className="mb-4">
                <h2 className="font-semibold">Enquiries over time</h2>
                <p className="text-xs text-muted-foreground">New enquiries per day, last {days} days</p>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.timeline} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fillBrand" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={BRAND} stopOpacity={0.25} />
                        <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={GRID} vertical={false} />
                    <XAxis dataKey="date" tickFormatter={shortDate} tick={AXIS} axisLine={false} tickLine={false} minTickGap={28} />
                    <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
                    <Tooltip content={<ChartTooltip fmt={shortDate} />} cursor={{ stroke: "rgba(16,24,40,0.15)", strokeDasharray: "3 3" }} />
                    <Area type="monotoneX" dataKey="count" stroke={BRAND} strokeWidth={2} fill="url(#fillBrand)" activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel className="p-5">
              <h2 className="font-semibold">Pipeline</h2>
              <p className="mb-4 text-xs text-muted-foreground">All enquiries by status</p>
              <ul className="space-y-3">
                {data.byStatus.map((s) => {
                  const max = Math.max(1, ...data.byStatus.map((x) => x.count));
                  return (
                    <li key={s.status}>
                      <Link to={`/admin/enquiries?status=${s.status}`} className="group block">
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2">
                            <span className={cn("h-2 w-2 rounded-full", STATUS_META[s.status].dot)} />
                            {STATUS_META[s.status].label}
                          </span>
                          <span className="font-semibold tabular-nums">{s.count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-black/[0.05]">
                          <div className="h-full rounded-full bg-primary/80 transition-all group-hover:bg-primary" style={{ width: `${(s.count / max) * 100}%` }} />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {data.byType.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2 border-t border-black/5 pt-4">
                  {data.byType.map((t) => (
                    <span key={t.type} className="rounded-full bg-white/70 px-3 py-1 text-xs ring-1 ring-black/5">
                      {TYPE_LABEL[t.type] ?? t.type} <span className="font-semibold">{t.count}</span>
                    </span>
                  ))}
                </div>
              )}
            </Panel>
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <Panel className="p-5 xl:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold">Latest enquiries</h2>
                <Link to="/admin/enquiries" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {data.recent.length === 0 ? (
                <EmptyState icon={Inbox} title="No enquiries yet" text="New enquiries from the website will appear here." />
              ) : (
                <ul className="divide-y divide-black/5">
                  {data.recent.map((e) => (
                    <li key={e._id}>
                      <Link to={`/admin/enquiries?open=${e._id}`} className="-mx-2 flex items-center gap-3 rounded-2xl px-2 py-3 hover:bg-white/60">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-black/[0.05] text-sm font-semibold">
                          {e.name[0]?.toUpperCase()}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{e.name}</div>
                          <div className="truncate text-xs text-muted-foreground">
                            {TYPE_LABEL[e.type]}
                            {e.productName && ` · ${e.productName}`}
                          </div>
                        </div>
                        <StatusBadge status={e.status} />
                        <span className="hidden w-16 text-right text-xs text-muted-foreground sm:block">{timeAgo(e.createdAt)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel className="p-5">
              <h2 className="font-semibold">Most enquired models</h2>
              <p className="mb-2 text-xs text-muted-foreground">All time</p>
              {data.topProducts.length === 0 ? (
                <EmptyState icon={Bike} title="No product enquiries yet" />
              ) : (
                <div style={{ height: Math.max(160, data.topProducts.length * 44) }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.topProducts} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }} barCategoryGap={10}>
                      <CartesianGrid stroke={GRID} horizontal={false} />
                      <XAxis type="number" allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="name" width={110} tick={AXIS} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(16,24,40,0.04)" }} />
                      <Bar dataKey="count" fill={BRAND} radius={[0, 4, 4, 0]} maxBarSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
