"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  ChevronRight,
  CreditCard,
  Gift,
  Landmark,
  Loader2,
  MapPin,
  PenLine,
  ShoppingBag,
  Truck,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useStore } from "@/components/providers/StoreProvider";
import { SITE } from "@/lib/brand";
import { cn, formatNaira } from "@/lib/format";

const REGIONS = [
  {
    value: "Port Harcourt Metro",
    title: "Port Harcourt Metro",
    note: "Same-day before 12 noon · next-day otherwise",
    fee: "Paid at checkout · ₦3,500",
  },
  {
    value: "Nigeria (outside Rivers)",
    title: "Nationwide",
    note: "2–4 working days to major cities",
    fee: "Paid at checkout · ₦7,500",
  },
  {
    value: "International",
    title: "International",
    note: "We'll quote courier after you order",
    fee: "Quoted separately",
  },
] as const;

const PAYMENT_METHODS = [
  {
    value: "bank-transfer",
    title: "Bank transfer",
    note: "We'll send our official business account details on WhatsApp or email.",
    icon: Landmark,
  },
  {
    value: "payment-link",
    title: "Secure payment link",
    note: "Pay by card or transfer through a secure link we send after confirming your gift.",
    icon: CreditCard,
  },
  {
    value: "invoice",
    title: "Corporate invoice",
    note: "For company orders. We'll confirm billing details and payment terms with you.",
    icon: Building2,
  },
] as const;

interface CheckoutState {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  recipientName: string;
  recipientPhone: string;
  region: string;
  city: string;
  address: string;
  landmark: string;
  date: string;
  deliveryNote: string;
  giftNote: string;
  paymentMethod: string;
}

const INITIAL: CheckoutState = {
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  recipientName: "",
  recipientPhone: "",
  region: "Port Harcourt Metro",
  city: "",
  address: "",
  landmark: "",
  date: "",
  deliveryNote: "",
  giftNote: "",
  paymentMethod: "bank-transfer",
};

