"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Loader2, PenLine, Star, X } from "lucide-react";
import SelectMenu from "@/components/ui/SelectMenu";
import { cn } from "@/lib/format";
import type { Review } from "@/lib/types";

export interface ReviewProductOption {
  id: string;
  name: string;
  slug: string;
  image: string;
  price: number;
}

export default function WriteReviewModal({
  open,
  onClose,
  products,
  initialProductId,
  onSubmitted,
}: {
  open: boolean;
  onClose: () => void;
  products: ReviewProductOption[];
  initialProductId?: string;
  onSubmitted?: (review: Review) => void;
}) {
  const firstProduct = initialProductId || products[0]?.id || "";
  const [productId, setProductId] = useState(firstProduct);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [author, setAuthor] = useState("");
  const [location, setLocation] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);
  const [success, setSuccess] = useState<{ message: string; slug: string; productName: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, busy, onClose]);

  function reset() {
    setProductId(initialProductId || products[0]?.id || "");
    setRating(5);
    setHoverRating(0);
    setAuthor("");
    setLocation("");
    setTitle("");
    setBody("");
    setError(null);
    setBusy(false);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError(null);
    if (!productId) return setError({ text: "Choose the gift you're reviewing.", field: "productId" });
    if (author.trim().length < 2) return setError({ text: "Please add your name.", field: "author" });
    if (title.trim().length < 3) return setError({ text: "Add a short headline for your review.", field: "title" });
    if (body.trim().length < 10) return setError({ text: "Tell us a little more — at least 10 characters.", field: "body" });

    setBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          author: author.trim(),
          location: location.trim(),
          rating,
          title: title.trim(),
          body: body.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
        field?: string;
        review?: Review;
      };
      if (!res.ok || !data.ok || !data.review) {
        setError({ text: data.error || "Could not publish your review. Please try again.", field: data.field });
        setBusy(false);
        return;
      }
      const chosen = products.find((product) => product.id === productId);
      onSubmitted?.(data.review);
      setSuccess({
        message: data.message || "Your review is live.",
        slug: chosen?.slug || productId,
        productName: chosen?.name || "your gift",
      });
    } catch {
      setError({ text: "Could not reach the studio. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Write a review"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className="animate-sheet-up relative flex max-h-[94vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[30px] bg-paper shadow-2xl sm:rounded-[30px]">
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <p className="eyebrow text-brand">Share your experience</p>
            <h3 className="mt-1.5 font-display text-[24px] font-bold leading-none tracking-[-0.035em] text-ink">Write a review</h3>
          </div>
          <button
            type="button"
            onClick={() => !busy && onClose()}
            aria-label="Close review form"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-sm transition hover:bg-cream"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {success ? (
            <div className="flex flex-col items-center py-6 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e7efe4] text-[#3f6b3f]">
                <Check className="h-8 w-8" strokeWidth={2.6} />
              </span>
              <h4 className="mt-4 font-display text-[26px] font-bold leading-[1.05] tracking-[-0.04em] text-ink">
                Thank you —{" "}
                <span className="font-serif-accent font-normal text-brand">it&apos;s live.</span>
              </h4>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{success.message}</p>
              <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
                <Link href={`/gifts/${success.slug}#reviews`} onClick={onClose} className="btn btn-primary !px-5 !py-3.5 text-xs">
                  View it on {success.productName.split(" ").slice(0, 2).join(" ")} <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSuccess(null);
                    reset();
                  }}
                  className="btn btn-light !px-5 !py-3.5 text-xs"
                >
                  Write another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              {error ? (
                <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium leading-relaxed text-rose-700">
                  {error.text}
                </div>
              ) : null}

              <div>
                <span className="field-label">Which gift are you reviewing?</span>
                <SelectMenu
                  value={productId}
                  onChange={setProductId}
                  options={products.map((product) => ({ value: product.id, label: product.name }))}
                  placeholder="Choose a gift"
                  ariaLabel="Gift being reviewed"
                  variant="field"
                  maxMenuWidth={420}
                />
              </div>

              <div>
                <span className="field-label">Your rating</span>
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3">
                  <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        aria-label={`${star} star${star === 1 ? "" : "s"}`}
                        aria-pressed={rating === star}
                        className="rounded-full p-1 transition hover:scale-110 active:scale-95"
                      >
                        <Star className={cn("h-6 w-6 transition", star <= (hoverRating || rating) ? "fill-gold text-gold" : "fill-line text-line")} />
                      </button>
                    ))}
                  </div>
                  <span className="text-xs font-medium text-ink-soft">
                    {["", "Not for me", "Could be better", "Pretty good", "Really liked it", "Absolutely loved it"][hoverRating || rating]}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="field-label">Your name</span>
                  <input
                    value={author}
                    onChange={(event) => setAuthor(event.target.value)}
                    placeholder="e.g. Ada O."
                    maxLength={60}
                    className={cn("field", error?.field === "author" && "field-error")}
                    autoComplete="name"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Where are you gifting from? <span className="font-normal text-muted">(optional)</span></span>
                  <input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="e.g. GRA, Port Harcourt"
                    maxLength={80}
                    className="field"
                  />
                </label>
              </div>

              <label className="block">
                <span className="field-label">Headline</span>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Sum it up in a few words"
                  maxLength={90}
                  className={cn("field", error?.field === "title" && "field-error")}
                />
              </label>

              <label className="block">
                <span className="field-label">Your review</span>
                <textarea
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  rows={4}
                  maxLength={900}
                  placeholder="What did you love? How was the packaging and delivery?"
                  className={cn("field resize-none", error?.field === "body" && "field-error")}
                />
                <span className="mt-1.5 flex items-center justify-between text-[10.5px] text-muted">
                  <span>Published on the gift page right away.</span>
                  <span>{body.length}/900</span>
                </span>
              </label>

              <button type="submit" disabled={busy} className="btn btn-primary h-[50px] w-full text-sm disabled:opacity-65">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenLine className="h-4 w-4" />}
                {busy ? "Publishing…" : "Publish my review"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
