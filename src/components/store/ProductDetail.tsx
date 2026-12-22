"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Gift,
  Heart,
  MapPin,
  Minus,
  PenLine,
  Plus,
  ShoppingBag,
  Star,
  Truck,
  X,
  ZoomIn,
} from "lucide-react";
import ProductCard from "@/components/store/ProductCard";
import SmartImage from "@/components/SmartImage";
import WriteReviewModal, { type ReviewProductOption } from "@/components/store/WriteReviewModal";
import { useStore } from "@/components/providers/StoreProvider";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from "@/lib/brand";
import { cn, formatDate, formatNaira, initials } from "@/lib/format";
import type { Product, Review } from "@/lib/types";

const NAME_ON_CARD_PRICE = 2500;

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={cn("h-3.5 w-3.5", star <= Math.round(rating) ? "fill-gold text-gold" : "fill-line text-line", className)} />
      ))}
    </span>
  );
}

export default function ProductDetail({
  product,
  related,
  reviews: initialReviews,
  products,
}: {
  product: Product;
  related: Product[];
  reviews: Review[];
  products: ReviewProductOption[];
}) {
  const { addToCart, toggleWishlist, isWishlisted, hydrated, setCartOpen, showToast } = useStore();

  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [personalise, setPersonalise] = useState(false);
  const [nameOnCard, setNameOnCard] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [localReviews, setLocalReviews] = useState<Review[]>(initialReviews);

  useEffect(() => {
    if (!lightboxOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxOpen(false);
      if (event.key === "ArrowRight") setActiveImage((index) => (index + 1) % product.gallery.length);
      if (event.key === "ArrowLeft") setActiveImage((index) => (index - 1 + product.gallery.length) % product.gallery.length);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, product.gallery.length]);

  const saved = hydrated && isWishlisted(product.slug);
  const unitPrice = product.price + (personalise ? NAME_ON_CARD_PRICE : 0);
  const total = unitPrice * qty;
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  const galleryLabels = useMemo(
    () => [product.name, "Hand-wrapped by our atelier", "Inside the Jové Atelier studio"],
    [product.name],
  );

  function addToBag() {
    if (personalise && nameOnCard.trim().length < 2) {
      showToast("Add the name or initials for the card, or switch personalisation off.", "error");
      return;
    }
    const namePart = personalise ? nameOnCard.trim() : "";
    const id = namePart ? `product-${product.id}-named-${namePart.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : `product-${product.id}`;
    addToCart(
      {
        id,
        kind: "product",
        slug: product.slug,
        name: product.name,
        image: product.image,
        price: unitPrice,
        meta: `${product.boxSize}${namePart ? ` · Name on card: ${namePart}` : ""}`,
        note: note.trim() || undefined,
      },
      qty,
    );
    setCartOpen(true);
  }

  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 xl:px-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-muted">
          <Link href="/" className="transition hover:text-brand">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/shop" className="transition hover:text-brand">
            All gifts
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-ink-soft">{product.name}</span>
        </nav>

        <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12 xl:gap-16">
          {/* ============================== GALLERY ============================== */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Open larger image of ${product.name}`}
              className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[30px] bg-cream text-left sm:rounded-[36px]"
            >
              <SmartImage
                src={product.gallery[activeImage]}
                alt={galleryLabels[activeImage] || product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition duration-700 ease-out group-hover:scale-[1.025]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1c120f]/35 to-transparent" />

              <div className="absolute left-3.5 top-3.5 flex flex-col items-start gap-1.5 sm:left-5 sm:top-5">
                {product.badge ? (
                  <span className="rounded-full bg-white/95 px-3 py-1.5 text-[10.5px] font-bold text-ink shadow-sm backdrop-blur">
                    {product.badge}
                  </span>
                ) : null}
                {discount ? (
                  <span className="rounded-full bg-sun px-3 py-1.5 text-[10.5px] font-bold text-brand-deep shadow-sm">Save {discount}%</span>
                ) : null}
              </div>

              <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-cream/95 px-3.5 py-2 text-[11px] font-bold text-brand-deep shadow-sm backdrop-blur">
                <Gift className="h-3.5 w-3.5 text-brand" /> Hand-wrapped in Port Harcourt
              </span>
              <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition group-hover:bg-brand group-hover:text-cream">
                <ZoomIn className="h-4 w-4" />
              </span>
            </button>

            <div className="mt-3.5 grid grid-cols-3 gap-3">
              {product.gallery.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`View image ${index + 1}: ${galleryLabels[index] ?? product.name}`}
                  aria-pressed={activeImage === index}
                  className={cn(
                    "relative aspect-[4/3] overflow-hidden rounded-[18px] border-2 bg-cream transition sm:rounded-[22px]",
                    activeImage === index ? "border-brand" : "border-transparent opacity-75 hover:opacity-100",
                  )}
                >
                  <SmartImage src={image} alt={galleryLabels[index] ?? product.name} fill sizes="160px" className="object-cover" />
                </button>
              ))}
            </div>

            <div className="mt-4 hidden items-center gap-3 rounded-[22px] bg-white px-4 py-3.5 lg:flex">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Heart className="h-4 w-4" />
              </span>
              <p className="text-[12px] leading-relaxed text-ink-soft">
                <strong className="font-bold text-ink">Not sure it&apos;s the one?</strong> Send us a WhatsApp message — we&apos;ll help you choose in minutes.
              </p>
            </div>
          </div>

          {/* ============================== INFO ============================== */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow text-brand">{product.category}</span>
              <span className="h-1 w-1 rounded-full bg-muted/50" />
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#4f6b45]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5f8a52]" /> In stock · {product.prepTime}
              </span>
            </div>

            <h1 className="mt-3 font-display text-[36px] font-bold leading-[0.98] tracking-[-0.05em] text-ink sm:text-[44px] xl:text-[50px]">
              {product.name}
            </h1>
            <p className="mt-2.5 font-serif text-[23px] font-medium italic leading-snug text-brand sm:text-[26px]">{product.tagline}</p>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <Stars rating={product.rating} />
              <span className="text-[13px] font-bold text-ink">{product.rating.toFixed(1)}</span>
              <a href="#reviews" className="text-[12.5px] font-medium text-muted underline-offset-4 transition hover:text-brand hover:underline">
                {product.reviewCount} reviews
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-end gap-3">
              <span className="font-display text-[32px] font-bold leading-none tracking-[-0.045em] text-ink sm:text-[36px]">{formatNaira(product.price)}</span>
              {product.compareAtPrice && product.compareAtPrice > product.price ? (
                <>
                  <span className="pb-0.5 text-base text-muted line-through">{formatNaira(product.compareAtPrice)}</span>
                  <span className="mb-0.5 rounded-full bg-brand-soft px-2.5 py-1 text-[10.5px] font-bold text-brand">
                    Save {formatNaira(product.compareAtPrice - product.price)}
                  </span>
                </>
              ) : null}
            </div>

            <p className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">{product.shortDescription}</p>

            {/* What's inside */}
            <div className="mt-6 rounded-[26px] border border-line bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-[17px] font-bold tracking-[-0.025em] text-ink">
                  <Gift className="h-4 w-4 text-brand" /> What&apos;s inside
                </h2>
                <span className="text-[10.5px] font-medium text-muted">{product.boxSize}</span>
              </div>
              <ul className="mt-4 grid gap-x-5 gap-y-2.5 sm:grid-cols-2">
                {product.contents.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[12.5px] leading-snug text-ink-soft">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" strokeWidth={2.6} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Personalisation */}
            <div className="mt-4 rounded-[26px] border border-line bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-[17px] font-bold tracking-[-0.025em] text-ink">
                  <PenLine className="h-4 w-4 text-brand" /> Make it personal
                </h2>
                <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-bold text-brand">Note is complimentary</span>
              </div>

              <label className="mt-4 block">
                <span className="field-label">Handwritten gift note <span className="font-normal text-muted">(optional)</span></span>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value.slice(0, 180))}
                  rows={3}
                  maxLength={180}
                  placeholder="e.g. Happy birthday, Ada! Wishing you a year as lovely as you are."
                  className="field resize-none"
                />
                <span className="mt-1.5 flex items-center justify-between text-[10.5px] text-muted">
                  <span>We&apos;ll write this by hand on a Jové card.</span>
                  <span>{note.length}/180</span>
                </span>
              </label>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3">
                <div>
                  <p className="text-[12.5px] font-bold text-ink">Add their name or initials to the card</p>
                  <p className="mt-0.5 text-[11px] text-muted">Hand-lettered by our studio · +{formatNaira(NAME_ON_CARD_PRICE)}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={personalise}
                  aria-label="Add a name or initials to the card"
                  onClick={() => setPersonalise((value) => !value)}
                  className={cn(
                    "relative h-7 w-12 shrink-0 rounded-full p-1 transition-colors duration-300",
                    personalise ? "bg-brand" : "bg-line",
                  )}
                >
                  <span
                    className={cn(
                      "block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300",
                      personalise ? "translate-x-5" : "translate-x-0",
                    )}
                  />
                </button>
              </div>

              {personalise ? (
                <label className="mt-3 block">
                  <span className="field-label">Name or initials for the card</span>
                  <input
                    value={nameOnCard}
                    onChange={(event) => setNameOnCard(event.target.value.slice(0, 24))}
                    maxLength={24}
                    placeholder="e.g. Adaeze O. or A.O."
                    className="field"
                  />
                </label>
              ) : null}
            </div>

            {/* Quantity + add */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <div className="order-1 flex h-[52px] shrink-0 items-center rounded-full border border-line bg-white p-1">
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.max(1, value - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-cream active:scale-95"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-7 text-center text-sm font-bold tabular-nums text-ink">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.min(50, value + 1))}
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-cream active:scale-95"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button type="button" onClick={addToBag} className="btn btn-primary order-3 h-[52px] w-full flex-1 !px-5 text-sm sm:order-2 sm:w-auto">
                <ShoppingBag className="h-4 w-4" /> Add to bag · {formatNaira(total)}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.slug)}
                aria-label={saved ? "Remove from saved gifts" : "Save to wishlist"}
                aria-pressed={saved}
                className={cn(
                  "order-2 ml-auto flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border transition active:scale-95 sm:order-3 sm:ml-0",
                  saved ? "border-brand bg-brand-soft text-brand" : "border-line bg-white text-ink hover:border-brand/40 hover:text-brand",
                )}
              >
                <Heart className={cn("h-[18px] w-[18px]", saved && "fill-brand")} />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11.5px] text-muted">
              <span>Port Harcourt delivery from ₦3,500 — calculated at checkout.</span>
              <a
                href={whatsappLink(`Hello Jové Atelier! I have a question about ${product.name}. ${DEFAULT_WHATSAPP_MESSAGE}`)}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 font-bold text-brand transition hover:text-brand-deep"
              >
                Need it urgently? WhatsApp us <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Delivery promises */}
            <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
              {[
                { icon: Truck, title: "Same-day in PH", text: "Order before 12 noon WAT, Mon–Sat." },
                { icon: MapPin, title: "Nationwide", text: "2–4 working days to major cities." },
                { icon: BadgeCheck, title: "Made right", text: "Damaged? Tell us in 24 hrs — we'll fix it." },
              ].map((item) => (
                <div key={item.title} className="rounded-[20px] border border-line bg-white px-3.5 py-3">
                  <item.icon className="h-4 w-4 text-brand" />
                  <p className="mt-2 text-[11.5px] font-bold text-ink">{item.title}</p>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-muted">{item.text}</p>
                </div>
              ))}
            </div>

            {/* About this gift */}
            <div className="mt-6 space-y-3 border-t border-line pt-6">
              <h2 className="font-display text-[17px] font-bold tracking-[-0.025em] text-ink">About this gift</h2>
              {product.description.map((paragraph) => (
                <p key={paragraph.slice(0, 32)} className="text-[13.5px] leading-relaxed text-ink-soft">
                  {paragraph}
                </p>
              ))}
              {product.careNote ? (
                <p className="rounded-2xl bg-brand-soft/50 px-4 py-3 text-[12px] leading-relaxed text-brand-deep">
                  <strong className="font-bold">Care note:</strong> {product.careNote}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* ============================== REVIEWS ============================== */}
      <section id="reviews" className="mt-16 scroll-mt-28 bg-white py-16 md:mt-24 md:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-10">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-brand">Customer reviews</p>
              <h2 className="mt-2 font-display text-[30px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[38px]">
                Loved,{" "}
                <span className="font-serif-accent font-normal tracking-[-0.015em] text-brand">in their words.</span>
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <Stars rating={product.rating} />
                <span className="text-[13px] font-bold text-ink">{product.rating.toFixed(1)} out of 5</span>
                <span className="text-[12px] text-muted">Based on {Math.max(product.reviewCount, localReviews.length)}+ verified reviews</span>
              </div>
            </div>
            <button type="button" onClick={() => setReviewOpen(true)} className="btn btn-dark !px-5 !py-3.5 text-xs">
              <PenLine className="h-3.5 w-3.5" /> Write a review
            </button>
          </div>

          {localReviews.length > 0 ? (
            <div className="mt-7 grid gap-4 md:grid-cols-2">
              {localReviews.slice(0, 8).map((review) => (
                <article key={review.id} className="flex flex-col rounded-[26px] border border-line bg-paper p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <Stars rating={review.rating} />
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#4f6b45]">
                      <BadgeCheck className="h-3 w-3" /> Verified buyer
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-[18px] font-bold leading-snug tracking-[-0.025em] text-ink">{review.title}</h3>
                  <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-ink-soft">&ldquo;{review.quote}&rdquo;</p>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-[10.5px] font-bold text-cream">
                        {review.avatar ? (
                          <SmartImage src={review.avatar} alt={review.author} fill sizes="36px" className="object-cover" />
                        ) : (
                          initials(review.author)
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-bold text-ink">{review.author}</p>
                        <p className="truncate text-[11px] text-muted">{review.location || "Nigeria"}</p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[10.5px] text-muted">{formatDate(review.date)}</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-7 flex flex-col items-center rounded-[28px] border border-dashed border-line bg-paper px-6 py-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Star className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-[24px] font-bold tracking-[-0.04em] text-ink">
                Be the first to review{" "}
                <span className="font-serif-accent font-normal text-brand">this gift.</span>
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                Received this box or sent it to someone special? Tell us how it went — it helps the next gifter choose well.
              </p>
              <button type="button" onClick={() => setReviewOpen(true)} className="btn btn-primary mt-5 !px-5 !py-3.5 text-xs">
                <PenLine className="h-3.5 w-3.5" /> Write the first review
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ============================== RELATED ============================== */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-20 xl:px-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-brand">Keep exploring</p>
            <h2 className="mt-2 font-display text-[30px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[38px]">
              You may also{" "}
              <span className="font-serif-accent font-normal tracking-[-0.015em] text-brand">love.</span>
            </h2>
          </div>
          <Link href="/shop" className="btn btn-light !px-5 !py-3.5 text-xs">
            Shop all gifts <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      {/* Lightbox */}
      {lightboxOpen ? (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-ink/90 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} image viewer`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLightboxOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-cream text-ink shadow-card transition hover:bg-white sm:right-6 sm:top-6"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="relative aspect-[4/5] max-h-[88vh] w-full max-w-[560px] overflow-hidden rounded-[28px] bg-cream">
            <SmartImage src={product.gallery[activeImage]} alt={galleryLabels[activeImage] || product.name} fill sizes="90vw" className="object-cover" />
          </div>
          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink/60 p-1.5 backdrop-blur">
            {product.gallery.map((image, index) => (
              <button
                key={`${image}-dot-${index}`}
                type="button"
                onClick={() => setActiveImage(index)}
                aria-label={`Show image ${index + 1}`}
                className={cn("h-2.5 rounded-full transition-all", activeImage === index ? "w-7 bg-sun" : "w-2.5 bg-white/45 hover:bg-white/75")}
              />
            ))}
          </div>
        </div>
      ) : null}

      {reviewOpen ? (
        <WriteReviewModal
          open
          onClose={() => setReviewOpen(false)}
          products={products}
          initialProductId={product.id}
          onSubmitted={(review) => setLocalReviews((current) => [review, ...current.filter((item) => item.id !== review.id)])}
        />
      ) : null}
    </>
  );
}
