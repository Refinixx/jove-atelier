import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  ChevronRight,
  Clock,
  FileText,
  Layers,
  MapPin,
  Palette,
  Sparkles,
  User,
} from "lucide-react";
import CorporateForm from "@/components/store/CorporateForm";
import FaqAccordion from "@/components/store/FaqAccordion";
import ProductCard from "@/components/store/ProductCard";
import SmartImage from "@/components/SmartImage";
import { DEFAULT_WHATSAPP_MESSAGE, SITE, mailtoLink, whatsappLink } from "@/lib/brand";
import { CORPORATE_FAQS, CORPORATE_FEATURES, CORPORATE_PROCESS } from "@/lib/content";
import { PRODUCTS } from "@/lib/products";

export const metadata: Metadata = {
  title: "Corporate gifting in Port Harcourt",
  description:
    "Corporate gifting in Port Harcourt with Jové Atelier: client gifts, end-of-year hampers, employee appreciation sets and event gifting. Custom branding from 10 boxes, multi-address delivery nationwide and a proposal within 48 hours.",
  alternates: { canonical: "/corporate" },
};

const FEATURE_ICONS = {
  palette: Palette,
  layers: Layers,
  map: MapPin,
  user: User,
  file: FileText,
  clock: Clock,
} as const;

const CORPORATE_PRODUCT_SLUGS = ["boardroom-box", "team-appreciation-set", "port-harcourt-grand-hamper"];

const SECTORS = ["Energy", "Banking & finance", "Technology", "Hospitality", "Professional services", "Healthcare", "NGOs & foundations"];

