"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronDown,
  Gift,
  Heart,
  Home,
  LayoutGrid,
  Menu,
  PackageOpen,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  X,
} from "lucide-react";
import Logo from "@/components/Logo";
import SmartImage from "@/components/SmartImage";
import { useStore } from "@/components/providers/StoreProvider";
import { DEFAULT_WHATSAPP_MESSAGE, SITE, whatsappLink } from "@/lib/brand";
import { CATEGORIES } from "@/lib/products";
import { cn, formatNaira } from "@/lib/format";
import type { Product } from "@/lib/types";

const MAIN_LINKS = [
  { label: "Home", href: "/", key: "home" },
  { label: "Build a Box", href: "/build-a-box", key: "build" },
  { label: "Corporate", href: "/corporate", key: "corporate" },
  { label: "About", href: "/about", key: "about" },
];

const OCCASION_LINKS = [
  { label: "For Her", href: "/shop?recipient=For+Her", icon: Heart },
  { label: "For Him", href: "/shop?recipient=For+Him", icon: Sparkles },
  { label: "Birthdays", href: "/shop?occasion=Birthday", icon: Gift },
  { label: "Anniversaries", href: "/shop?occasion=Anniversary", icon: Star },
  { label: "Thank You", href: "/shop?occasion=Thank+You", icon: PackageOpen },
  { label: "Housewarming", href: "/shop?occasion=Housewarming", icon: Home },
  { label: "Weddings", href: "/shop?occasion=Wedding", icon: Sparkles },
  { label: "Just Because", href: "/shop?occasion=Just+Because", icon: Tag },
];

const TRENDING = ["Signature Edit", "Grand Hamper", "Candle", "Under ₦50k", "Corporate"];

function MagicalSearch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </svg>
  );
}

