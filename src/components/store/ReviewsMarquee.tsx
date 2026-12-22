"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Pause,
  PenLine,
  Play,
  Quote,
  Star,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import WriteReviewModal, { type ReviewProductOption } from "@/components/store/WriteReviewModal";
import { REVIEW_DISTRIBUTION, REVIEW_SUMMARY } from "@/lib/reviews";
import { cn, formatNaira, initials } from "@/lib/format";
import type { Review } from "@/lib/types";

const CARD_TINTS = ["bg-white", "bg-[#f5e8de]", "bg-white", "bg-brand-soft/70", "bg-white", "bg-[#eef0e3]"];

function Stars({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const cls = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={cn(cls, star <= rating ? "fill-gold text-gold" : "fill-line text-line")} />
      ))}
    </span>
  );
}

function ReviewCard({
  review,
  index,
  product,
}: {
  review: Review;
  index: number;
  product?: ReviewProductOption;
}) {
  return (
    <article
      className={cn(
        "flex w-[292px] shrink-0 flex-col justify-between rounded-[26px] border border-line p-5 sm:w-[352px] sm:rounded-[30px] sm:p-6 lg:w-[380px]",
        CARD_TINTS[index % CARD_TINTS.length],
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <Stars rating={review.rating} size="md" />
          <Quote className="h-7 w-7 rotate-180 text-brand/15" />
        </div>
        <p className="mt-4 text-[13.5px] leading-relaxed text-ink-soft sm:text-sm">&ldquo;{review.quote}&rdquo;</p>
      </div>
      <div className="mt-6">
        <div className="flex items-center justify-between gap-3 border-t border-ink/[0.07] pt-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-xs font-bold text-cream ring-2 ring-white">
              {review.avatar ? (
                <SmartImage src={review.avatar} alt={review.author} fill sizes="40px" className="object-cover" />
              ) : (
                initials(review.author)
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-ink">{review.author}</p>
              <p className="mt-0.5 truncate text-[11px] text-muted">{review.location || "Nigeria"}</p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-semibold text-[#4f6b45]">
            <BadgeCheck className="h-3 w-3" /> Verified
          </span>
        </div>
        {product ? (
          <Link
            href={`/gifts/${product.slug}#reviews`}
            className="mt-3.5 flex items-center gap-2.5 rounded-2xl bg-white/75 p-2 pr-3 ring-1 ring-ink/[0.05] transition hover:bg-white hover:ring-brand/25"
          >
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-cream">
              <SmartImage src={product.image} alt={product.name} fill sizes="36px" className="object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11.5px] font-semibold text-ink">{product.name}</span>
              <span className="block text-[10.5px] text-muted">{formatNaira(product.price)}</span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}

/**
 * Reviews section: rating summary, auto-playing drag-to-scrub marquee and a working
 * review form backed by /api/reviews. New reviews appear immediately.
 */
export default function ReviewsMarquee({
  reviews,
  products,
  compact = false,
}: {
  reviews: Review[];
  products: ReviewProductOption[];
  compact?: boolean;
}) {
  const [liveReviews, setLiveReviews] = useState<Review[]>(reviews);
  const [playing, setPlaying] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const targetRef = useRef(0);
  const widthRef = useRef(0);
  const stepRef = useRef(400);
  const playingRef = useRef(true);
  const hoverRef = useRef(false);
  const dragRef = useRef({ active: false, startX: 0, startTarget: 0, moved: false });

  const productBySlug = new Map(products.map((product) => [product.slug, product]));

  function togglePlaying() {
    setPlaying((current) => {
      const next = !current;
      playingRef.current = next;
      return next;
    });
  }

  // Measure one full set of reviews (for seamless wrapping) and one card step.
  useEffect(() => {
    const measure = () => {
      widthRef.current = setRef.current?.offsetWidth ?? 0;
      const firstCard = setRef.current?.firstElementChild as HTMLElement | null;
      if (firstCard) {
        const styles = window.getComputedStyle(setRef.current as HTMLElement);
        const gap = parseFloat(styles.columnGap || styles.gap || "20") || 20;
        stepRef.current = firstCard.offsetWidth + gap;
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (setRef.current) observer.observe(setRef.current);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [liveReviews.length]);

  // requestAnimationFrame loop: auto-advances the target, eases toward it and wraps seamlessly.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const SPEED = 38;
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const width = widthRef.current;
      if (width > 0) {
        const dragging = dragRef.current.active;
        const auto = playingRef.current && !hoverRef.current && !dragging;
        if (auto) targetRef.current += SPEED * dt;

        if (targetRef.current >= width) {
          targetRef.current -= width;
          offsetRef.current -= width;
        } else if (targetRef.current < 0) {
          targetRef.current += width;
          offsetRef.current += width;
        }

        if (dragging) {
          offsetRef.current = targetRef.current;
        } else {
          const gap = targetRef.current - offsetRef.current;
          if (Math.abs(gap) > width / 2) offsetRef.current += gap > 0 ? width : -width;
          offsetRef.current += (targetRef.current - offsetRef.current) * Math.min(1, dt * 9);
        }

        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${-offsetRef.current.toFixed(2)}px, 0, 0)`;
        }
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const nudge = useCallback((direction: 1 | -1) => {
    const width = widthRef.current;
    if (width <= 0) return;
    let next = targetRef.current + direction * stepRef.current;
    if (next >= width) next -= width;
    if (next < 0) next += width;
    targetRef.current = next;
  }, []);

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    if (target.closest("a, button")) return;
    if (widthRef.current <= 0) return;
    dragRef.current = { active: true, startX: event.clientX, startTarget: targetRef.current, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag.active) return;
    const dx = event.clientX - drag.startX;
    if (Math.abs(dx) > 4) drag.moved = true;
    const width = widthRef.current;
    if (width <= 0) return;
    const raw = drag.startTarget - dx;
    targetRef.current = ((raw % width) + width) % width;
  }
  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // pointer capture may already be released
    }
  }

  return (
    <section id="reviews" className={cn("scroll-mt-28 bg-paper", compact ? "py-14 md:py-20" : "py-16 md:py-24")}>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-10">
        {/* Heading */}
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-brand">Reviews</p>
            <h2 className="mt-2 font-display text-[32px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[42px]">
              Real people.{" "}
              <span className="font-serif-accent font-normal tracking-[-0.015em] text-brand">Real words.</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
              Hundreds of gifts, one standard. Drag the wall of love, pause to read, or add your own review in under a minute.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link href="/reviews" className="btn btn-light !px-5 !py-3.5 text-xs">
              Read all reviews <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button type="button" onClick={() => setModalOpen(true)} className="btn btn-dark !px-5 !py-3.5 text-xs">
              <PenLine className="h-3.5 w-3.5" /> Write a review
            </button>
          </div>
        </div>

        {/* Summary card */}
        <div className="mt-7 flex flex-col gap-6 rounded-[28px] border border-line bg-white/70 p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-10">
          <div className="flex shrink-0 items-center gap-4">
            <p className="font-display text-[54px] font-bold leading-none tracking-[-0.05em] text-ink">{REVIEW_SUMMARY.rating}</p>
            <div>
              <Stars rating={5} size="md" />
              <p className="mt-1.5 text-xs font-semibold text-ink">Rated {REVIEW_SUMMARY.rating} out of 5</p>
              <p className="mt-0.5 text-[11px] text-muted">Based on {REVIEW_SUMMARY.total}+ verified reviews</p>
            </div>
          </div>

          <div className="grid flex-1 gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {REVIEW_DISTRIBUTION.map((row) => (
              <div key={row.stars} className="flex items-center gap-3">
                <span className="flex w-9 shrink-0 items-center gap-1 text-[11px] font-medium text-ink-soft">
                  {row.stars} <Star className="h-3 w-3 fill-gold text-gold" />
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${row.pct}%` }} />
                </span>
                <span className="w-9 shrink-0 text-right text-[11px] tabular-nums text-muted">{row.pct}%</span>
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

        {/* Marquee */}
        <div className="relative mt-8">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-paper to-transparent sm:w-20" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-paper to-transparent sm:w-20" />

          <div
            className="cursor-grab touch-pan-y select-none overflow-hidden py-2 active:cursor-grabbing"
            onMouseEnter={() => {
              hoverRef.current = true;
            }}
            onMouseLeave={() => {
              hoverRef.current = false;
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClickCapture={(event) => {
              if (dragRef.current.moved) {
                event.preventDefault();
                event.stopPropagation();
                dragRef.current.moved = false;
              }
            }}
            aria-roledescription="carousel"
            aria-label="Customer reviews"
          >
            <div ref={trackRef} className="flex w-max will-change-transform">
              {[0, 1, 2].map((copy) => (
                <div
                  key={copy}
                  ref={copy === 0 ? setRef : undefined}
                  className="flex shrink-0 gap-4 pr-4 sm:gap-5 sm:pr-5"
                  aria-hidden={copy > 0 ? true : undefined}
                >
                  {liveReviews.map((review, index) => (
                    <ReviewCard
                      key={`${copy}-${review.id}`}
                      review={review}
                      index={index}
                      product={productBySlug.get(review.productSlug)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlaying}
                aria-label={playing ? "Pause review marquee" : "Play review marquee"}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-xs font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? "Pause" : "Play"}
              </button>
              <p className="hidden text-[11px] text-muted sm:block">
                Hover to pause · drag to explore · {liveReviews.length} recent stories
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => nudge(-1)}
                aria-label="Previous reviews"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-brand hover:bg-brand hover:text-cream active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => nudge(1)}
                aria-label="Next reviews"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-brand hover:bg-brand hover:text-cream active:scale-95"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {modalOpen ? (
        <WriteReviewModal
          open
          onClose={() => setModalOpen(false)}
          products={products}
          onSubmitted={(review) => setLiveReviews((current) => [review, ...current.filter((item) => item.id !== review.id)])}
        />
      ) : null}
    </section>
  );
}
