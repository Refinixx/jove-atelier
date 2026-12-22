"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, Gift, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useStore } from "@/components/providers/StoreProvider";
import { SITE } from "@/lib/brand";
import { formatNaira } from "@/lib/format";

export default function CartDrawer() {
  const { cart, cartCount, cartSubtotal, cartOpen, setCartOpen, updateQty, removeFromCart, hydrated } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[110]" role="dialog" aria-modal="true" aria-label="Your bag">
      <button
        type="button"
        aria-label="Close bag"
        onClick={() => setCartOpen(false)}
        className="absolute inset-0 cursor-default bg-ink/55 backdrop-blur-sm"
      />
      <aside className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-paper shadow-[-24px_0_70px_-30px_rgba(36,23,21,0.5)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <p className="eyebrow text-brand">Your selection</p>
            <h2 className="mt-1 font-display text-[23px] font-bold leading-none tracking-[-0.04em] text-ink">
              Your bag {hydrated && cartCount > 0 ? <span className="text-brand">({cartCount})</span> : null}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-sm transition hover:bg-cream active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-soft text-brand">
              <ShoppingBag className="h-8 w-8" />
            </span>
            <h3 className="mt-5 font-display text-[26px] font-bold leading-tight tracking-[-0.04em] text-ink">
              Your bag is waiting for{" "}
              <span className="font-serif-accent font-normal text-brand">something lovely.</span>
            </h3>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              Start with our most-gifted boxes, or build something completely personal in a few clicks.
            </p>
            <div className="mt-6 flex w-full max-w-xs flex-col gap-2.5">
              <Link href="/shop" onClick={() => setCartOpen(false)} className="btn btn-primary w-full">
                Shop all gifts <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/build-a-box" onClick={() => setCartOpen(false)} className="btn btn-light w-full">
                <Gift className="h-4 w-4" /> Build your own box
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Delivery note — delivery is paid at checkout */}
            <div className="flex items-start gap-2 border-b border-line bg-white/70 px-5 py-3.5 text-[12px] font-medium leading-snug text-ink-soft sm:px-6">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span>
                Delivery is paid at checkout: <strong className="font-semibold text-brand">{formatNaira(SITE.phDeliveryFee)}</strong> in Port Harcourt,{" "}
                <strong className="font-semibold text-brand">{formatNaira(SITE.nationwideDeliveryFee)}</strong> nationwide.
              </span>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
              <ul className="space-y-3.5">
                {cart.map((item) => (
                  <li key={item.id} className="flex gap-3.5 rounded-[22px] border border-line bg-white p-3">
                    <Link
                      href={item.kind === "custom-box" ? "/build-a-box" : `/gifts/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="relative h-[92px] w-[78px] shrink-0 overflow-hidden rounded-[16px] bg-cream"
                    >
                      <SmartImage src={item.image} alt={item.name} fill sizes="100px" className="object-cover" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                            {item.kind === "custom-box" ? "Custom box" : "Gift"}
                          </p>
                          <Link
                            href={item.kind === "custom-box" ? "/build-a-box" : `/gifts/${item.slug}`}
                            onClick={() => setCartOpen(false)}
                            className="mt-0.5 block truncate text-[13.5px] font-semibold text-ink transition hover:text-brand"
                          >
                            {item.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name} from bag`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-brand-soft hover:text-brand"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {item.meta ? <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">{item.meta}</p> : null}
                      {item.note ? (
                        <p className="mt-1 line-clamp-1 text-[11px] italic text-brand/80">&ldquo;{item.note}&rdquo;</p>
                      ) : null}
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="flex items-center rounded-full border border-line bg-paper p-0.5">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity - 1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-ink transition hover:bg-white active:scale-95"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums text-ink">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity + 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-ink transition hover:bg-white active:scale-95"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-[13.5px] font-bold text-ink">{formatNaira(item.price * item.quantity)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-center gap-2.5 rounded-2xl bg-brand-soft/60 px-4 py-3 text-[11.5px] leading-relaxed text-brand-deep">
                <Gift className="h-4 w-4 shrink-0" />
                <span>Every gift includes complimentary hand-wrapping and a handwritten note. Prices never appear inside the box.</span>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-line bg-white/80 px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-4 sm:px-6">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium text-ink-soft">Subtotal</span>
                <span className="font-display text-[24px] font-bold leading-none tracking-[-0.04em] text-ink">{formatNaira(cartSubtotal)}</span>
              </div>
              <p className="mt-1.5 text-[11.5px] text-muted">Delivery is added at your chosen address at checkout — {formatNaira(SITE.phDeliveryFee)} in Port Harcourt, {formatNaira(SITE.nationwideDeliveryFee)} nationwide.</p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Link href="/cart" onClick={() => setCartOpen(false)} className="btn btn-light w-full !px-4">
                  View bag
                </Link>
                <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn btn-primary w-full !px-4">
                  Checkout <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="mt-2.5 w-full py-1.5 text-center text-xs font-semibold text-muted transition hover:text-brand"
              >
                Continue shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
