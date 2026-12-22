"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Gift, Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/store/ProductCard";
import SelectMenu from "@/components/ui/SelectMenu";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from "@/lib/brand";
import { BUDGETS, CATEGORIES, OCCASIONS, RECIPIENTS, SORT_OPTIONS, categoryFromSlug } from "@/lib/products";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/format";

export interface ShopFilters {
  category: string;
  occasion: string;
  recipient: string;
  budget: string;
  collection: string;
  sort: string;
  q: string;
}

export const DEFAULT_SHOP_FILTERS: ShopFilters = {
  category: "",
  occasion: "",
  recipient: "",
  budget: "",
  collection: "",
  sort: "featured",
  q: "",
};

const COLLECTION_LABELS: Record<string, string> = {
  "best-sellers": "Best sellers",
  new: "New arrivals",
  "under-50k": "Under ₦50k",
  corporate: "Corporate",
};

const SORT_KEYS = new Set(["best-selling", "price-low", "price-high", "rating", "newest"]);

function matchesFilters(product: Product, filters: ShopFilters, queryOverride?: string): boolean {
  if (filters.category) {
    const wanted = categoryFromSlug(filters.category);
    if (!wanted || product.category !== wanted) return false;
  }
  if (filters.occasion && !product.occasions.includes(filters.occasion)) return false;
  if (filters.recipient && !product.recipients.includes(filters.recipient)) return false;

  if (filters.collection === "best-sellers" && !product.collections.includes("best-sellers")) return false;
  if (filters.collection === "new" && !product.collections.includes("new")) return false;
  if (filters.collection === "under-50k" && !(product.price < 50000)) return false;
  if (filters.collection === "corporate" && !product.collections.includes("corporate")) return false;

  if (filters.budget === "under-50" && !(product.price < 50000)) return false;
  if (filters.budget === "50-100" && !(product.price >= 50000 && product.price < 100000)) return false;
  if (filters.budget === "over-100" && !(product.price >= 100000)) return false;

  const needle = (queryOverride ?? filters.q).trim().toLowerCase();
  if (needle) {
    const haystack = [
      product.name,
      product.category,
      product.tagline,
      product.shortDescription,
      product.badge ?? "",
      ...product.contents,
      ...product.occasions,
      ...product.recipients,
    ]
      .join(" ")
      .toLowerCase();
    if (!needle.split(/\s+/).every((word) => haystack.includes(word))) return false;
  }
  return true;
}

function sortProducts(list: Product[], sort: string) {
  const copy = [...list];
  switch (sort) {
    case "best-selling":
      return copy.sort((a, b) => b.reviewCount - a.reviewCount);
    case "price-low":
      return copy.sort((a, b) => a.price - b.price);
    case "price-high":
      return copy.sort((a, b) => b.price - a.price);
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case "newest":
      return copy.sort(
        (a, b) => Number(b.collections.includes("new")) - Number(a.collections.includes("new")) || b.reviewCount - a.reviewCount,
      );
    default:
      return copy.sort(
        (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) || b.reviewCount - a.reviewCount,
      );
  }
}

