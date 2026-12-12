import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Bike, Clapperboard, ExternalLink, Globe, HelpCircle, Images, Inbox, LayoutDashboard, LogOut, MapPin, Menu, MessageSquareQuote, Settings, Sparkles, UserCog, Users, X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "./AuthProvider";
import { Spinner } from "./components/ui";
import { api } from "@/lib/api";
import logo from "@/assets/brand/trideva-emblem.webp";


type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean; badge?: "messages"; adminOnly?: boolean };

const groups: { title?: string; items: NavItem[] }[] = [
  {
    items: [
      { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
      { to: "/admin/enquiries", label: "Enquiries", icon: Users },
      { to: "/admin/messages", label: "Messages", icon: Inbox, badge: "messages" },
    ],
  },
  {
    title: "Content",
    items: [
      { to: "/admin/products", label: "Products", icon: Bike },
      { to: "/admin/gallery", label: "Gallery", icon: Images },
      { to: "/admin/dealers", label: "Dealers", icon: MapPin },
      { to: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
      { to: "/admin/faqs", label: "FAQs", icon: HelpCircle },
      { to: "/admin/events", label: "Events", icon: Clapperboard },
      { to: "/admin/website", label: "Website", icon: Globe },
      { to: "/admin/themes", label: "Themes", icon: Sparkles },
    ],
  },
  {
    title: "System",
    items: [
      { to: "/admin/team", label: "Team", icon: UserCog, adminOnly: true },
      { to: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const { data: unread } = useQuery({
    queryKey: ["admin", "messages", "unread"],
    queryFn: () => api<{ unread: number }>("/admin/messages?filter=unread").then((r) => r.unread),
    refetchInterval: 60_000,
  });

  return (
    <div className="flex h-full flex-col">
      <Link to="/admin" onClick={onNavigate} className="flex items-center gap-2.5 px-3 pb-4 pt-1">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
          <img src={logo} alt="" className="h-7 w-7 object-contain" />
        </span>
        <div className="leading-tight">
          <div className="font-semibold">Trideva</div>
          <div className="text-xs text-muted-foreground">Admin console</div>
        </div>
      </Link>

      <nav className="-mx-1 mb-2 min-h-0 flex-1 overflow-y-auto px-1 scrollbar-none" aria-label="Admin">
        {groups.map((g, gi) => (
          <div key={gi} className="mb-3 space-y-0.5">
        {g.title && <p className="px-3 pb-1 pt-2 text-xs font-medium text-muted-foreground">{g.title}</p>}
        {g.items.filter((i) => !i.adminOnly || user?.role === "admin").map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-2xl px-3 py-2 text-[14px] font-medium transition-all",
                isActive ? "bg-white text-foreground shadow-sm ring-1 ring-black/5" : "text-foreground/65 hover:bg-white/50 hover:text-foreground"
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cn("h-[18px] w-[18px]", isActive && "text-primary")} />
                <span className="flex-1">{label}</span>
                {badge === "messages" && !!unread && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-white">{unread}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
          </div>
        ))}
      </nav>

      <a href="/" target="_blank" rel="noreferrer" className="mb-2 flex items-center gap-3 rounded-2xl px-3 py-2 text-[14px] font-medium text-foreground/65 hover:bg-white/50 hover:text-foreground">
        <ExternalLink className="h-[18px] w-[18px]" /> View website
      </a>

      <div className="flex items-center gap-3 rounded-2xl bg-white/60 p-2.5 ring-1 ring-black/5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-cyan-600 text-sm font-semibold text-white">
          {user?.name?.[0]?.toUpperCase() ?? "A"}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-sm font-medium">{user?.name}</div>
          <div className="truncate text-xs text-muted-foreground">{user?.email}</div>
        </div>
        <button onClick={logout} className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-black/5 hover:text-foreground" aria-label="Sign out" title="Sign out">
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  return (
    <div className="aurora min-h-screen bg-[hsl(220_20%_96%)]">
      {/* Desktop sidebar */}
      <aside className="glass-strong fixed inset-y-3 left-3 z-30 hidden w-64 rounded-4xl p-4 lg:block">
        <Sidebar />
      </aside>

      {/* Mobile top bar */}
      <header className="glass-strong sticky top-0 z-30 flex items-center justify-between px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2">
          <img src={logo} alt="" className="h-7 w-7 object-contain" />
          <span className="font-semibold">Trideva Admin</span>
        </div>
        <button onClick={() => setMobileOpen(true)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-black/5" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-40 lg:hidden", mobileOpen ? "" : "pointer-events-none")}>
        <div className={cn("absolute inset-0 bg-black/25 backdrop-blur-sm transition-opacity", mobileOpen ? "opacity-100" : "opacity-0")} onClick={() => setMobileOpen(false)} />
        <aside className={cn("glass-strong absolute inset-y-3 left-3 w-72 rounded-4xl p-4 transition-transform duration-300", mobileOpen ? "translate-x-0" : "-translate-x-[110%]")}>
          <button onClick={() => setMobileOpen(false)} className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-black/5" aria-label="Close menu">
            <X className="h-4 w-4" />
          </button>
          <Sidebar onNavigate={() => setMobileOpen(false)} />
        </aside>
      </div>

      <main className="px-4 py-6 md:px-8 lg:ml-[17.5rem] lg:py-8">
        <div className="mx-auto max-w-7xl animate-fade-up">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
