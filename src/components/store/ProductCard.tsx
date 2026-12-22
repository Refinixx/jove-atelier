"use client";

import Link from "next/link";
import { Heart, Plus, Star } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useStore } from "@/components/providers/StoreProvider";
import { cn, formatNaira } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductCard({
  product,
  priority = false,
  className,
}: {
  product: Product;
  priority?: boolean;
  className?: string;
}) {
  const { addToCart, toggleWishlist, isWishlisted, hydrated, setCartOpen } = useStore();
  const saved = hydrated && isWishlisted(product.slug);
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  function quickAdd(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    addToCart({
      id: `product-${product.id}`,
      kind: "product",
      slug: product.slug,
      name: product.name,
      image: product.image,
      price: product.price,
      meta: product.boxSize,
    });
    setCartOpen(true);
  }

  return (
    <article className={cn("group flex min-w-0 flex-col", className)}>
      <Link
        href={`/gifts/${product.slug}`}
        className="relative block overflow-hidden rounded-[24px] bg-cream sm:rounded-[28px]"
        aria-label={product.name}
      >
        <div className="relative aspect-[4/5] w-full">
          <SmartImage
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.045]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/15 to-transparent md:hidden" />

          {/* Badges */}
          <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5 sm:left-3.5 sm:top-3.5">
            {product.badge ? (
              <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-ink shadow-sm backdrop-blur">
                {product.badge}
              </span>
            ) : null}
            {discount ? (
              <span className="rounded-full bg-sun px-2.5 py-1 text-[10px] font-bold text-brand-deep shadow-sm">
                -{discount}%
              </span>
            ) : null}
          </div>

          {/* Wishlist */}
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              toggleWishlist(product.slug);
            }}
            aria-label={saved ? `Remove ${product.name} from saved gifts` : `Save ${product.name} to your wishlist`}
            aria-pressed={saved}
            className={cn(
              "absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full shadow-sm backdrop-blur transition sm:right-3.5 sm:top-3.5",
              saved ? "bg-white text-brand" : "bg-white/90 text-ink hover:text-brand",
            )}
          >
            <Heart className={cn("h-4 w-4", saved && "fill-brand")} />
          </button>

          {/* Mobile price pill */}
          <span className="absolute bottom-3 left-3 rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-cream shadow-[0_8px_18px_-8px_rgba(111,31,43,0.9)] md:hidden">
            {formatNaira(product.price)}
          </span>

          {/* Quick add */}
          <button
            type="button"
            onClick={quickAdd}
            aria-label={`Add ${product.name} to bag`}
            className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-md transition duration-200 hover:bg-brand hover:text-cream md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
          >
            <Plus className="h-4 w-4" strokeWidth={2.4} />
          </button>
        </div>
      </Link>

      <div className="mt-3 px-0.5 sm:mt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{product.category}</span>
          <span className="hidden shrink-0 text-[10.5px] font-medium text-muted sm:inline">{product.prepTime}</span>
        </div>
        <Link href={`/gifts/${product.slug}`} className="mt-1 block">
          <h3 className="line-clamp-1 text-[14.5px] font-semibold tracking-[-0.015em] text-ink transition group-hover:text-brand sm:text-[15.5px]">
            {product.name}
          </h3>
        </Link>
        <div className="mt-1.5 flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((index) => (
              <Star
                key={index}
                className={cn(
                  "h-3 w-3",
                  index <= Math.round(product.rating) ? "fill-gold text-gold" : "fill-line text-line",
                )}
              />
            ))}
          </div>
          <span className="text-[11px] font-semibold text-ink-soft">{product.rating.toFixed(1)}</span>
          <span className="text-[11px] text-muted">({product.reviewCount})</span>
        </div>
        <div className="mt-2 hidden items-baseline gap-2 md:flex">
          <span className="text-[15px] font-bold tracking-[-0.01em] text-ink">{formatNaira(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price ? (
            <span className="text-xs text-muted line-through">{formatNaira(product.compareAtPrice)}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
