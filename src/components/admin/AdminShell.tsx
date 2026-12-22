"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  CalendarDays,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import Logo from "@/components/Logo";
import { cn, initials } from "@/lib/format";
import type { AdminUser } from "@/lib/types";

const NAV_GROUPS: { label: string; items: { label: string; href: string; icon: typeof LayoutDashboard; exact?: boolean }[] }[] = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
      { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Customers", href: "/admin/customers", icon: Users },
    ],
  },
  {
    label: "Store",
    items: [
      { label: "Inquiries", href: "/admin/inquiries", icon: Inbox },
      { label: "Reviews", href: "/admin/reviews", icon: Star },
      { label: "Emails", href: "/admin/emails", icon: Mail },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

const PAGE_LABELS: Record<string, string> = {
  "/admin": "Overview",
  "/admin/orders": "Orders",
  "/admin/products": "Products",
  "/admin/customers": "Customers",
  "/admin/inquiries": "Inquiries",
  "/admin/reviews": "Reviews",
  "/admin/emails": "Emails",
  "/admin/settings": "Settings",
};

export default function AdminShell({ admin, children }: { admin: AdminUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // ignore
    }
    router.push("/admin/login");
    router.refresh();
  }

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    router.push(search.trim() ? `/admin/products?q=${encodeURIComponent(search.trim())}` : "/admin/products");
  }

  const pageLabel = PAGE_LABELS[pathname] ?? "Admin";
  const dateLabel = new Date().toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

  const sidebar = (
    <div className="flex h-full flex-col bg-[#1c1412] text-cream">
      <div className="flex items-center justify-between px-6 pb-5 pt-6">
        <Link href="/admin" aria-label="Jové Atelier admin home" onClick={() => setMobileOpen(false)}>
          <Logo variant="light" className="text-[30px]" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-cream lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mx-4 rounded-[20px] bg-white/[0.05] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold">Jové Atelier</p>
            <p className="mt-0.5 truncate text-[10.5px] text-cream/45">Single-store workspace</p>
          </div>
          <span className="rounded-full bg-sun px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-brand-deep">Admin</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-[10.5px] font-medium text-[#a9c69b]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8fba7d]" /> Store online
        </div>
      </div>

      <nav className="no-scrollbar mt-5 min-h-0 flex-1 overflow-y-auto px-4 pb-4" aria-label="Admin">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-cream/30">{group.label}</p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-[14px] px-3 py-2.5 text-[13px] font-semibold transition",
                      active ? "bg-brand text-cream shadow-[0_12px_24px_-14px_rgba(111,31,43,0.9)]" : "text-cream/60 hover:bg-white/[0.06] hover:text-cream",
                    )}
                  >
                    <item.icon className="h-[17px] w-[17px] shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-4 pb-4">
        <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-brand/80 via-brand-deep/70 to-[#1c1412] p-4">
          <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-sun/25 blur-xl" />
          <div className="relative flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sun" />
            <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-cream/70">Studio tip</p>
          </div>
          <p className="relative mt-2 text-[13px] font-semibold leading-snug">Gift requests arrive by email and WhatsApp.</p>
          <p className="relative mt-1.5 text-[10.5px] leading-relaxed text-cream/55">Update an order and the customer gets a branded status email automatically.</p>
          <Link href="/" target="_blank" className="relative mt-3.5 flex items-center justify-between rounded-full bg-cream px-3.5 py-2 text-[11px] font-bold text-ink transition hover:bg-sun">
            View storefront <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sun text-xs font-bold text-brand-deep">{initials(admin.name)}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold">{admin.name}</p>
            <p className="truncate text-[10.5px] text-cream/45">{admin.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            aria-label="Sign out"
            title="Sign out"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-cream/55 transition hover:bg-white/10 hover:text-cream"
          >
            {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="admin-canvas min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] lg:block">{sidebar}</aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-ink/50 backdrop-blur-sm" />
          <aside className="absolute inset-y-0 left-0 w-[280px] shadow-2xl">{sidebar}</aside>
        </div>
      ) : null}

      <div className="lg:pl-[272px]">
        <header className="sticky top-0 z-30 border-b border-line/70 bg-white/85 backdrop-blur-xl">
          <div className="flex h-[66px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink lg:hidden"
                aria-label="Open admin menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <p className="truncate text-sm font-bold text-ink lg:hidden">{pageLabel}</p>
              <form onSubmit={submitSearch} className="hidden w-[300px] items-center gap-2 rounded-full bg-paper px-4 py-2.5 transition-colors focus-within:bg-cream lg:flex xl:w-[360px]">
                <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products…"
                  aria-label="Search products"
                  className="min-w-0 flex-1 bg-transparent text-xs font-medium outline-none placeholder:font-normal placeholder:text-muted"
                />
              </form>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden items-center gap-2 rounded-full bg-paper px-3.5 py-2 text-[11px] font-medium text-ink-soft xl:inline-flex">
                <CalendarDays className="h-3.5 w-3.5 text-muted" /> {dateLabel}
              </span>
              <Link href="/" target="_blank" className="hidden items-center gap-1.5 rounded-full bg-paper px-3.5 py-2 text-[11px] font-semibold text-ink transition hover:bg-cream sm:inline-flex">
                View storefront <ExternalLink className="h-3 w-3" />
              </Link>
              <div className="ml-1 flex items-center gap-2.5 rounded-full bg-paper py-1 pl-1 pr-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-cream">{initials(admin.name)}</span>
                <div className="hidden leading-tight sm:block">
                  <p className="max-w-[120px] truncate text-[11.5px] font-semibold text-ink">{admin.name}</p>
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-muted">Store admin</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        <footer className="px-4 pb-6 text-center text-[10.5px] text-muted sm:px-6 lg:px-8">
          Jové Atelier Admin · Local SQLite workspace · All changes save to your database
        </footer>
      </div>
    </div>
  );
}
