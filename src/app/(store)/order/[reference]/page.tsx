import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Clock,
  CreditCard,
  Gift,
  Landmark,
  MapPin,
  MessageCircle,
  PenLine,
  Truck,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { DEFAULT_WHATSAPP_MESSAGE, SITE, mailtoLink, whatsappLink } from "@/lib/brand";
import { getOrder } from "@/lib/db";
import { cn, formatDate, formatNaira } from "@/lib/format";
import type { StoredOrder } from "@/lib/types";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ reference: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { reference } = await params;
  return {
    title: `Gift request ${reference}`,
    robots: { index: false, follow: false },
  };
}

const PAYMENT_COPY: Record<string, { title: string; text: string; icon: typeof Landmark }> = {
  "bank-transfer": {
    title: "Bank transfer",
    text: "We'll send our official business account details on WhatsApp or email along with your order summary. Please don't send money to any account until you've confirmed it with our team.",
    icon: Landmark,
  },
  "payment-link": {
    title: "Secure payment link",
    text: "Once we confirm stock and delivery, we'll send a secure payment link on WhatsApp or email. You can pay by card or transfer through the link.",
    icon: CreditCard,
  },
  invoice: {
    title: "Corporate invoice",
    text: "We'll confirm your billing details and send a proforma invoice in your company's name. Production begins once payment is confirmed.",
    icon: BadgeCheck,
  },
};

const TIMELINE = [
  { label: "Request received", note: "We have your gift brief" },
  { label: "Confirmed & payment", note: "We confirm details and take payment" },
  { label: "Hand-wrapped", note: "Your gift is packed in our studio" },
  { label: "Delivered", note: "We send your delivery confirmation" },
];

function OrderNotFound({ reference }: { reference: string }) {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 xl:px-10">
      <div className="mx-auto flex max-w-2xl flex-col items-center rounded-[32px] border border-line bg-white px-6 py-14 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
          <Gift className="h-7 w-7" />
        </span>
        <p className="eyebrow mt-5 text-brand">Order lookup</p>
        <h1 className="mt-2 font-display text-[32px] font-bold leading-[1.03] tracking-[-0.045em] text-ink">
          We couldn&apos;t find{" "}
          <span className="font-serif-accent font-normal text-brand">that reference.</span>
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          Double-check the reference <strong className="font-semibold text-ink">{reference}</strong>, or message us on WhatsApp with the name used to place the order and we&apos;ll pull it up for you.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <a
            href={whatsappLink(`Hello Jové Atelier! I'm looking for my gift request. My reference is ${reference}. ${DEFAULT_WHATSAPP_MESSAGE}`)}
            target="_blank"
            rel="noreferrer noopener"
            className="btn btn-primary !px-5 !py-3.5 text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5" /> Ask on WhatsApp
          </a>
          <Link href="/" className="btn btn-light !px-5 !py-3.5 text-xs">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}

