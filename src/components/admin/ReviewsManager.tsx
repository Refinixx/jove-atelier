"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, Eye, EyeOff, Loader2, Search, Star, Trash2, X } from "lucide-react";
import { KpiCard, Pill } from "@/components/admin/ui";
import { cn, formatDate, initials } from "@/lib/format";
import type { Review } from "@/lib/types";

const TABS = [
  { id: "all", label: "All reviews" },
  { id: "customer", label: "From customers" },
  { id: "published", label: "Published" },
  { id: "hidden", label: "Hidden" },
  { id: "seed", label: "Seed stories" },
];

export default function ReviewsManager({ initialReviews, productNames }: { initialReviews: Review[]; productNames: Record<string, string> }) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [tab, setTab] = useState("all");
  const [rating, setRating] = useState("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const stats = useMemo(() => {
    const customer = reviews.filter((review) => review.source === "customer");
    return {
      customer: customer.length,
      published: customer.filter((review) => review.status !== "hidden").length,
      hidden: customer.filter((review) => review.status === "hidden").length,
      average: reviews.length ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10 : 0,
    };
  }, [reviews]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return reviews.filter((review) => {
      if (tab === "customer" && review.source !== "customer") return false;
      if (tab === "seed" && review.source !== "seed") return false;
      if (tab === "published" && (review.source !== "customer" || review.status === "hidden")) return false;
      if (tab === "hidden" && review.status !== "hidden") return false;
      if (rating !== "all" && review.rating !== Number(rating)) return false;
      if (!needle) return true;
      return [review.author, review.title, review.quote, review.location, productNames[review.productSlug] || review.productSlug].join(" ").toLowerCase().includes(needle);
    });
  }, [reviews, tab, rating, query, productNames]);

  async function setStatus(review: Review, status: "published" | "hidden") {
    if (review.source !== "customer" || busyId) return;
    setBusyId(review.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/reviews/${encodeURIComponent(review.id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setMessage({ tone: "error", text: data.error || "Could not update this review." });
        setBusyId(null);
        return;
      }
      setReviews((current) => current.map((item) => (item.id === review.id ? { ...item, status } : item)));
      setMessage({ tone: "ok", text: status === "hidden" ? "Review hidden from the storefront." : "Review published to the storefront." });
    } catch {
      setMessage({ tone: "error", text: "Could not reach the server." });
    } finally {
      setBusyId(null);
    }
  }

  async function removeReview(review: Review) {
    if (review.source !== "customer" || busyId) return;
    if (typeof window !== "undefined" && !window.confirm(`Delete ${review.author}'s review? This cannot be undone.`)) return;
    setBusyId(review.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/reviews/${encodeURIComponent(review.id)}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setMessage({ tone: "error", text: data.error || "Could not delete this review." });
        setBusyId(null);
        return;
      }
      setReviews((current) => current.filter((item) => item.id !== review.id));
      setMessage({ tone: "ok", text: "Review deleted." });
    } catch {
      setMessage({ tone: "error", text: "Could not reach the server." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-muted">Store workspace · Reviews</p>
        <h1 className="mt-2 font-display text-[30px] font-bold leading-[1.03] tracking-[-0.045em] text-ink sm:text-[38px]">Reviews &amp; stories</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">Moderate reviews submitted through the website. Seeded stories stay read-only until you replace them in <code className="rounded bg-paper px-1.5 py-0.5 text-[11px]">src/lib/reviews.ts</code>.</p>
      </div>

      {message ? (
        <div className={cn("flex items-start gap-2.5 rounded-[20px] px-4 py-3.5 text-xs font-medium", message.tone === "ok" ? "bg-[#e9f0e2] text-[#3f6037]" : "bg-[#f9e3e0] text-[#9a2f37]")}>
          <span className="flex-1">{message.text}</span>
          <button type="button" onClick={() => setMessage(null)} aria-label="Dismiss message"><X className="h-3.5 w-3.5" /></button>
        </div>
      ) : null}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard label="All stories" value={String(reviews.length)} note={`${reviews.length - stats.customer} seed stories`} icon="star" tone="ink" />
        <KpiCard label="Published" value={String(stats.published)} note="Customer reviews live on the storefront" icon="bag" tone="green" />
        <KpiCard label="Hidden" value={String(stats.hidden)} note="Reviewed but not currently shown" icon="eye" tone="amber" />
        <KpiCard label="Average rating" value={`${stats.average.toFixed(1)} / 5`} note="Across every visible and seeded story" icon="trend" tone="blue" />
      </section>

      <div className="admin-card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {TABS.map((item) => (
              <button key={item.id} type="button" onClick={() => setTab(item.id)} className={cn("rounded-full px-3.5 py-2 text-xs font-semibold transition", tab === item.id ? "bg-ink text-cream" : "bg-paper text-ink-soft hover:bg-cream")}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex h-10 items-center gap-2 rounded-full bg-paper px-3.5 transition-colors focus-within:bg-cream sm:w-64">
              <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reviews…" aria-label="Search reviews" className="min-w-0 flex-1 bg-transparent text-xs font-medium outline-none placeholder:font-normal placeholder:text-muted" />
              {query ? <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-muted hover:text-ink"><X className="h-3.5 w-3.5" /></button> : null}
            </div>
            <div className="flex gap-1.5">
              {["all", "5", "4", "3", "2", "1"].map((value) => (
                <button key={value} type="button" onClick={() => setRating(value)} className={cn("rounded-full px-3 py-2 text-[11px] font-bold transition", rating === value ? "bg-brand text-cream" : "bg-paper text-ink-soft hover:bg-cream")}>
                  {value === "all" ? "All stars" : value}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-4 sm:p-5 xl:grid-cols-2">
          {filtered.length === 0 ? (
            <div className="col-span-full rounded-[24px] bg-paper/60 px-6 py-14 text-center">
              <p className="font-display text-lg font-bold tracking-[-0.02em] text-ink">No reviews match this view</p>
              <p className="mt-1 text-xs text-muted">Try another tab, rating or search.</p>
            </div>
          ) : (
            filtered.map((review) => {
              const hidden = review.status === "hidden";
              return (
                <article key={review.id} className={cn("flex flex-col rounded-[24px] bg-paper/60 p-5", hidden && "opacity-70")}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className={cn("h-3.5 w-3.5", star <= review.rating ? "fill-gold text-gold" : "fill-line text-line")} />
                        ))}
                      </span>
                      <p className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">{formatDate(review.date)} · {productNames[review.productSlug] || review.productSlug}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {review.source === "seed" ? <Pill tone="gray">Seed story</Pill> : hidden ? <Pill tone="amber">Hidden</Pill> : <Pill tone="green">Published</Pill>}
                    </div>
                  </div>
                  <h2 className="mt-2.5 font-display text-[18px] font-bold leading-snug tracking-[-0.025em] text-ink">{review.title}</h2>
                  <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-soft">&ldquo;{review.quote}&rdquo;</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-[10.5px] font-bold text-cream">{initials(review.author)}</span>
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-bold text-ink">{review.author}</p>
                        <p className="truncate text-[10.5px] text-muted">{review.location || "Nigeria"} · <BadgeCheck className="inline h-3 w-3 text-[#4f6b45]" /> Verified</p>
                      </div>
                    </div>
                    {review.source === "customer" ? (
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => setStatus(review, hidden ? "published" : "hidden")} disabled={busyId === review.id} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10.5px] font-bold text-ink transition hover:bg-cream disabled:opacity-50">
                          {busyId === review.id ? <Loader2 className="h-3 w-3 animate-spin" /> : hidden ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {hidden ? "Publish" : "Hide"}
                        </button>
                        <button type="button" onClick={() => removeReview(review)} disabled={busyId === review.id} aria-label={`Delete review by ${review.author}`} className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-[#f9e3e0] hover:text-[#9a2f37] disabled:opacity-50">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10.5px] text-muted/70">Edit in src/lib/reviews.ts</span>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
        <div className="flex items-center justify-between border-t border-line px-5 py-3.5 text-[11px] text-muted sm:px-6">
          <span>Showing {filtered.length} of {reviews.length} reviews</span>
          <span>Hidden reviews stay in the database but leave the storefront</span>
        </div>
      </div>
    </div>
  );
}
