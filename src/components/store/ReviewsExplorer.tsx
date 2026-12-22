"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  ChevronRight,
  PenLine,
  Quote,
  Search,
  Star,
  X,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import SelectMenu from "@/components/ui/SelectMenu";
import WriteReviewModal, { type ReviewProductOption } from "@/components/store/WriteReviewModal";
import { useStore } from "@/components/providers/StoreProvider";
import { REVIEW_DISTRIBUTION, REVIEW_SUMMARY } from "@/lib/reviews";
import { cn, formatDate, formatNaira, initials } from "@/lib/format";
import type { Review } from "@/lib/types";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "highest", label: "Highest rated" },
  { value: "lowest", label: "Lowest rated" },
];

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={cn("h-3.5 w-3.5", star <= Math.round(rating) ? "fill-gold text-gold" : "fill-line text-line", className)} />
      ))}
    </span>
  );
}

export default function ReviewsExplorer({
  initialReviews,
  products,
}: {
  initialReviews: Review[];
  products: ReviewProductOption[];
}) {
  const { showToast } = useStore();
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [modalOpen, setModalOpen] = useState(false);
  const [productFilter, setProductFilter] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [query, setQuery] = useState("");

  const productBySlug = useMemo(() => new Map(products.map((product) => [product.slug, product])), [products]);

  const ratingCounts = useMemo(() => {
    const map = new Map<number, number>();
    for (const review of reviews) map.set(review.rating, (map.get(review.rating) ?? 0) + 1);
    return map;
  }, [reviews]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = reviews.filter((review) => {
      if (productFilter !== "all" && review.productSlug !== productFilter) return false;
      if (ratingFilter !== "all" && review.rating !== Number(ratingFilter)) return false;
      if (needle) {
        const haystack = `${review.author} ${review.title} ${review.quote} ${review.location} ${productBySlug.get(review.productSlug)?.name ?? ""}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === "highest") return b.rating - a.rating || new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sort === "lowest") return a.rating - b.rating || new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sort === "oldest") return new Date(a.date).getTime() - new Date(b.date).getTime();
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [reviews, productFilter, ratingFilter, sort, query, productBySlug]);

  const hasFilters = productFilter !== "all" || ratingFilter !== "all" || query.trim().length > 0;

  function resetFilters() {
    setProductFilter("all");
    setRatingFilter("all");
    setSort("newest");
    setQuery("");
  }

  return (
    <>
      {/* Hero */}
      <section className="px-4 pt-4 sm:px-6 sm:pt-6 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="hero-cream relative isolate overflow-hidden rounded-[32px] border border-line px-6 py-9 sm:rounded-[40px] sm:px-10 sm:py-12 lg:px-14">
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-sun/55 blur-3xl" />
            <div className="bg-dots-dark pointer-events-none absolute right-0 top-0 h-40 w-56 opacity-50" />
            <div className="relative flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-end">
              <div>
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                  <Link href="/" className="transition hover:text-brand">
                    Home
                  </Link>
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-ink-soft">Reviews</span>
                </nav>
                <p className="eyebrow mt-6 text-brand">Reviews &amp; stories</p>
                <h1 className="mt-2.5 font-display text-[40px] font-bold leading-[0.96] tracking-[-0.054em] text-ink sm:text-[54px] lg:text-[62px]">
                  Real people.{" "}
                  <span className="font-serif-accent font-normal leading-[0.92] tracking-[-0.02em] text-brand">Real words.</span>
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                  The notes, the squeals, the &ldquo;it arrived before 4pm&rdquo; messages. Here&apos;s what gifters across Port Harcourt, Nigeria and beyond have to say about Jové Atelier.
                </p>
              </div>
              <button type="button" onClick={() => setModalOpen(true)} className="btn btn-primary shrink-0 !px-6 !py-4">
                <PenLine className="h-4 w-4" /> Write a review
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Summary */}
      <section className="mx-auto mt-6 max-w-[1440px] px-4 sm:px-6 xl:px-10">
        <div className="flex flex-col gap-6 rounded-[28px] border border-line bg-white p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-10">
          <div className="flex shrink-0 items-center gap-4">
            <p className="font-display text-[58px] font-bold leading-none tracking-[-0.05em] text-ink">{REVIEW_SUMMARY.rating}</p>
            <div>
              <Stars rating={5} />
              <p className="mt-1.5 text-xs font-bold text-ink">Rated {REVIEW_SUMMARY.rating} out of 5</p>
              <p className="mt-0.5 text-[11px] text-muted">Based on {REVIEW_SUMMARY.total}+ verified reviews</p>
            </div>
          </div>
          <div className="grid flex-1 gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {REVIEW_DISTRIBUTION.map((row) => (
              <div key={row.stars} className="flex items-center gap-3">
                <span className="flex w-8 shrink-0 items-center gap-1 text-[11px] font-medium text-ink-soft">
                  {row.stars} <Star className="h-3 w-3 fill-gold text-gold" />
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${row.pct}%` }} />
                </span>
                <span className="w-8 shrink-0 text-right text-[11px] tabular-nums text-muted">{row.pct}%</span>
              </div>
            ))}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-4 text-xs lg:flex-col lg:items-start lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <div>
              <p className="font-display text-xl font-bold leading-none tracking-[-0.03em] text-ink">{REVIEW_SUMMARY.recommend}%</p>
              <p className="mt-1 text-[11px] text-muted">would recommend Jové Atelier</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold leading-none tracking-[-0.03em] text-ink">{REVIEW_SUMMARY.delivered}</p>
              <p className="mt-1 text-[11px] text-muted">gifts hand-delivered and counting</p>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews + filters */}
      <section className="mx-auto max-w-[1440px] px-4 pb-16 pt-10 sm:px-6 md:pb-24 xl:px-10">
        <div className="grid gap-7 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-9">
          {/* Filters */}
          <aside>
            <div className="sticky top-28 space-y-5 rounded-[28px] border border-line bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-ink">Find a review</p>
                {hasFilters ? (
                  <button type="button" onClick={resetFilters} className="text-[11px] font-semibold text-brand hover:text-brand-deep">
                    Reset
                  </button>
                ) : null}
              </div>

              <label className="relative flex h-11 items-center rounded-full bg-paper pl-3.5 pr-3 transition focus-within:bg-[#f1e8db]">
                <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search names, gifts…"
                  aria-label="Search reviews"
                  className="min-w-0 flex-1 bg-transparent px-2.5 text-[12.5px] font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted/70"
                />
                {query ? (
                  <button type="button" onClick={() => setQuery("")} aria-label="Clear review search" className="text-muted hover:text-ink">
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </label>

              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.17em] text-muted">Rating</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setRatingFilter("all")}
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-[11.5px] font-semibold transition",
                      ratingFilter === "all" ? "border-brand bg-brand text-cream" : "border-line bg-white text-ink-soft hover:border-brand/40",
                    )}
                  >
                    All ({reviews.length})
                  </button>
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = ratingCounts.get(star) ?? 0;
                    if (count === 0 && ratingFilter !== String(star)) return null;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingFilter(String(star))}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-3 py-2 text-[11.5px] font-semibold transition",
                          ratingFilter === String(star) ? "border-brand bg-brand text-cream" : "border-line bg-white text-ink-soft hover:border-brand/40",
                        )}
                      >
                        {star} <Star className="h-3 w-3 fill-current" /> ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="field-label">Gift reviewed</span>
                <SelectMenu
                  value={productFilter}
                  onChange={setProductFilter}
                  options={[{ value: "all", label: "All gifts" }, ...products.map((product) => ({ value: product.slug, label: product.name }))]}
                  ariaLabel="Filter by gift"
                  variant="field"
                  searchable
                />
              </div>

              <div>
                <span className="field-label">Sort by</span>
                <SelectMenu value={sort} onChange={setSort} options={SORT_OPTIONS} ariaLabel="Sort reviews" variant="field" />
              </div>

              <div className="rounded-[20px] bg-brand-soft/60 p-4">
                <p className="text-xs font-bold text-brand-deep">Received a Jové gift?</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-brand/80">Tell us how it went — it helps the next gifter choose well.</p>
                <button type="button" onClick={() => setModalOpen(true)} className="btn btn-primary mt-3 w-full !py-3 text-xs">
                  <PenLine className="h-3.5 w-3.5" /> Write a review
                </button>
              </div>
            </div>
          </aside>

          {/* List */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-ink-soft">
                Showing <strong className="font-bold text-ink">{filtered.length}</strong> of {reviews.length} recent reviews
              </p>
              {hasFilters ? (
                <button type="button" onClick={resetFilters} className="text-[11.5px] font-semibold text-brand hover:text-brand-deep">
                  Clear filters
                </button>
              ) : null}
            </div>

            {filtered.length > 0 ? (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {filtered.map((review) => {
                  const product = productBySlug.get(review.productSlug);
                  return (
                    <article key={review.id} className="flex flex-col rounded-[26px] border border-line bg-white p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Stars rating={review.rating} />
                          <p className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.12em] text-muted">{formatDate(review.date)}</p>
                        </div>
                        <Quote className="h-6 w-6 rotate-180 text-brand/15" />
                      </div>
                      <h2 className="mt-2.5 font-display text-[19px] font-bold leading-snug tracking-[-0.025em] text-ink">{review.title}</h2>
                      <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-ink-soft">&ldquo;{review.quote}&rdquo;</p>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-[11px] font-bold text-cream">
                            {review.avatar ? (
                              <SmartImage src={review.avatar} alt={review.author} fill sizes="40px" className="object-cover" />
                            ) : (
                              initials(review.author)
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-ink">{review.author}</p>
                            <p className="truncate text-[11px] text-muted">{review.location || "Nigeria"}</p>
                          </div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#eef3e9] px-2.5 py-1 text-[10px] font-semibold text-[#4f6b45]">
                          <BadgeCheck className="h-3 w-3" /> Verified
                        </span>
                      </div>

                      {product ? (
                        <Link
                          href={`/gifts/${product.slug}#reviews`}
                          className="mt-3.5 flex items-center gap-2.5 rounded-2xl bg-paper p-2 pr-3 transition hover:bg-cream"
                        >
                          <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-cream">
                            <SmartImage src={product.image} alt={product.name} fill sizes="36px" className="object-cover" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[11.5px] font-bold text-ink">{product.name}</span>
                            <span className="block text-[10.5px] text-muted">{formatNaira(product.price)}</span>
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted" />
                        </Link>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 flex flex-col items-center rounded-[28px] border border-dashed border-line bg-white px-6 py-14 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Search className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-[24px] font-bold tracking-[-0.04em] text-ink">
                  No reviews match{" "}
                  <span className="font-serif-accent font-normal text-brand">that search.</span>
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">Try a different gift or rating, or be the first to share your experience.</p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <button type="button" onClick={resetFilters} className="btn btn-light !px-5 !py-3.5 text-xs">
                    Clear filters
                  </button>
                  <button type="button" onClick={() => setModalOpen(true)} className="btn btn-primary !px-5 !py-3.5 text-xs">
                    <PenLine className="h-3.5 w-3.5" /> Write a review
                  </button>
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[26px] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <p className="text-sm font-bold text-ink">Ready to write your own story?</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted">Send a gift, then tell us how it landed. Reviews publish within seconds.</p>
              </div>
              <button type="button" onClick={() => setModalOpen(true)} className="btn btn-dark shrink-0 !px-5 !py-3.5 text-xs">
                <PenLine className="h-3.5 w-3.5" /> Share your experience
              </button>
            </div>
          </div>
        </div>
      </section>

      {modalOpen ? (
        <WriteReviewModal
          open
          onClose={() => setModalOpen(false)}
          products={products}
          onSubmitted={(review) => {
            setReviews((current) => [review, ...current.filter((item) => item.id !== review.id)]);
            setProductFilter("all");
            setRatingFilter("all");
            setSort("newest");
            setQuery("");
            showToast("Thank you — your review is live.");
          }}
        />
      ) : null}
    </>
  );
}