export default async function OrderPage({ params }: Params) {
  const { reference } = await params;
  let order: StoredOrder | null = null;
  try {
    order = getOrder(reference);
  } catch (error) {
    console.error("[order:get]", error);
  }
  if (!order) return <OrderNotFound reference={reference} />;

  const payment = PAYMENT_COPY[order.paymentMethod] ?? PAYMENT_COPY["bank-transfer"];
  const PaymentIcon = payment.icon;
  const firstName = order.customer.name.split(" ")[0];
  const whatsappMessage = `Hello Jové Atelier! I'd like to complete my gift request ${order.reference} (${formatNaira(order.total)}). ${DEFAULT_WHATSAPP_MESSAGE}`;

  return (
    <section className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 md:pb-24 xl:px-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-muted">
        <Link href="/" className="transition hover:text-brand">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink-soft">Gift request {order.reference}</span>
      </nav>

      {/* Hero */}
      <div className="hero-cream relative mt-5 overflow-hidden rounded-[32px] border border-line p-6 sm:rounded-[40px] sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-sun/50 blur-3xl" />
        <div className="relative flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#e7efe4] text-[#3f6b3f] shadow-sm sm:h-16 sm:w-16">
              <Check className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={2.6} />
            </span>
            <div>
              <p className="eyebrow text-brand">Gift request received</p>
              <h1 className="mt-2 font-display text-[32px] font-bold leading-[1.0] tracking-[-0.05em] text-ink sm:text-[42px]">
                Thank you, {firstName}.{" "}
                <span className="font-serif-accent font-normal text-brand">Your gift is in good hands.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
                We&apos;ve sent a copy to <strong className="font-semibold text-ink">{order.customer.email}</strong>. Our gifting concierge will message you on WhatsApp within 30 minutes during studio hours to confirm availability, delivery and payment — before anything is charged.
              </p>
            </div>
          </div>
          <div className="w-full shrink-0 rounded-[24px] border border-line bg-white/85 p-5 backdrop-blur lg:w-[250px]">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Your reference</p>
            <p className="mt-1.5 font-display text-[22px] font-bold tracking-[-0.02em] text-brand">{order.reference}</p>
            <p className="mt-2 text-[11px] text-muted">Placed {formatDate(order.createdAt, { hour: "numeric", minute: "2-digit" })}</p>
            <div className="mt-4 flex items-center gap-2 rounded-full bg-brand-soft px-3 py-2 text-[11px] font-semibold text-brand">
              <Clock className="h-3.5 w-3.5" /> {SITE.hours}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-7 lg:grid-cols-[1.22fr_0.78fr] lg:gap-9">
        {/* Left */}
        <div className="min-w-0 space-y-4">
          {/* Items */}
          <div className="rounded-[30px] border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[22px] font-bold tracking-[-0.035em] text-ink">Your gifts</h2>
              <span className="rounded-full bg-paper px-3 py-1.5 text-[11px] font-semibold text-muted">
                {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
              </span>
            </div>

            <ul className="mt-4 divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4 first:pt-0">
                  <span className="relative h-[92px] w-[74px] shrink-0 overflow-hidden rounded-[18px] bg-cream">
                    <SmartImage src={item.image} alt={item.name} fill sizes="90px" className="object-cover" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{item.kind === "custom-box" ? "Custom box" : "Curated gift"}</p>
                        <h3 className="mt-0.5 font-display text-[17px] font-bold leading-snug tracking-[-0.025em] text-ink">{item.name}</h3>
                      </div>
                      <span className="shrink-0 text-[14px] font-bold text-ink">{formatNaira(item.price * item.quantity)}</span>
                    </div>
                    {item.meta ? <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{item.meta}</p> : null}
                    {item.note ? (
                      <p className="mt-1.5 text-[11.5px] italic leading-relaxed text-brand/80">&ldquo;{item.note}&rdquo;</p>
                    ) : null}
                    <p className="mt-2 text-[11px] font-semibold text-ink-soft">Qty {item.quantity} · {formatNaira(item.price)} each</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-2 space-y-2.5 border-t border-line pt-4 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-soft">Subtotal</span>
                <span className="font-bold text-ink">{formatNaira(order.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-soft">Delivery · {order.recipient.region}</span>
                <span className="font-bold text-ink">
                  {order.recipient.region === "International" ? "Quoted separately" : order.deliveryFee === 0 ? "Free" : formatNaira(order.deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-soft">Gift wrap &amp; handwritten note</span>
                <span className="font-semibold text-brand">Included</span>
              </div>
            </div>
            <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
              <span className="text-sm font-bold text-ink">{order.recipient.region === "International" ? "Estimated total" : "Total"}</span>
              <span className="font-display text-[28px] font-bold leading-none tracking-[-0.04em] text-ink">{formatNaira(order.total)}</span>
            </div>
            {order.recipient.region === "International" ? (
              <p className="mt-2 text-[11px] leading-relaxed text-muted">International courier will be quoted separately once we confirm the destination and parcel size.</p>
            ) : null}
          </div>

          {/* Delivery details */}
          <div className="rounded-[30px] border border-line bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-[22px] font-bold tracking-[-0.035em] text-ink">
              <MapPin className="h-4 w-4 text-brand" /> Delivery details
            </h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted">Recipient</p>
                <p className="mt-1.5 text-sm font-bold text-ink">{order.recipient.name}</p>
                <p className="mt-0.5 text-[12.5px] text-ink-soft">{order.recipient.phone}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted">Preferred date</p>
                <p className="mt-1.5 text-sm font-bold text-ink">
                  {order.recipient.date ? formatDate(order.recipient.date, { weekday: "short" }) : order.recipient.region === "Port Harcourt Metro" ? "Same-day / next-day if possible" : "As soon as possible"}
                </p>
                <p className="mt-0.5 text-[12.5px] text-ink-soft">{order.recipient.region}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted">Address</p>
                <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-ink-soft">
                  {order.recipient.address}
                  {order.recipient.city ? `, ${order.recipient.city}` : ""}
                </p>
                {order.recipient.landmark ? <p className="mt-1 text-[12px] text-muted">Landmark: {order.recipient.landmark}</p> : null}
                {order.recipient.note ? <p className="mt-1 text-[12px] text-muted">Delivery note: {order.recipient.note}</p> : null}
              </div>
            </div>

            {order.giftNote ? (
              <div className="mt-5 rounded-[22px] bg-brand-soft/55 p-4">
                <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-brand">
                  <PenLine className="h-3.5 w-3.5" /> Your handwritten note
                </p>
                <p className="mt-2 font-serif text-[21px] font-medium italic leading-snug text-brand-deep">&ldquo;{order.giftNote}&rdquo;</p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Right */}
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-28 lg:self-start">
          {/* Payment next step */}
          <div className="brand-promo grain relative isolate overflow-hidden rounded-[30px] p-6 text-cream shadow-soft">
            <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full border border-white/10" />
            <div className="relative z-10">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sun text-brand-deep">
                <PaymentIcon className="h-5 w-5" />
              </span>
              <p className="eyebrow mt-5 text-sun">Next step</p>
              <h2 className="mt-1.5 font-display text-[25px] font-bold leading-[1.05] tracking-[-0.04em] text-cream">
                {payment.title}
              </h2>
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-cream/78">{payment.text}</p>
              <a
                href={whatsappLink(whatsappMessage)}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-sun mt-5 w-full !py-3.5 text-xs"
              >
                <MessageCircle className="h-4 w-4" /> Continue on WhatsApp <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <p className="mt-3 text-center text-[10.5px] text-cream/55">
                Include your reference <strong className="font-semibold text-cream/80">{order.reference}</strong> in the chat.
              </p>
            </div>
          </div>

          {/* Timeline */}
          <div className="rounded-[30px] border border-line bg-white p-5 sm:p-6">
            <h2 className="font-display text-[20px] font-bold tracking-[-0.03em] text-ink">What happens next</h2>
            <ol className="mt-4 space-y-4">
              {TIMELINE.map((item, index) => (
                <li key={item.label} className="relative flex items-start gap-3">
                  {index < TIMELINE.length - 1 ? (
                    <span className="absolute left-[13px] top-7 h-[calc(100%+4px)] w-px bg-line" aria-hidden="true" />
                  ) : null}
                  <span
                    className={cn(
                      "relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                      index === 0 ? "bg-brand text-cream" : "border border-line bg-paper text-muted",
                    )}
                  >
                    {index === 0 ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
                  </span>
                  <div>
                    <p className={cn("text-[12.5px] font-bold", index === 0 ? "text-ink" : "text-ink-soft")}>{item.label}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted">{item.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[26px] border border-line bg-white p-5">
            <p className="flex items-center gap-2 text-[12px] font-bold text-ink">
              <Truck className="h-4 w-4 text-brand" /> Questions about this request?
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
              WhatsApp is fastest, or email us at{" "}
              <a href={mailtoLink(`Gift request ${order.reference}`)} className="font-semibold text-brand underline-offset-2 hover:underline">
                {SITE.email}
              </a>{" "}
              with your reference.
            </p>
          </div>
        </aside>
      </div>

      <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-[26px] border border-line bg-white p-5 sm:flex-row sm:p-6">
        <p className="text-sm font-bold text-ink">While you wait, explore more lovely things.</p>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/shop" className="btn btn-primary !px-5 !py-3.5 text-xs">
            Shop all gifts <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/" className="btn btn-light !px-5 !py-3.5 text-xs">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
