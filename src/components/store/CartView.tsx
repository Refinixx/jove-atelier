"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  ChevronRight,
  Gift,
  Minus,
  PenLine,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useStore } from "@/components/providers/StoreProvider";
import { DEFAULT_WHATSAPP_MESSAGE, SITE, whatsappLink } from "@/lib/brand";
import { formatNaira } from "@/lib/format";

export default function CartView() {
  const { cart, cartCount, cartSubtotal, updateQty, removeFromCart, hydrated } = useStore();

  return (
    <section className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 md:pb-24 xl:px-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
        <Link href="/" className="transition hover:text-brand">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink-soft">Your bag</span>
      </nav>

      <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-brand">Your selection</p>
          <h1 className="mt-2 font-display text-[36px] font-bold leading-[0.98] tracking-[-0.05em] text-ink sm:text-[46px]">
            Your bag,{" "}
            <span className="font-serif-accent font-normal tracking-[-0.02em] text-brand">beautifully curated.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            {hydrated && cartCount > 0
              ? `${cartCount} ${cartCount === 1 ? "gift" : "gifts"} ready to be wrapped by hand. Prices never appear inside the box.`
              : "A little luxury for someone you love starts here."}
          </p>
        </div>
        <Link href="/shop" className="btn btn-light !px-5 !py-3.5 text-xs">
          Continue shopping <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {!hydrated ? (
        <div className="mt-8 flex items-center justify-center rounded-[30px] border border-line bg-white px-6 py-20 text-sm text-muted">
          <span className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-line border-t-brand" /> Opening your bag…
        </div>
      ) : cart.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-[32px] border border-dashed border-line bg-white px-6 py-16 text-center sm:py-20">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-soft text-brand">
            <ShoppingBag className="h-8 w-8" />
          </span>
          <h2 className="mt-5 max-w-lg font-display text-[30px] font-bold leading-[1.05] tracking-[-0.045em] text-ink sm:text-[36px]">
            Your bag is waiting for{" "}
            <span className="font-serif-accent font-normal text-brand">something lovely.</span>
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            Start with our most-gifted boxes, or build something completely personal in a few clicks. Every order is wrapped by hand in Port Harcourt.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Link href="/shop" className="btn btn-primary !px-6 !py-4">
              Shop all gifts <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/build-a-box" className="btn btn-light !px-6 !py-4">
              <Gift className="h-4 w-4" /> Build your own box
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-7 lg:grid-cols-[1.25fr_0.75fr] lg:gap-9">
          {/* Items */}
          <div className="min-w-0">
            <div className="rounded-[30px] border border-line bg-white p-4 sm:p-6">
              {/* Delivery note — delivery is paid at checkout */}
              <div className="flex items-start gap-3 rounded-[22px] bg-paper px-4 py-4 text-[12.5px] font-medium leading-snug text-ink-soft sm:px-5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>
                  Delivery is paid at checkout: <strong className="font-bold text-brand">{formatNaira(SITE.phDeliveryFee)}</strong> within Port Harcourt and{" "}
                  <strong className="font-bold text-brand">{formatNaira(SITE.nationwideDeliveryFee)}</strong> nationwide. International delivery is quoted separately.
                </span>
              </div>

              <ul className="mt-3 divide-y divide-line">
                {cart.map((item) => {
                  const href = item.kind === "custom-box" ? "/build-a-box" : `/gifts/${item.slug}`;
                  return (
                    <li key={item.id} className="flex gap-4 py-5 first:pt-4 last:pb-1 sm:gap-5">
                      <Link href={href} className="relative h-[118px] w-[96px] shrink-0 overflow-hidden rounded-[20px] bg-cream sm:h-[132px] sm:w-[108px]">
                        <SmartImage src={item.image} alt={item.name} fill sizes="120px" className="object-cover" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted">
                              {item.kind === "custom-box" ? "Your custom box" : "Curated gift"}
                            </p>
                            <Link href={href} className="mt-0.5 block">
                              <h2 className="font-display text-[17px] font-bold leading-snug tracking-[-0.025em] text-ink transition hover:text-brand sm:text-[19px]">
                                {item.name}
                              </h2>
                            </Link>
                            {item.meta ? <p className="mt-1.5 line-clamp-3 text-[11.5px] leading-relaxed text-muted">{item.meta}</p> : null}
                            {item.note ? (
                              <p className="mt-1.5 inline-flex max-w-full items-start gap-1.5 rounded-xl bg-brand-soft/60 px-2.5 py-1.5 text-[11px] leading-snug text-brand-deep">
                                <PenLine className="mt-0.5 h-3 w-3 shrink-0" />
                                <span className="line-clamp-2 italic">&ldquo;{item.note}&rdquo;</span>
                              </p>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name} from bag`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-brand-soft hover:text-brand"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                          <div className="flex items-center rounded-full border border-line bg-paper p-1">
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition hover:bg-white active:scale-95"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-[13px] font-bold tabular-nums text-ink">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, item.quantity + 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition hover:bg-white active:scale-95"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-[15px] font-bold tracking-[-0.01em] text-ink">{formatNaira(item.price * item.quantity)}</p>
                            {item.quantity > 1 ? <p className="mt-0.5 text-[10.5px] text-muted">{formatNaira(item.price)} each</p> : null}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-[22px] border border-line bg-white p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <PenLine className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[12px] font-bold text-ink">Handwritten note included</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">Add your message at checkout or in the personalisation box on any gift.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-[22px] border border-line bg-white p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Gift className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[12px] font-bold text-ink">Wrapped by hand in PH</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">Tissue, satin ribbon and a box that feels like a proper present.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Summary */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[30px] border border-line bg-white p-5 sm:p-6">
              <h2 className="font-display text-[24px] font-bold tracking-[-0.035em] text-ink">Order summary</h2>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-soft">Subtotal ({cartCount} {cartCount === 1 ? "item" : "items"})</span>
                  <span className="font-bold text-ink">{formatNaira(cartSubtotal)}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-soft">Delivery</span>
                  <span className="text-right text-[12.5px] font-semibold text-ink-soft">Paid at checkout</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-soft">Gift wrap &amp; note</span>
                  <span className="font-semibold text-brand">Included</span>
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
                <span className="text-sm font-bold text-ink">Total</span>
                <span className="font-display text-[28px] font-bold leading-none tracking-[-0.04em] text-ink">{formatNaira(cartSubtotal)}</span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                Port Harcourt metro delivery is {formatNaira(SITE.phDeliveryFee)} · Nationwide is {formatNaira(SITE.nationwideDeliveryFee)}. Your delivery fee is added to the total at checkout.
              </p>

              <Link href="/checkout" className="btn btn-primary mt-5 h-[52px] w-full text-sm">
                Proceed to checkout <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10.5px] font-medium text-muted">
                <BadgeCheck className="h-3.5 w-3.5 text-brand" /> No payment taken now — we confirm every detail with you first.
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-line pt-4">
                {[
                  { icon: Truck, text: "Same-day in Port Harcourt before 12 noon" },
                  { icon: PenLine, text: "Complimentary handwritten gift note" },
                  { icon: BadgeCheck, text: "Real person on WhatsApp if you need a hand" },
                ].map((item) => (
                  <li key={item.text} className="flex items-start gap-2.5 text-[11.5px] leading-relaxed text-ink-soft">
                    <item.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="brand-promo mt-4 rounded-[26px] p-5 text-cream">
              <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-sun">Need a hand?</p>
              <p className="mt-2 font-serif text-[22px] font-medium italic leading-tight">We&apos;re real people. Ask us anything.</p>
              <p className="mt-2 text-[12px] leading-relaxed text-cream/75">
                Want to add a gift, change a note or send to more than one address? Message us before checking out.
              </p>
              <a
                href={whatsappLink(`Hello Jové Atelier! I need a little help with my bag (${cartCount} ${cartCount === 1 ? "item" : "items"}). ${DEFAULT_WHATSAPP_MESSAGE}`)}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-sun transition hover:text-white"
              >
                Chat on WhatsApp <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
