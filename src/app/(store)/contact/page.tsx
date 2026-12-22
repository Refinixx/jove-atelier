import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  AtSign,
  ChevronRight,
  Clock,
  Gift,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import ContactForm from "@/components/store/ContactForm";
import { DEFAULT_WHATSAPP_MESSAGE, SITE, mailtoLink, whatsappLink } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Contact & studio visits",
  description:
    "Get in touch with Jové Atelier in Port Harcourt. WhatsApp, email or send us a note about gift boxes, hampers, personalisation, corporate gifting or an existing order. Studio visits by appointment.",
  alternates: { canonical: "/contact" },
};

const AREAS = ["GRA & Old GRA", "Trans Amadi", "Woji", "Rumuomasi", "Eliozu", "Ada George", "Rumuokoro", "Obio-Akpor"];

const QUICK_CARDS = [
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Fastest reply",
    note: "Usually within the hour during studio hours.",
    href: whatsappLink(DEFAULT_WHATSAPP_MESSAGE),
    external: true,
  },
  {
    icon: Mail,
    label: "Email",
    value: SITE.email,
    note: "For briefs, quotes and order details.",
    href: mailtoLink("Hello Jové Atelier"),
    external: false,
  },
  {
    icon: AtSign,
    label: "Instagram",
    value: SITE.instagramHandle,
    note: "New boxes, behind the bow and studio notes.",
    href: SITE.instagram,
    external: true,
  },
  {
    icon: MapPin,
    label: "Studio",
    value: "Port Harcourt, Rivers State",
    note: "Visits by appointment — we'll share directions.",
    href: "#studio",
    external: false,
  },
];

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="px-4 pt-4 sm:px-6 sm:pt-6 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="hero-cream relative isolate overflow-hidden rounded-[32px] border border-line px-6 py-9 sm:rounded-[40px] sm:px-10 sm:py-12 lg:px-14">
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-sun/55 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-brand/[0.07] blur-3xl" />
            <div className="bg-dots-dark pointer-events-none absolute right-0 top-0 h-40 w-56 opacity-50" />

            <div className="relative grid items-center gap-9 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
              <div>
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                  <Link href="/" className="transition hover:text-brand">
                    Home
                  </Link>
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-ink-soft">Contact</span>
                </nav>
                <p className="eyebrow mt-6 text-brand">We&apos;d love to hear from you</p>
                <h1 className="mt-2.5 font-display text-[40px] font-bold leading-[0.96] tracking-[-0.054em] text-ink sm:text-[52px] lg:text-[58px]">
                  Say hello.{" "}
                  <span className="font-serif-accent font-normal leading-[0.92] tracking-[-0.02em] text-brand">We&apos;re listening.</span>
                </h1>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                  Whether you know exactly what you want or have no idea where to start, a real person at our Port Harcourt studio is ready to help you get the gift right.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[11.5px] font-semibold text-ink-soft">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-brand" /> {SITE.hours}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-brand" /> Port Harcourt, Rivers State
                  </span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {QUICK_CARDS.map((card) => (
                  <a
                    key={card.label}
                    href={card.href}
                    target={card.external ? "_blank" : undefined}
                    rel={card.external ? "noreferrer noopener" : undefined}
                    className="group flex flex-col rounded-[24px] border border-line bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-card sm:p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-cream">
                        <card.icon className="h-[18px] w-[18px]" />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />
                    </div>
                    <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{card.label}</p>
                    <p className="mt-1 truncate text-[13.5px] font-bold text-ink">{card.value}</p>
                    <p className="mt-1 text-[11px] leading-snug text-muted">{card.note}</p>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 md:py-16 xl:px-10">
        <div className="grid gap-9 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
          <div>
            <p className="eyebrow text-brand">Send a note</p>
            <h2 className="mt-2 font-display text-[30px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[38px]">
              Tell us what you have in mind.{" "}
              <span className="font-serif-accent font-normal text-brand">We&apos;ll take it from there.</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              Share a few details and we&apos;ll reply with ideas, availability and next steps. No bots, no scripts — just our team.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>

          <aside className="space-y-4">
            {/* WhatsApp card */}
            <div className="brand-promo grain relative isolate overflow-hidden rounded-[30px] p-6 text-cream shadow-soft sm:p-7">
              <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full border border-white/10" />
              <div className="relative z-10">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sun text-brand-deep">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <p className="eyebrow mt-5 text-sun">The fastest way</p>
                <h3 className="mt-2 font-display text-[27px] font-bold leading-[1.03] tracking-[-0.04em] text-cream">
                  Chat with a gifting concierge{" "}
                  <span className="font-serif-accent font-normal text-sun">on WhatsApp.</span>
                </h3>
                <p className="mt-3 text-[13px] leading-relaxed text-cream/78">
                  Send us the recipient, the occasion and your budget — we&apos;ll reply with two or three lovely options. For same-day Port Harcourt gifts, message us before you pay.
                </p>
                <a
                  href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-sun mt-5 w-full !py-3.5 text-xs sm:w-auto sm:!px-5"
                >
                  Start a WhatsApp chat <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <p className="mt-3 text-[11px] text-cream/60">{SITE.hours}</p>
              </div>
            </div>

            {/* Studio card */}
            <div id="studio" className="scroll-mt-28 rounded-[30px] border border-line bg-white p-6 sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow text-brand">The studio</p>
                  <h3 className="mt-2 font-display text-[24px] font-bold leading-tight tracking-[-0.035em] text-ink">
                    Port Harcourt,{" "}
                    <span className="font-serif-accent font-normal text-brand">by appointment.</span>
                  </h3>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <MapPin className="h-[18px] w-[18px]" />
                </span>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
                Our studio is in Port Harcourt, Rivers State. Visits are by appointment so we can give you our full attention — message us to book a collection or gifting consultation and we&apos;ll share the exact address and directions.
              </p>

              {/* Stylised city map */}
              <div className="relative mt-5 h-40 overflow-hidden rounded-[22px] border border-line bg-[#efe5d8]">
                <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,rgba(111,31,43,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(111,31,43,0.08)_1px,transparent_1px)] [background-size:34px_34px]" />
                <div className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/15" />
                <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/15" />
                <div className="absolute left-[18%] top-[26%] h-2 w-2 rounded-full bg-brand/25" />
                <div className="absolute right-[22%] top-[32%] h-2 w-2 rounded-full bg-brand/25" />
                <div className="absolute bottom-[24%] left-[30%] h-2 w-2 rounded-full bg-brand/25" />
                <div className="absolute bottom-[28%] right-[28%] h-2 w-2 rounded-full bg-brand/25" />
                <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-cream shadow-warm ring-4 ring-brand/15">
                    <MapPin className="h-[18px] w-[18px]" />
                  </span>
                  <span className="mt-2 rounded-full bg-cream px-3 py-1 text-[10.5px] font-bold text-brand-deep shadow-sm">Port Harcourt</span>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted">Same-day hand delivery across</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {AREAS.map((area) => (
                    <span key={area} className="rounded-full bg-paper px-3 py-1.5 text-[11px] font-semibold text-ink-soft">
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Corporate nudge */}
            <div className="flex flex-col items-start justify-between gap-4 rounded-[26px] bg-brand-soft/60 p-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-cream">
                  <Gift className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13px] font-bold text-brand-deep">Gifting a team or your clients?</p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-brand/80">Use our corporate page for a tailored proposal within 48 hours.</p>
                </div>
              </div>
              <Link href="/corporate#inquiry" className="btn btn-primary shrink-0 !px-4 !py-3 text-xs">
                Corporate gifting <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* FAQ nudge */}
      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 md:pb-24 xl:px-10">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[32px] border border-line bg-white p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="eyebrow text-brand">Looking for a quick answer?</p>
            <h2 className="mt-2 font-display text-[26px] font-bold leading-tight tracking-[-0.04em] text-ink sm:text-[32px]">
              Most questions are already{" "}
              <span className="font-serif-accent font-normal text-brand">answered here.</span>
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">Delivery times, same-day cut-offs, personalisation, payment and returns — all in one place.</p>
          </div>
          <Link href="/faq" className="btn btn-dark shrink-0 !px-6 !py-4">
            Browse the FAQs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