function SectionCard({ step, title, text, children }: { step: string; title: string; text: string; children: ReactNode }) {
  return (
    <section className="rounded-[28px] border border-line bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand font-display text-[11px] font-bold text-cream">{step}</span>
        <div>
          <h2 className="font-display text-[20px] font-bold leading-tight tracking-[-0.03em] text-ink">{title}</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-muted">{text}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function CheckoutForm() {
  const router = useRouter();
  const { cart, cartCount, cartSubtotal, hydrated, clearCart } = useStore();
  const [form, setForm] = useState<CheckoutState>(INITIAL);
  const [busy, setBusy] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);

  const today = new Date().toISOString().slice(0, 10);

  // Delivery is paid by the customer at checkout for every order.
  const deliveryFee = form.region === "Port Harcourt Metro" ? SITE.phDeliveryFee : form.region === "Nigeria (outside Rivers)" ? SITE.nationwideDeliveryFee : 0;
  const total = cartSubtotal + deliveryFee;

  function update<K extends keyof CheckoutState>(key: K, value: CheckoutState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) setError(null);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError(null);

    if (form.customerName.trim().length < 2) return setError({ text: "Please add your full name.", field: "customer.name" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.customerEmail.trim())) return setError({ text: "Enter a valid email address.", field: "customer.email" });
    if (form.customerPhone.replace(/[^\d]/g, "").length < 10) return setError({ text: "Enter a valid WhatsApp number for delivery updates.", field: "customer.phone" });
    if (form.recipientName.trim().length < 2) return setError({ text: "Please add the recipient's name.", field: "recipient.name" });
    if (form.recipientPhone.replace(/[^\d]/g, "").length < 10) return setError({ text: "Enter a valid phone number for the recipient.", field: "recipient.phone" });
    if (form.city.trim().length < 2) return setError({ text: "Please add the delivery city or area.", field: "recipient.city" });
    if (form.address.trim().length < 8) return setError({ text: "Please add the full delivery address.", field: "recipient.address" });

    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name: form.customerName, email: form.customerEmail, phone: form.customerPhone },
          recipient: {
            name: form.recipientName,
            phone: form.recipientPhone,
            region: form.region,
            city: form.city,
            address: form.address,
            landmark: form.landmark,
            date: form.date,
            note: form.deliveryNote,
          },
          giftNote: form.giftNote,
          paymentMethod: form.paymentMethod,
          items: cart.map((item) => ({
            id: item.id,
            kind: item.kind,
            name: item.name,
            image: item.image,
            price: item.price,
            quantity: item.quantity,
            meta: item.meta ?? "",
            note: item.note ?? "",
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; reference?: string; error?: string; field?: string };
      if (!res.ok || !data.ok || !data.reference) {
        setError({ text: data.error || "Could not place your gift request. Please try again.", field: data.field });
        setBusy(false);
        return;
      }
      setRedirecting(true);
      clearCart();
      router.push(`/order/${data.reference}`);
    } catch {
      setError({ text: "Could not reach the studio. Check your connection and try again.", field: undefined });
      setBusy(false);
    }
  }

  if (!hydrated) {
    return (
      <section className="mx-auto flex max-w-[1440px] items-center justify-center px-4 py-24 text-sm text-muted sm:px-6 xl:px-10">
        <span className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-line border-t-brand" /> Preparing checkout…
      </section>
    );
  }

  if (redirecting) {
    return (
      <section className="mx-auto flex max-w-[1440px] flex-col items-center justify-center px-4 py-24 text-center sm:px-6 xl:px-10">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
          <Loader2 className="h-7 w-7 animate-spin" />
        </span>
        <h1 className="mt-5 font-display text-[30px] font-bold tracking-[-0.045em] text-ink">Wrapping up your request…</h1>
        <p className="mt-2 text-sm text-muted">Taking you to your confirmation.</p>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 md:pb-24 xl:px-10">
        <div className="flex flex-col items-center rounded-[32px] border border-dashed border-line bg-white px-6 py-16 text-center sm:py-20">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-soft text-brand">
            <ShoppingBag className="h-8 w-8" />
          </span>
          <h1 className="mt-5 max-w-lg font-display text-[30px] font-bold leading-[1.05] tracking-[-0.045em] text-ink sm:text-[36px]">
            There&apos;s nothing to check out{" "}
            <span className="font-serif-accent font-normal text-brand">just yet.</span>
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            Add a gift to your bag first, or build a custom box and we&apos;ll wrap it by hand in Port Harcourt.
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
      </section>
    );
  }

  const inputError = (field: string) => error?.field === field;

  return (
    <section className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 md:pb-24 xl:px-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-muted">
        <Link href="/" className="transition hover:text-brand">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/cart" className="transition hover:text-brand">
          Your bag
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink-soft">Checkout</span>
      </nav>

      <div className="mt-6">
        <p className="eyebrow text-brand">Almost there</p>
        <h1 className="mt-2 font-display text-[36px] font-bold leading-[0.98] tracking-[-0.05em] text-ink sm:text-[46px]">
          Let&apos;s get this gift{" "}
          <span className="font-serif-accent font-normal tracking-[-0.02em] text-brand">on its way.</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          Share the delivery details below. This sends a gift request to our Port Harcourt studio — we&apos;ll confirm availability, delivery and payment with you on WhatsApp before anything is charged.
        </p>
      </div>

      <div className="mt-8 grid gap-7 lg:grid-cols-[1.22fr_0.78fr] lg:gap-9">
        {/* Form */}
        <form id="checkout-form" onSubmit={submit} noValidate className="min-w-0 space-y-4">
          {error ? (
            <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium leading-relaxed text-rose-700">
              {error.text}
            </div>
          ) : null}

          <SectionCard step="01" title="Your details" text="So we know who to update as your gift is wrapped and delivered.">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="field-label">Full name *</span>
                <input
                  value={form.customerName}
                  onChange={(event) => update("customerName", event.target.value)}
                  placeholder="e.g. Adaeze Okonkwo"
                  maxLength={80}
                  autoComplete="name"
                  className={cn("field", inputError("customer.name") && "field-error")}
                />
              </label>
              <label className="block">
                <span className="field-label">Email address *</span>
                <input
                  type="email"
                  value={form.customerEmail}
                  onChange={(event) => update("customerEmail", event.target.value)}
                  placeholder="you@example.com"
                  maxLength={160}
                  autoComplete="email"
                  className={cn("field", inputError("customer.email") && "field-error")}
                />
              </label>
              <label className="block">
                <span className="field-label">Your WhatsApp number *</span>
                <input
                  type="tel"
                  value={form.customerPhone}
                  onChange={(event) => update("customerPhone", event.target.value)}
                  placeholder="+234 800 000 0000"
                  maxLength={30}
                  autoComplete="tel"
                  className={cn("field", inputError("customer.phone") && "field-error")}
                />
              </label>
            </div>
          </SectionCard>

          <SectionCard step="02" title="Who receives the gift?" text="We'll coordinate delivery with them directly. Prices never appear inside the box.">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Recipient&apos;s name *</span>
                <input
                  value={form.recipientName}
                  onChange={(event) => update("recipientName", event.target.value)}
                  placeholder="e.g. Ngozi Kalio"
                  maxLength={80}
                  className={cn("field", inputError("recipient.name") && "field-error")}
                />
              </label>
              <label className="block">
                <span className="field-label">Recipient&apos;s phone number *</span>
                <input
                  type="tel"
                  value={form.recipientPhone}
                  onChange={(event) => update("recipientPhone", event.target.value)}
                  placeholder="+234 800 000 0000"
                  maxLength={30}
                  className={cn("field", inputError("recipient.phone") && "field-error")}
                />
              </label>
            </div>

            <div className="mt-4">
              <span className="field-label">Delivery region *</span>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {REGIONS.map((region) => {
                  const active = form.region === region.value;
                  return (
                    <button
                      key={region.value}
                      type="button"
                      onClick={() => update("region", region.value)}
                      aria-pressed={active}
                      className={cn(
                        "flex flex-col rounded-[20px] border p-3.5 text-left transition",
                        active
                          ? "border-brand bg-brand-soft/45 shadow-[0_0_0_3px_rgba(111,31,43,0.07)]"
                          : "border-line bg-paper/40 hover:border-brand/30 hover:bg-paper",
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-bold text-ink">{region.title}</span>
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2",
                            active ? "border-brand bg-brand text-cream" : "border-line bg-white",
                          )}
                        >
                          {active ? <Check className="h-2.5 w-2.5" strokeWidth={3.5} /> : null}
                        </span>
                      </span>
                      <span className="mt-1.5 text-[10.5px] leading-snug text-muted">{region.note}</span>
                      <span className="mt-2 text-[10.5px] font-bold text-brand">{region.fee}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">{form.region === "Port Harcourt Metro" ? "City / area *" : "City *"}</span>
                <input
                  value={form.city}
                  onChange={(event) => update("city", event.target.value)}
                  placeholder={form.region === "Port Harcourt Metro" ? "e.g. GRA Phase 2, Port Harcourt" : form.region === "International" ? "e.g. London, United Kingdom" : "e.g. Lekki, Lagos"}
                  maxLength={80}
                  className={cn("field", inputError("recipient.city") && "field-error")}
                />
              </label>
              <label className="block">
                <span className="field-label">Preferred delivery date <span className="font-normal text-muted">(optional)</span></span>
                <input
                  type="date"
                  value={form.date}
                  onChange={(event) => update("date", event.target.value)}
                  min={form.region === "Port Harcourt Metro" ? today : undefined}
                  className="field"
                />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="field-label">Full delivery address *</span>
              <textarea
                value={form.address}
                onChange={(event) => update("address", event.target.value)}
                rows={2}
                maxLength={400}
                placeholder="House / flat number, street, estate or office building, area."
                className={cn("field resize-none", inputError("recipient.address") && "field-error")}
              />
            </label>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Landmark <span className="font-normal text-muted">(optional)</span></span>
                <input
                  value={form.landmark}
                  onChange={(event) => update("landmark", event.target.value)}
                  placeholder="e.g. Opposite Ecobank, Trans Amadi"
                  maxLength={160}
                  className="field"
                />
              </label>
              <label className="block">
                <span className="field-label">Delivery notes <span className="font-normal text-muted">(optional)</span></span>
                <input
                  value={form.deliveryNote}
                  onChange={(event) => update("deliveryNote", event.target.value)}
                  placeholder="e.g. Call on arrival, deliver before 3pm"
                  maxLength={200}
                  className="field"
                />
              </label>
            </div>
          </SectionCard>

          <SectionCard step="03" title="The finishing touches" text="A handwritten note is on us. Tell us how you'd like to pay once we confirm your gift.">
            <label className="block">
              <span className="field-label">Handwritten gift note <span className="font-normal text-muted">(optional — we&apos;ll write it by hand)</span></span>
              <textarea
                value={form.giftNote}
                onChange={(event) => update("giftNote", event.target.value.slice(0, 200))}
                rows={3}
                maxLength={200}
                placeholder="e.g. Happy birthday, Ngozi! Wishing you a year as beautiful as you are. — Ada"
                className="field resize-none"
              />
              <span className="mt-1.5 flex items-center justify-between text-[10.5px] text-muted">
                <span>Leave blank if you&apos;d prefer a simple &ldquo;With love from&rdquo; card.</span>
                <span>{form.giftNote.length}/200</span>
              </span>
            </label>

            <div className="mt-5">
              <span className="field-label">How would you like to pay?</span>
              <div className="space-y-2.5">
                {PAYMENT_METHODS.map((method) => {
                  const active = form.paymentMethod === method.value;
                  return (
                    <button
                      key={method.value}
                      type="button"
                      onClick={() => update("paymentMethod", method.value)}
                      aria-pressed={active}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-[20px] border p-4 text-left transition",
                        active ? "border-brand bg-brand-soft/45 shadow-[0_0_0_3px_rgba(111,31,43,0.07)]" : "border-line bg-paper/40 hover:border-brand/30 hover:bg-paper",
                      )}
                    >
                      <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", active ? "bg-brand text-cream" : "bg-white text-ink-soft")}>
                        <method.icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-bold text-ink">{method.title}</span>
                        <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted">{method.note}</span>
                      </span>
                      <span
                        className={cn(
                          "mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2",
                          active ? "border-brand bg-brand text-cream" : "border-line bg-white",
                        )}
                      >
                        {active ? <Check className="h-2.5 w-2.5" strokeWidth={3.5} /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </SectionCard>

          <button type="submit" disabled={busy} className="btn btn-primary h-[54px] w-full text-sm disabled:opacity-65 lg:hidden">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}
            {busy ? "Sending your request…" : `Place gift request · ${formatNaira(total)}`}
          </button>
          <p className="px-2 text-center text-[11px] leading-relaxed text-muted lg:hidden">
            No payment is taken now. We&apos;ll confirm availability, delivery and payment with you on WhatsApp first.
          </p>
        </form>

        {/* Summary */}
        <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[30px] border border-line bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-[23px] font-bold tracking-[-0.035em] text-ink">Your gift request</h2>
              <Link href="/cart" className="text-[11px] font-semibold text-brand transition hover:text-brand-deep">
                Edit bag
              </Link>
            </div>

            <ul className="mt-4 space-y-3">
              {cart.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <span className="relative h-[58px] w-[48px] shrink-0 overflow-hidden rounded-[14px] bg-cream">
                    <SmartImage src={item.image} alt={item.name} fill sizes="60px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="line-clamp-2 text-[12.5px] font-bold leading-snug text-ink">{item.name}</span>
                      <span className="shrink-0 text-[12.5px] font-bold text-ink">{formatNaira(item.price * item.quantity)}</span>
                    </span>
                    <span className="mt-0.5 block text-[10.5px] text-muted">Qty {item.quantity}</span>
                    {item.note ? <span className="mt-0.5 block truncate text-[10.5px] italic text-brand/80">&ldquo;{item.note}&rdquo;</span> : null}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2.5 border-t border-line pt-4 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-soft">Subtotal ({cartCount} {cartCount === 1 ? "item" : "items"})</span>
                <span className="font-bold text-ink">{formatNaira(cartSubtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-soft">Delivery · {form.region}</span>
                <span className="font-bold text-ink">
                  {form.region === "International" ? "Quoted" : deliveryFee === 0 ? "Free" : formatNaira(deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-soft">Gift wrap &amp; handwritten note</span>
                <span className="font-semibold text-brand">Included</span>
              </div>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
              <span className="text-sm font-bold text-ink">{form.region === "International" ? "Estimated total" : "Total"}</span>
              <span className="font-display text-[28px] font-bold leading-none tracking-[-0.04em] text-ink">{formatNaira(total)}</span>
            </div>
            {form.region === "International" ? (
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">International courier is quoted separately once we confirm the destination and parcel size.</p>
            ) : null}

            <button type="submit" form="checkout-form" disabled={busy} className="btn btn-primary mt-5 hidden h-[52px] w-full text-sm disabled:opacity-65 lg:inline-flex">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}
              {busy ? "Sending your request…" : "Place gift request"}
            </button>
            <p className="mt-3 text-center text-[10.5px] leading-relaxed text-muted">
              No payment is taken now. We&apos;ll confirm availability, delivery and payment with you on WhatsApp first.
            </p>
          </div>

          <div className="mt-4 rounded-[26px] border border-line bg-white p-5">
            <ul className="space-y-3">
              {[
                { icon: Truck, title: "Same-day in Port Harcourt", text: "Confirmed and paid before 12 noon WAT, Mon–Sat." },
                { icon: MapPin, title: "Nationwide & international", text: "2–4 working days to major cities; worldwide on request." },
                { icon: PenLine, title: "A proper gift", text: "Tissue, ribbon and your handwritten note tucked inside." },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    <span className="block text-[12px] font-bold text-ink">{item.title}</span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-muted">{item.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-muted">
            <BadgeCheck className="h-3.5 w-3.5 text-brand" /> Your details are only used to fulfil this gift.
          </div>
        </aside>
      </div>
    </section>
  );
}