export default function StoreHeader({
  catalog,
  announcement,
  announcementHref,
}: {
  catalog: Product[];
  announcement: string;
  announcementHref: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlistCount, setCartOpen } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [giftsOpen, setGiftsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const giftsCloseTimer = useRef<number | null>(null);
  const lastScrollY = useRef(0);

  /* Premium scroll choreography: announcement folds away, the header condenses into
     a glass bar and slides out of the way on scroll-down, then glides back on scroll-up. */
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastScrollY.current;
      setScrolled((current) => (y > 28 ? true : y < 8 ? false : current));
      if (y > 220) setGiftsOpen(false);
      if (y > 180 && delta > 6) setHeaderHidden(true);
      else if (delta < -6 || y <= 140) setHeaderHidden(false);
      lastScrollY.current = y;
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };
    frame = window.requestAnimationFrame(measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const clearGiftsTimer = useCallback(() => {
    if (giftsCloseTimer.current) {
      window.clearTimeout(giftsCloseTimer.current);
      giftsCloseTimer.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (giftsCloseTimer.current) window.clearTimeout(giftsCloseTimer.current);
    };
  }, []);

  const closeAll = useCallback(() => {
    clearGiftsTimer();
    setSearchOpen(false);
    setMenuOpen(false);
    setGiftsOpen(false);
  }, [clearGiftsTimer]);

  const openGifts = useCallback(() => {
    clearGiftsTimer();
    setGiftsOpen(true);
  }, [clearGiftsTimer]);

  const scheduleGiftsClose = useCallback(() => {
    clearGiftsTimer();
    giftsCloseTimer.current = window.setTimeout(() => {
      setGiftsOpen(false);
      giftsCloseTimer.current = null;
    }, 140);
  }, [clearGiftsTimer]);

  const openSearch = useCallback(() => {
    setMenuOpen(false);
    setGiftsOpen(false);
    setSearchOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = Boolean(
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable),
      );
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
        return;
      }
      if (event.key === "/" && !typing) {
        event.preventDefault();
        openSearch();
        return;
      }
      if (event.key === "Escape") closeAll();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openSearch, closeAll]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(() => searchInput.current?.focus(), 70);
    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen, searchOpen]);

  function go(href: string) {
    closeAll();
    router.push(href);
  }

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    go(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  function handleTrending(term: string) {
    if (term === "Under ₦50k") return go("/shop?collection=under-50k");
    if (term === "Corporate") return go("/corporate");
    setQuery(term);
  }

  const isActive = (key: string) => {
    if (key === "home") return pathname === "/";
    if (key === "build") return pathname.startsWith("/build-a-box");
    if (key === "corporate") return pathname.startsWith("/corporate");
    if (key === "about") return pathname.startsWith("/about");
    return false;
  };
  const giftsActive = pathname.startsWith("/shop") || pathname.startsWith("/gifts") || pathname.startsWith("/wishlist");
  const hideHeader = headerHidden && !giftsOpen && !searchOpen && !menuOpen;

  const needle = query.trim().toLowerCase();
  const suggestions = needle
    ? catalog
        .filter((product) =>
          [product.name, product.category, product.tagline, product.shortDescription, ...product.occasions, ...product.recipients, ...product.collections]
            .join(" ")
            .toLowerCase()
            .includes(needle),
        )
        .slice(0, 5)
    : [];
  const popular = catalog.filter((product) => product.collections.includes("best-sellers")).slice(0, 3);

  return (
    <>
      <div className="sticky top-0 z-[70]">
        {/* Announcement bar — folds away smoothly once you scroll */}
        <div
          className={cn(
            "grid overflow-hidden bg-brand text-cream transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            scrolled ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div
              className={cn(
                "mx-auto flex min-h-9 max-w-[1440px] items-center justify-center gap-2.5 px-4 py-1.5 text-center text-[10.5px] font-medium leading-snug tracking-[0.01em] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:py-0 sm:text-xs",
                scrolled ? "-translate-y-2 opacity-0" : "translate-y-0 opacity-100",
              )}
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sun opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-sun" />
              </span>
              <span className="line-clamp-2 sm:line-clamp-1">{announcement}</span>
              <Link
                href={announcementHref || "/shop"}
                onClick={closeAll}
                className="hidden shrink-0 items-center gap-1 font-semibold text-sun transition hover:text-white sm:inline-flex"
              >
                Shop gifts <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

        {giftsOpen ? (
          <button
            type="button"
            aria-label="Close gift menu"
            onClick={() => setGiftsOpen(false)}
            className="animate-overlay-in fixed inset-0 z-40 hidden cursor-default bg-ink/20 backdrop-blur-[2px] lg:block"
          />
        ) : null}

        <header
          className={cn(
            "relative z-50 border-b will-change-transform transition-[transform,background-color,box-shadow,border-color,backdrop-filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            scrolled
              ? "border-line/70 bg-paper/80 shadow-[0_22px_60px_-38px_rgba(36,23,21,0.65)] backdrop-blur-2xl"
              : "border-line/60 bg-paper/95",
            hideHeader ? "-translate-y-[110%]" : "translate-y-0",
          )}
        >
          <div
            className={cn(
              "relative mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 lg:grid lg:grid-cols-[auto_1fr_auto] lg:gap-6 lg:px-8 xl:px-10",
              scrolled ? "h-[64px] lg:h-[74px]" : "h-[74px] lg:h-[86px]",
            )}
          >
            {/* Left: wordmark */}
            <Link href="/" onClick={closeAll} aria-label="Jové Atelier — home" className="flex shrink-0 items-center justify-self-start">
              <Logo
                className={cn(
                  "origin-left text-[29px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-[32px] lg:text-[36px]",
                  scrolled ? "scale-[0.94]" : "scale-100",
                )}
              />
            </Link>

            {/* Center: primary navigation */}
            <nav className="hidden items-center justify-center gap-0.5 lg:flex" aria-label="Primary">
              {MAIN_LINKS.slice(0, 1).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeAll}
                  className={cn(
                    "relative rounded-full px-4 py-2.5 text-[13px] font-semibold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    isActive(link.key)
                      ? "bg-ink text-cream shadow-[0_12px_28px_-16px_rgba(36,23,21,0.75)]"
                      : "text-ink-soft after:pointer-events-none after:absolute after:inset-x-4 after:bottom-1 after:h-[1.5px] after:origin-center after:scale-x-0 after:rounded-full after:bg-brand/60 after:transition-transform after:duration-300 hover:-translate-y-0.5 hover:bg-cream hover:text-ink hover:after:scale-x-100",
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <button
                type="button"
                onMouseEnter={openGifts}
                onMouseLeave={scheduleGiftsClose}
                onClick={() => {
                  clearGiftsTimer();
                  setGiftsOpen((value) => !value);
                }}
                aria-expanded={giftsOpen}
                aria-haspopup="true"
                aria-controls="gifts-mega-menu"
                className={cn(
                  "group/gifts relative inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-semibold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  giftsOpen || giftsActive
                    ? "bg-brand text-cream shadow-[0_12px_28px_-16px_rgba(111,31,43,0.85)]"
                    : "text-ink-soft after:pointer-events-none after:absolute after:inset-x-4 after:bottom-1 after:h-[1.5px] after:origin-center after:scale-x-0 after:rounded-full after:bg-brand/60 after:transition-transform after:duration-300 hover:-translate-y-0.5 hover:bg-cream hover:text-ink hover:after:scale-x-100",
                )}
              >
                Gifts
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    giftsOpen && "rotate-180",
                  )}
                />
              </button>
              {MAIN_LINKS.slice(1).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeAll}
                  className={cn(
                    "relative rounded-full px-4 py-2.5 text-[13px] font-semibold transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    isActive(link.key)
                      ? "bg-ink text-cream shadow-[0_12px_28px_-16px_rgba(36,23,21,0.75)]"
                      : "text-ink-soft after:pointer-events-none after:absolute after:inset-x-4 after:bottom-1 after:h-[1.5px] after:origin-center after:scale-x-0 after:rounded-full after:bg-brand/60 after:transition-transform after:duration-300 hover:-translate-y-0.5 hover:bg-cream hover:text-ink hover:after:scale-x-100",
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right: search, wishlist, bag, mobile menu */}
            <div className="flex items-center justify-end gap-1 justify-self-end sm:gap-1.5">
              <button
                type="button"
                onClick={openSearch}
                className="group hidden h-10 items-center gap-2 rounded-full bg-white/80 px-3.5 text-xs font-medium text-muted shadow-[0_8px_22px_-20px_rgba(36,23,21,0.4)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-ink hover:shadow-[0_14px_30px_-18px_rgba(36,23,21,0.45)] lg:inline-flex"
                aria-label="Search gifts"
              >
                <Search className="h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110" />
                <span className="hidden xl:inline">Search gifts</span>
                <kbd className="ml-1 rounded-md border border-line bg-paper px-1.5 py-0.5 font-sans text-[9.5px] font-semibold text-muted">⌘K</kbd>
              </button>
              <button
                type="button"
                onClick={openSearch}
                aria-label="Search gifts"
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition-all duration-300 hover:-translate-y-0.5 hover:bg-cream hover:scale-[1.04] active:scale-95 lg:hidden"
              >
                <Search className="h-[18px] w-[18px]" />
              </button>

              <Link
                href="/wishlist"
                onClick={closeAll}
                aria-label={`Saved gifts${wishlistCount ? ` (${wishlistCount})` : ""}`}
                className="relative hidden h-10 w-10 items-center justify-center rounded-full text-ink transition-all duration-300 hover:-translate-y-0.5 hover:bg-cream hover:scale-[1.04] active:scale-95 sm:flex"
              >
                <Heart className="h-[18px] w-[18px]" />
                {wishlistCount > 0 ? (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sun px-1 text-[9px] font-bold text-brand-deep ring-2 ring-paper">
                    {wishlistCount > 9 ? "9+" : wishlistCount}
                  </span>
                ) : null}
              </Link>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={`Open bag (${cartCount})`}
                className="group relative ml-0.5 inline-flex h-10 items-center gap-2 rounded-full bg-ink pl-3 pr-2.5 text-cream transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand hover:shadow-[0_14px_30px_-14px_rgba(111,31,43,0.95)] active:scale-95 sm:pl-3.5 sm:pr-3"
              >
                <ShoppingBag className="h-[17px] w-[17px] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
                <span className="hidden text-xs font-semibold sm:inline">Bag</span>
                <span
                  className={cn(
                    "flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[10.5px] font-bold transition",
                    cartCount > 0 ? "bg-sun text-brand-deep" : "bg-white/15 text-cream",
                  )}
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="ml-0.5 flex h-10 w-10 items-center justify-center rounded-full text-ink transition-all duration-300 hover:-translate-y-0.5 hover:bg-cream hover:scale-[1.04] active:scale-95 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* ============================== GIFT MEGA MENU (opens on hover) ============================== */}
          {giftsOpen ? (
            <div
              id="gifts-mega-menu"
              onMouseEnter={clearGiftsTimer}
              onMouseLeave={scheduleGiftsClose}
              className="absolute left-1/2 top-full z-50 hidden w-[min(1160px,calc(100vw-24px))] -translate-x-1/2 pt-2.5 lg:block"
            >
              <div className="animate-header-menu overflow-hidden rounded-[30px] border border-white/80 bg-white/95 shadow-[0_40px_90px_-30px_rgba(36,23,21,0.45)] backdrop-blur-2xl">
                <div className="grid gap-6 p-6 lg:grid-cols-12 lg:p-7">
                  <div className="lg:col-span-4">
                    <p className="eyebrow text-brand">Shop by category</p>
                    <div className="mt-3.5 space-y-1">
                      {CATEGORIES.map((category) => {
                        const count = catalog.filter((product) => product.category === category.name).length;
                        return (
                          <Link
                            key={category.slug}
                            href={`/shop?category=${category.slug}`}
                            onClick={closeAll}
                            className="group flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-paper"
                          >
                            <span className="min-w-0">
                              <span className="block text-[13px] font-semibold text-ink group-hover:text-brand">
                                {category.name} <span className="ml-1 text-[10px] font-medium text-muted">{count}</span>
                              </span>
                              <span className="mt-0.5 block truncate text-[10.5px] text-muted">{category.blurb}</span>
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted/60 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />
                          </Link>
                        );
                      })}
                    </div>
                    <Link
                      href="/build-a-box"
                      onClick={closeAll}
                      className="group mt-3 flex items-center gap-3 rounded-2xl border border-dashed border-brand/25 bg-brand-soft/50 px-3 py-3 transition hover:border-brand/50 hover:bg-brand-soft"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-cream">
                        <Gift className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13px] font-semibold text-brand">Build your own box</span>
                        <span className="block text-[10.5px] text-brand/70">Pick every item, we wrap it by hand</span>
                      </span>
                      <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-brand transition group-hover:translate-x-0.5" />
                    </Link>
                  </div>

                  <div className="lg:col-span-4">
                    <p className="eyebrow text-brand">Shop by occasion</p>
                    <div className="mt-3.5 grid grid-cols-2 gap-1.5">
                      {OCCASION_LINKS.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={closeAll}
                          className="group flex items-center gap-2.5 rounded-2xl px-3 py-2.5 transition hover:bg-paper"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper text-ink-soft transition group-hover:bg-sun group-hover:text-brand-deep">
                            <item.icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="text-[12.5px] font-semibold text-ink-soft group-hover:text-brand">{item.label}</span>
                        </Link>
                      ))}
                    </div>
                    <div className="mt-4 rounded-2xl bg-paper/70 px-4 py-3">
                      <p className="text-[11px] font-semibold text-ink">Not sure where to start?</p>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
                        Tell us who it&apos;s for and your budget — we&apos;ll curate two or three lovely options.
                      </p>
                      <a
                        href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
                        target="_blank"
                        rel="noreferrer noopener"
                        onClick={closeAll}
                        className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand transition hover:text-brand-deep"
                      >
                        Ask a gifting concierge <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="lg:col-span-4">
                    <Link
                      href="/build-a-box"
                      onClick={closeAll}
                      className="brand-promo group relative flex h-full min-h-[250px] flex-col justify-between overflow-hidden rounded-[24px] p-5 text-cream"
                    >
                      <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/10" />
                      <div className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full border border-white/15" />
                      <div className="relative">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-sun">
                          <span className="h-1.5 w-1.5 rounded-full bg-sun" /> The gift builder
                        </span>
                        <p className="mt-3 font-display text-[25px] font-bold leading-[1.02] tracking-[-0.04em]">
                          A box as original as{" "}
                          <span className="font-serif-accent font-normal text-sun">they are.</span>
                        </p>
                        <p className="mt-2 max-w-[230px] text-[11.5px] leading-relaxed text-cream/75">
                          Choose the box, pick from twelve little luxuries, add a note and ribbon colour. From ₦35,000.
                        </p>
                      </div>
                      <span className="relative mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-sun px-4 py-2.5 text-xs font-semibold text-brand-deep transition group-hover:bg-white">
                        Build a box <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/60 px-6 py-3.5 text-[11px] text-muted lg:px-7">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /> Delivery from ₦3,500 in Port Harcourt · Nationwide &amp; international delivery
                  </span>
                  <Link href="/shop" onClick={closeAll} className="inline-flex items-center gap-1.5 font-semibold text-ink transition hover:text-brand">
                    Browse all gifts <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ) : null}
        </header>

        {/* ============================== SEARCH OVERLAY ============================== */}
        {searchOpen ? (
          <div
            className="animate-overlay-in fixed inset-0 z-[80] flex items-start justify-center bg-ink/50 px-4 pt-16 backdrop-blur-md sm:pt-24"
            role="dialog"
            aria-modal="true"
            aria-label="Search gifts"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSearchOpen(false);
            }}
          >
            <div className="animate-header-panel w-full max-w-2xl overflow-hidden rounded-[30px] border border-white/70 bg-paper/97 shadow-[0_40px_100px_-30px_rgba(36,23,21,0.55)] backdrop-blur-2xl">
              <form onSubmit={submitSearch} className="flex items-center gap-2.5 px-4 py-3 sm:px-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <MagicalSearch className="h-[18px] w-[18px]" />
                </span>
                <input
                  ref={searchInput}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search gift boxes, candles, hampers…"
                  className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted/70"
                  aria-label="Search query"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-cream hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <kbd className="hidden shrink-0 rounded-lg border border-line bg-white px-2 py-1 text-[10px] font-semibold text-muted sm:block">
                    Enter ↵
                  </kbd>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink transition hover:bg-cream"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>

              <div className="max-h-[62vh] overflow-y-auto border-t border-line/80 bg-white/50 p-4 sm:p-5">
                {needle ? (
                  suggestions.length > 0 ? (
                    <div>
                      <p className="px-1 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">Matching gifts</p>
                      <ul className="space-y-1">
                        {suggestions.map((product) => (
                          <li key={product.id}>
                            <button
                              type="button"
                              onClick={() => go(`/gifts/${product.slug}`)}
                              className="group flex w-full items-center gap-3.5 rounded-2xl px-2.5 py-2.5 text-left transition hover:bg-white"
                            >
                              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-cream">
                                <SmartImage src={product.image} alt={product.name} fill sizes="56px" className="object-cover" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{product.category}</span>
                                <span className="mt-0.5 block truncate text-sm font-semibold text-ink group-hover:text-brand">{product.name}</span>
                              </span>
                              <span className="shrink-0 text-sm font-semibold text-ink">{formatNaira(product.price)}</span>
                              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />
                            </button>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="submit"
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-cream transition hover:bg-brand"
                      >
                        See all results for “{query.trim()}” <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-8 text-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-muted">
                        <Search className="h-5 w-5" />
                      </span>
                      <p className="mt-3 text-sm font-semibold text-ink">No gifts match “{query.trim()}”</p>
                      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
                        Try a broader word, or tell our concierge what you have in mind on WhatsApp.
                      </p>
                      <button
                        type="button"
                        onClick={() => go("/shop")}
                        className="mt-4 rounded-full bg-brand px-4 py-2.5 text-xs font-semibold text-cream transition hover:bg-brand-deep"
                      >
                        Browse all gifts
                      </button>
                    </div>
                  )
                ) : (
                  <div className="space-y-5">
                    <div>
                      <p className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">Popular searches</p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {TRENDING.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => handleTrending(term)}
                            className="rounded-full border border-line bg-white px-3.5 py-2 text-xs font-medium text-ink-soft transition hover:border-brand/40 hover:bg-brand-soft hover:text-brand"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">Most loved right now</p>
                      <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                        {popular.map((product) => (
                          <button
                            key={product.id}
                            type="button"
                            onClick={() => go(`/gifts/${product.slug}`)}
                            className="group overflow-hidden rounded-2xl border border-line bg-white text-left transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-card"
                          >
                            <span className="relative block aspect-[4/3] w-full overflow-hidden bg-cream">
                              <SmartImage src={product.image} alt={product.name} fill sizes="220px" className="object-cover transition duration-500 group-hover:scale-105" />
                            </span>
                            <span className="block px-3 py-2.5">
                              <span className="block truncate text-[11.5px] font-semibold text-ink group-hover:text-brand">{product.name}</span>
                              <span className="mt-0.5 block text-[10.5px] text-muted">{formatNaira(product.price)}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {[
                        { label: "Best sellers", note: "Everyone's favourites", href: "/shop?collection=best-sellers", icon: Star },
                        { label: "Build a box", note: "Make it personal", href: "/build-a-box", icon: Gift },
                        { label: "Corporate gifting", note: "For teams & clients", href: "/corporate", icon: Building2 },
                      ].map((item) => (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => go(item.href)}
                          className="group flex items-center justify-between gap-2 rounded-2xl border border-line bg-white px-3.5 py-3 text-left transition hover:border-brand/35 hover:shadow-sm"
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper text-brand transition group-hover:bg-sun group-hover:text-brand-deep">
                              <item.icon className="h-3.5 w-3.5" />
                            </span>
                            <span>
                              <span className="block text-xs font-semibold text-ink group-hover:text-brand">{item.label}</span>
                              <span className="mt-0.5 block text-[10.5px] text-muted">{item.note}</span>
                            </span>
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {/* ============================== MOBILE MENU ============================== */}
        {menuOpen ? (
          <div
            className="animate-mobile-menu fixed inset-0 z-[90] flex flex-col bg-paper lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-line px-5">
              <Link href="/" onClick={closeAll} aria-label="Jové Atelier home">
                <Logo className="text-[28px]" />
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-sm transition active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-28 pt-6">
              <nav aria-label="Mobile primary" className="space-y-1">
                {[{ label: "Home", href: "/", key: "home" }, { label: "Gifts", href: "/shop", key: "gifts" }, ...MAIN_LINKS.slice(1)].map((link, index) => {
                  const active =
                    (link.key === "home" && pathname === "/") ||
                    (link.key === "gifts" && giftsActive) ||
                    (link.key === "build" && pathname.startsWith("/build-a-box")) ||
                    (link.key === "corporate" && pathname.startsWith("/corporate")) ||
                    (link.key === "about" && pathname.startsWith("/about"));
                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={closeAll}
                      style={{ animationDelay: `${80 + index * 45}ms` }}
                      className={cn(
                        "animate-nav-item flex items-center justify-between border-b border-line/80 py-3.5 font-display text-[28px] font-bold tracking-[-0.04em] transition",
                        active ? "text-brand" : "text-ink",
                      )}
                    >
                      {link.label}
                      <ArrowUpRight className={cn("h-5 w-5", active ? "text-brand" : "text-muted/60")} />
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-7">
                <p className="eyebrow text-brand">Shop by occasion</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {OCCASION_LINKS.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={closeAll}
                      className="rounded-full border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition active:scale-95"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-7">
                <p className="eyebrow text-brand">More from Jové</p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {[
                    { label: "Reviews", href: "/reviews" },
                    { label: "FAQs", href: "/faq" },
                    { label: "Our story", href: "/about" },
                    { label: "Contact us", href: "/contact" },
                    { label: "Saved gifts", href: "/wishlist" },
                    { label: "Your bag", href: "/cart" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeAll}
                      className="flex items-center justify-between rounded-2xl border border-line bg-white px-3.5 py-3 text-[13px] font-semibold text-ink-soft"
                    >
                      {item.label} <ArrowRight className="h-3.5 w-3.5 text-muted" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-7 rounded-[26px] brand-promo p-5 text-cream">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sun">Need a little help?</p>
                <p className="mt-2 font-serif text-[25px] font-medium italic leading-tight">
                  Tell us who it&apos;s for. We&apos;ll find the perfect thing.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn-sun !px-4 !py-3 text-xs"
                  >
                    Chat on WhatsApp
                  </a>
                  <Link href="/build-a-box" onClick={closeAll} className="btn btn-glass !px-4 !py-3 text-xs">
                    Build a box
                  </Link>
                </div>
                <p className="mt-3 text-[11px] text-cream/65">{SITE.hours} · {SITE.city}</p>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* ============================== MOBILE BOTTOM NAV ============================== */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-[60] border-t border-line/80 bg-paper/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden"
      >
        <div className="mx-auto grid h-[64px] max-w-lg grid-cols-5 px-2">
          {[
            { label: "Home", href: "/", icon: Home, active: pathname === "/" },
            { label: "Gifts", href: "/shop", icon: LayoutGrid, active: pathname.startsWith("/shop") || pathname.startsWith("/gifts") },
            { label: "Build", href: "/build-a-box", icon: Gift, active: pathname.startsWith("/build-a-box") },
            { label: "Reviews", href: "/reviews", icon: Star, active: pathname.startsWith("/reviews") },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition",
                item.active ? "text-brand" : "text-muted hover:text-ink",
              )}
            >
              <span className={cn("flex h-7 w-10 items-center justify-center rounded-full transition", item.active && "bg-brand-soft")}>
                <item.icon className="h-[18px] w-[18px]" />
              </span>
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-muted transition hover:text-ink"
          >
            <span className="relative flex h-7 w-10 items-center justify-center rounded-full">
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cartCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-cream">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              ) : null}
            </span>
            Bag
          </button>
        </div>
      </nav>
    </>
  );
}