export default function CorporatePage() {
  const favourites = CORPORATE_PRODUCT_SLUGS.map((slug) => PRODUCTS.find((product) => product.slug === slug)).filter(Boolean);

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="px-4 pt-4 sm:px-6 sm:pt-6 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="brand-promo grain relative isolate overflow-hidden rounded-[32px] px-6 py-9 text-cream shadow-soft sm:rounded-[40px] sm:px-10 sm:py-12 lg:px-14 lg:py-16">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-white/[0.04] blur-2xl" />
            <div className="bg-dots pointer-events-none absolute right-0 top-0 h-44 w-56 opacity-35" />

            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
              <div>
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium text-cream/55">
                  <Link href="/" className="transition hover:text-cream">
                    Home
                  </Link>
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-cream/85">Corporate gifting</span>
                </nav>

                <p className="eyebrow mt-6 text-sun">Corporate &amp; bulk gifting · Port Harcourt</p>
                <h1 className="mt-2.5 font-display text-[40px] font-bold leading-[0.96] tracking-[-0.054em] text-cream sm:text-[54px] lg:text-[64px]">
                  Gifting that says
                  <span className="block font-serif-accent font-normal leading-[0.92] tracking-[-0.02em] text-sun">we value you.</span>
                </h1>
                <p className="mt-5 max-w-lg text-sm leading-relaxed text-cream/80 sm:text-[15px]">
                  Client gifts, end-of-year hampers, onboarding boxes and team thank-yous — curated with your brand in mind, wrapped by hand in Port Harcourt and delivered exactly when you need them.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link href="#inquiry" className="btn btn-sun !px-6 !py-4">
                    Request a proposal <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="#collections" className="btn btn-glass !px-6 !py-4">
                    See team favourites
                  </Link>
                </div>

                <div className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6">
                  {[
                    { value: "10+", label: "boxes for custom branding" },
                    { value: "48 hrs", label: "for a tailored proposal" },
                    { value: "36 + FCT", label: "states covered nationwide" },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <p className="font-display text-[24px] font-bold leading-none tracking-[-0.04em] text-sun sm:text-[28px]">{stat.value}</p>
                      <p className="mt-1.5 text-[10.5px] leading-snug text-cream/60">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[500px]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[30px] border-[5px] border-white/15 bg-brand-deep shadow-soft sm:rounded-[36px]">
                  <SmartImage
                    src="/images/corporate-gifting.webp"
                    alt="A row of cream corporate gift boxes with burgundy ribbon arranged on a boardroom table"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 500px"
                    className="object-cover"
                  />
                </div>
                <div className="animate-float absolute -left-2 -top-4 flex items-center gap-3 rounded-[20px] bg-cream p-3.5 pr-5 text-brand-deep shadow-card sm:left-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-cream">
                    <Sparkles className="h-[18px] w-[18px]" />
                  </span>
                  <div>
                    <p className="text-xs font-bold leading-none">Digital mock-up included</p>
                    <p className="mt-1 text-[10.5px] text-brand/70">Approve every detail before we print.</p>
                  </div>
                </div>
                <div className="absolute -bottom-5 right-3 rounded-[22px] bg-sun p-4 text-brand-deep shadow-float sm:right-6">
                  <p className="font-display text-[26px] font-bold leading-none tracking-[-0.04em]">From 10 boxes</p>
                  <p className="mt-1 text-[10.5px] font-semibold text-brand-deep/70">for logo sleeves, ribbon &amp; cards</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== SECTORS STRIP ============================== */}
      <section className="mx-auto mt-6 max-w-[1440px] px-4 sm:px-6 xl:px-10">
        <div className="flex flex-col items-start justify-between gap-4 rounded-[26px] border border-line bg-white px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand">
            <Building2 className="h-4 w-4" /> Built for teams in
          </p>
          <div className="flex flex-wrap gap-2">
            {SECTORS.map((sector) => (
              <span key={sector} className="rounded-full bg-paper px-3.5 py-2 text-[11.5px] font-semibold text-ink-soft">
                {sector}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== WHY JOVÉ ============================== */}
      <section className="mx-auto mt-16 max-w-[1440px] px-4 sm:px-6 md:mt-24 xl:px-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-brand">Why teams choose Jové</p>
            <h2 className="mt-2 font-display text-[32px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[42px]">
              Considered gifting,{" "}
              <span className="font-serif-accent font-normal tracking-[-0.015em] text-brand">handled end to end.</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              You have a business to run. We make the gifting part feel effortless — from the first idea to the delivery report in your inbox.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CORPORATE_FEATURES.map((feature, index) => {
            const Icon = FEATURE_ICONS[feature.icon] ?? Sparkles;
            const tints = ["bg-brand-soft/70", "bg-[#f3eadf]", "bg-white", "bg-white", "bg-[#eef0e3]", "bg-white"];
            return (
              <div key={feature.title} className={`rounded-[28px] border border-line p-6 ${tints[index % tints.length]}`}>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-cream">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-serif text-2xl italic text-brand/25">0{index + 1}</span>
                </div>
                <h3 className="mt-5 font-display text-[20px] font-bold tracking-[-0.03em] text-ink">{feature.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{feature.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================== COLLECTIONS ============================== */}
      <section id="collections" className="mt-16 scroll-mt-28 bg-white py-16 md:mt-24 md:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-brand">Team favourites</p>
              <h2 className="mt-2 font-display text-[32px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[42px]">
                Three lovely places{" "}
                <span className="font-serif-accent font-normal tracking-[-0.015em] text-brand">to start.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                Order these as they are, or let us tailor the contents, branding and budget to your brief. Every box is packed individually with names and notes.
              </p>
            </div>
            <Link href="/shop?collection=corporate" className="btn btn-light !px-5 !py-3.5 text-xs">
              Shop all corporate gifts <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {favourites.map((product) => (product ? <ProductCard key={product.id} product={product} /> : null))}
          </div>

          <div className="mt-9 flex flex-col items-start justify-between gap-4 rounded-[26px] bg-brand-soft/60 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-sm font-bold text-brand-deep">Need something bespoke — or 200 of something?</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-brand/80">
                We create custom tiers from ₦35,000 to ₦200,000+ per box, including branded sleeves, ribbon and inserts.
              </p>
            </div>
            <Link href="#inquiry" className="btn btn-primary shrink-0 !px-5 !py-3.5 text-xs">
              Request a proposal <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============================== PROCESS ============================== */}
      <section className="mx-auto mt-16 max-w-[1440px] px-4 sm:px-6 md:mt-24 xl:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div>
            <p className="eyebrow text-brand">How it works</p>
            <h2 className="mt-2 font-display text-[32px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[42px]">
              From brief to bow,{" "}
              <span className="font-serif-accent font-normal tracking-[-0.015em] text-brand">in four steps.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              No back-and-forth spreadsheets, no chasing suppliers. One concierge owns your order and keeps you updated from the first quote to the final delivery.
            </p>

            <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-[30px] bg-cream shadow-card lg:block">
              <SmartImage
                src="/images/wrap-detail.webp"
                alt="Hands tying a burgundy ribbon around a Jové Atelier gift box"
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 rounded-[20px] bg-cream/95 px-4 py-3.5 text-brand-deep backdrop-blur">
                <p className="text-[11.5px] font-bold leading-snug">Every box is wrapped by hand in Port Harcourt.</p>
                <p className="mt-0.5 text-[10.5px] text-brand/70">No warehouse shrink-wrap. No logos falling off in transit.</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {CORPORATE_PROCESS.map((item) => (
              <div key={item.number} className="flex flex-col rounded-[28px] border border-line bg-white p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand font-display text-xs font-bold text-cream">{item.number}</span>
                <h3 className="mt-5 font-display text-[21px] font-bold tracking-[-0.03em] text-ink">{item.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{item.text}</p>
              </div>
            ))}
            <div className="flex flex-col justify-between rounded-[28px] bg-sun p-6 text-brand-deep sm:col-span-2">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-brand-deep/60">Planning ahead?</p>
                  <p className="mt-2 max-w-lg font-serif text-[25px] font-medium italic leading-tight">
                    End-of-year and festive orders open in October. Book early and we&apos;ll hold your production slot.
                  </p>
                </div>
                <Clock className="h-7 w-7 shrink-0 text-brand-deep/50" />
              </div>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[11.5px] font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} /> Stock boxes + branded cards: 48–72 hrs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} /> Fully branded: 7–10 working days
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== INQUIRY ============================== */}
      <section id="inquiry" className="mt-16 scroll-mt-28 px-4 pb-16 sm:px-6 md:mt-24 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="hero-cream relative overflow-hidden rounded-[32px] border border-line p-5 sm:rounded-[40px] sm:p-8 lg:p-12">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sun/35 blur-3xl" />
            <div className="relative grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
              <div>
                <p className="eyebrow text-brand">Let&apos;s plan something lovely</p>
                <h2 className="mt-2.5 font-display text-[34px] font-bold leading-[1.0] tracking-[-0.048em] text-ink sm:text-[44px]">
                  Tell us the brief.{" "}
                  <span className="block font-serif-accent font-normal leading-[0.95] tracking-[-0.02em] text-brand">We&apos;ll handle the rest.</span>
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
                  Share a few details and our corporate gifting team will come back within 48 hours (usually within one business day) with curated options, a digital mock-up and a clear quote.
                </p>

                <div className="mt-7 space-y-3.5">
                  {[
                    "A tailored proposal with two or three curations",
                    "Digital mock-up of your branding before anything is printed",
                    "Clear per-box pricing, delivery costs and lead times",
                    "One dedicated concierge from brief to delivery report",
                  ].map((point) => (
                    <div key={point} className="flex items-start gap-3 text-[13px] leading-relaxed text-ink-soft">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-cream">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {point}
                    </div>
                  ))}
                </div>

                <div className="mt-8 space-y-3 border-t border-brand/10 pt-6">
                  <a
                    href={whatsappLink(`Hello Jové Atelier! I'd like to discuss corporate gifting. ${DEFAULT_WHATSAPP_MESSAGE}`)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center justify-between gap-3 rounded-[20px] border border-line bg-white px-4 py-3.5 transition hover:border-brand/35 hover:shadow-sm"
                  >
                    <span>
                      <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-muted">Prefer to chat?</span>
                      <span className="mt-0.5 block text-[13px] font-bold text-ink">WhatsApp our corporate team</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-brand" />
                  </a>
                  <a
                    href={mailtoLink("Corporate gifting inquiry")}
                    className="flex items-center justify-between gap-3 rounded-[20px] border border-line bg-white px-4 py-3.5 transition hover:border-brand/35 hover:shadow-sm"
                  >
                    <span>
                      <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-muted">Prefer email?</span>
                      <span className="mt-0.5 block text-[13px] font-bold text-ink">{SITE.email}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-brand" />
                  </a>
                </div>
                <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
                  Studio hours: {SITE.hours}. Based in {SITE.city}, delivering to every state in Nigeria.
                </p>
              </div>

              <CorporateForm />
            </div>
          </div>
        </div>
      </section>

      {/* ============================== CORPORATE FAQ ============================== */}
      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 md:pb-24 xl:px-10">
        <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-12">
          <div>
            <p className="eyebrow text-brand">Corporate FAQs</p>
            <h2 className="mt-2.5 font-display text-[32px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[40px]">
              Your procurement team&apos;s{" "}
              <span className="font-serif-accent font-normal text-brand">favourite questions.</span>
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Minimums, lead times, invoicing and samples — answered. For anything else, our team is one message away.
            </p>
            <Link href="/faq" className="btn btn-light mt-5 !px-5 !py-3.5 text-xs">
              Read all FAQs <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <FaqAccordion faqs={CORPORATE_FAQS} defaultOpen={0} showNumbers={false} />
        </div>
      </section>
    </>
  );
}