function FilterPanel({
  filters,
  onChange,
  onReset,
  activeCount,
  products,
}: {
  filters: ShopFilters;
  onChange: (patch: Partial<ShopFilters>) => void;
  onReset: () => void;
  activeCount: number;
  products: Product[];
}) {
  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-ink">Filters</p>
        {activeCount > 0 ? (
          <button type="button" onClick={onReset} className="text-[11px] font-semibold text-brand transition hover:text-brand-deep">
            Reset all ({activeCount})
          </button>
        ) : null}
      </div>

      {/* Category */}
      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-[0.17em] text-muted">Category</p>
        <div className="mt-3 space-y-1">
          <button
            type="button"
            onClick={() => onChange({ category: "" })}
            className={cn(
              "flex w-full items-center justify-between rounded-full px-4 py-2.5 text-left text-[13px] font-semibold transition",
              filters.category === "" ? "bg-ink text-cream" : "text-ink-soft hover:bg-cream",
            )}
          >
            All gifts <span className="text-[11px] font-medium opacity-60">{products.length}</span>
          </button>
          {CATEGORIES.map((category) => {
            const count = products.filter((product) => product.category === category.name).length;
            const active = filters.category === category.slug;
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() => onChange({ category: active ? "" : category.slug })}
                className={cn(
                  "flex w-full items-center justify-between rounded-full px-4 py-2.5 text-left text-[13px] font-semibold transition",
                  active ? "bg-ink text-cream" : "text-ink-soft hover:bg-cream",
                )}
              >
                {category.name} <span className="text-[11px] font-medium opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Edits */}
      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-[0.17em] text-muted">Shop by edit</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.entries(COLLECTION_LABELS).map(([value, label]) => {
            const active = filters.collection === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onChange({ collection: active ? "" : value })}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-[11.5px] font-semibold transition",
                  active
                    ? "border-brand bg-brand text-cream"
                    : "border-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recipient */}
      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-[0.17em] text-muted">Who is it for?</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {RECIPIENTS.map((recipient) => {
            const active = filters.recipient === recipient;
            return (
              <button
                key={recipient}
                type="button"
                onClick={() => onChange({ recipient: active ? "" : recipient })}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-[11.5px] font-semibold transition",
                  active
                    ? "border-brand bg-brand text-cream"
                    : "border-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand",
                )}
              >
                {recipient}
              </button>
            );
          })}
        </div>
      </div>

      {/* Occasion */}
      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-[0.17em] text-muted">Occasion</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {OCCASIONS.map((occasion) => {
            const active = filters.occasion === occasion;
            return (
              <button
                key={occasion}
                type="button"
                onClick={() => onChange({ occasion: active ? "" : occasion })}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-[11.5px] font-semibold transition",
                  active
                    ? "border-brand bg-brand text-cream"
                    : "border-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand",
                )}
              >
                {occasion}
              </button>
            );
          })}
        </div>
      </div>

      {/* Budget */}
      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-[0.17em] text-muted">Budget</p>
        <div className="mt-3 space-y-1.5">
          {BUDGETS.map((budget) => {
            const active = filters.budget === budget.value;
            return (
              <button
                key={budget.value}
                type="button"
                onClick={() => onChange({ budget: active ? "" : budget.value })}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-[12.5px] font-semibold transition",
                  active ? "border-brand bg-brand-soft text-brand" : "border-line bg-white text-ink-soft hover:border-brand/30",
                )}
              >
                <span
                  className={cn(
                    "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition",
                    active ? "border-brand bg-brand" : "border-line bg-paper",
                  )}
                >
                  {active ? <span className="h-1.5 w-1.5 rounded-full bg-cream" /> : null}
                </span>
                {budget.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-[22px] bg-brand-soft/60 p-4">
        <p className="text-xs font-bold text-brand-deep">Can&apos;t decide?</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-brand/80">
          Tell us who it&apos;s for, the occasion and your budget. We&apos;ll curate a shortlist for you.
        </p>
        <a
          href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-bold text-brand transition hover:text-brand-deep"
        >
          Ask a gifting concierge →
        </a>
      </div>
    </div>
  );
}

export default function ShopCatalog({ initialFilters, products }: { initialFilters: ShopFilters; products: Product[] }) {
  const pathname = usePathname();
  const [filters, setFilters] = useState<ShopFilters>({ ...DEFAULT_SHOP_FILTERS, ...initialFilters });

  const activeCount = useMemo(() => {
    let count = 0;
    if (filters.category) count += 1;
    if (filters.occasion) count += 1;
    if (filters.recipient) count += 1;
    if (filters.budget) count += 1;
    if (filters.collection) count += 1;
    if (filters.q.trim()) count += 1;
    return count;
  }, [filters]);

  function syncUrl(next: ShopFilters) {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (next.category) params.set("category", next.category);
    if (next.occasion) params.set("occasion", next.occasion);
    if (next.recipient) params.set("recipient", next.recipient);
    if (next.budget) params.set("price", next.budget);
    if (next.collection) params.set("collection", next.collection);
    if (next.sort && next.sort !== "featured") params.set("sort", next.sort);
    if (next.q.trim()) params.set("q", next.q.trim());
    const query = params.toString();
    window.history.replaceState(null, "", `${pathname}${query ? `?${query}` : ""}`);
  }

  function change(patch: Partial<ShopFilters>) {
    setFilters((current) => {
      const next = { ...current, ...patch };
      // Canonicalise the sort value so an invalid URL parameter can't break the dropdown.
      if (!next.sort || !SORT_OPTIONS.some((option) => option.value === next.sort)) next.sort = "featured";
      syncUrl(next);
      return next;
    });
  }

  function reset() {
    const next = { ...DEFAULT_SHOP_FILTERS, sort: filters.sort };
    setFilters(next);
    syncUrl(next);
  }

  const results = useMemo(() => {
    const filtered = products.filter((product) => matchesFilters(product, filters));
    return sortProducts(filtered, SORT_KEYS.has(filters.sort) ? filters.sort : "featured");
  }, [filters, products]);

  const activeChips: { label: string; clear: Partial<ShopFilters> }[] = [];
  if (filters.category) activeChips.push({ label: categoryFromSlug(filters.category) ?? filters.category, clear: { category: "" } });
  if (filters.collection) activeChips.push({ label: COLLECTION_LABELS[filters.collection] ?? filters.collection, clear: { collection: "" } });
  if (filters.recipient) activeChips.push({ label: filters.recipient, clear: { recipient: "" } });
  if (filters.occasion) activeChips.push({ label: filters.occasion, clear: { occasion: "" } });
  if (filters.budget) activeChips.push({ label: BUDGETS.find((budget) => budget.value === filters.budget)?.label ?? filters.budget, clear: { budget: "" } });
  if (filters.q.trim()) activeChips.push({ label: `“${filters.q.trim()}”`, clear: { q: "" } });

  return (
    <section className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 md:pb-24 xl:px-10">
      <div className="grid gap-8 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-9 xl:gap-12">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-[28px] border border-line bg-white/80 p-5">
            <FilterPanel filters={filters} onChange={change} onReset={reset} activeCount={activeCount} products={products} />
          </div>
        </aside>

        <div className="min-w-0">
          {/* Toolbar */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <label className="relative flex h-11 flex-1 items-center rounded-full bg-white pl-4 pr-3 shadow-[0_8px_22px_-20px_rgba(36,23,21,0.38)] transition focus-within:bg-white">
                <Search className="h-4 w-4 shrink-0 text-muted" />
                <input
                  value={filters.q}
                  onChange={(event) => change({ q: event.target.value })}
                  placeholder="Search gifts, occasions, little luxuries…"
                  aria-label="Search gifts"
                  className="min-w-0 flex-1 bg-transparent px-2.5 text-[13px] font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted/70"
                />
                {filters.q ? (
                  <button
                    type="button"
                    onClick={() => change({ q: "" })}
                    aria-label="Clear search"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-cream hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </label>
              <button
                type="button"
                onClick={() => {
                  const panel = document.getElementById("mobile-filters");
                  panel?.classList.toggle("hidden");
                }}
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 text-xs font-semibold text-ink transition hover:border-brand/40 lg:hidden"
                aria-label="Toggle filters"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
                {activeCount > 0 ? (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-cream">{activeCount}</span>
                ) : null}
              </button>
              <div className="hidden sm:block">
                <SelectMenu
                  value={filters.sort}
                  onChange={(value) => change({ sort: value })}
                  options={SORT_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
                  ariaLabel="Sort gifts"
                  variant="pill"
                  className="shrink-0"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 sm:hidden">
              <div className="w-[190px]">
                <SelectMenu
                  value={filters.sort}
                  onChange={(value) => change({ sort: value })}
                  options={SORT_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
                  ariaLabel="Sort gifts"
                  variant="pill"
                  className="w-full [&>button]:w-full"
                />
              </div>
            </div>

            {/* Mobile filters panel */}
            <div id="mobile-filters" className="hidden rounded-[26px] border border-line bg-white p-5 lg:hidden">
              <FilterPanel filters={filters} onChange={change} onReset={reset} activeCount={activeCount} products={products} />
            </div>
          </div>

          {/* Active chips + count */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] font-medium text-ink-soft">
              Showing <strong className="font-bold text-ink">{results.length}</strong> of {products.length} gifts
            </p>
            {activeChips.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => change(chip.clear)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand-soft px-3 py-1.5 text-[11px] font-semibold text-brand transition hover:border-brand/50"
                  >
                    {chip.label} <X className="h-3 w-3" />
                  </button>
                ))}
                <button type="button" onClick={reset} className="px-1 text-[11px] font-semibold text-muted underline underline-offset-2 hover:text-brand">
                  Clear all
                </button>
              </div>
            ) : null}
          </div>

          {/* Grid */}
          {results.length > 0 ? (
            <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-10">
              {results.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 3} />
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-center rounded-[30px] border border-dashed border-line bg-white px-6 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Gift className="h-7 w-7" />
              </span>
              <h3 className="mt-4 font-display text-[26px] font-bold tracking-[-0.04em] text-ink">
                Nothing matches{" "}
                <span className="font-serif-accent font-normal text-brand">just yet.</span>
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                Try removing a filter or two — or tell us what you have in mind and we&apos;ll curate something from the studio.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button type="button" onClick={reset} className="btn btn-primary !px-5 !py-3.5 text-xs">
                  Clear all filters
                </button>
                <a
                  href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-light !px-5 !py-3.5 text-xs"
                >
                  Ask a concierge
                </a>
              </div>
            </div>
          )}

          {/* Footnote */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-[26px] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-sm font-bold text-ink">Can&apos;t see the perfect thing?</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
                Build a box from scratch, or tell us the brief and we&apos;ll curate something bespoke.
              </p>
            </div>
            <Link href="/build-a-box" className="btn btn-dark !px-5 !py-3.5 text-xs">
              Build your own box
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
