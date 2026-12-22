import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Gift,
  HeartHandshake,
  MapPin,
  PenLine,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import FaqAccordion from "@/components/store/FaqAccordion";
import GiftCalculator from "@/components/store/GiftCalculator";
import ProductCard from "@/components/store/ProductCard";
import ReviewsMarquee from "@/components/store/ReviewsMarquee";
import SmartImage from "@/components/SmartImage";
import { DEFAULT_WHATSAPP_MESSAGE, SITE, mailtoLink, whatsappLink } from "@/lib/brand";
import { BENTO_CATEGORIES, TRUST_POINTS } from "@/lib/content";
import { FAQS } from "@/lib/faqs";
import { cn, formatNaira } from "@/lib/format";
import { listCatalog } from "@/lib/catalog";
import { REVIEW_SUMMARY } from "@/lib/reviews";
import { getAllReviews } from "@/lib/review-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Jové Atelier — Luxury Gift Boxes & Hampers in Port Harcourt" },
  description:
    "Thoughtfully curated gift boxes, hampers, build-a-box and corporate gifting — hand-wrapped in Port Harcourt and delivered across Nigeria and beyond. Same-day delivery in Port Harcourt.",
  alternates: { canonical: "/" },
};

const TRUST_ICONS = {
  truck: Truck,
  map: MapPin,
  pen: PenLine,
  building: Building2,
} as const;

const HOME_FAQS = [0, 1, 2, 7, 8, 17].map((index) => FAQS[index]).filter(Boolean);

const HERO_AVATARS = [
  "/images/avatar-adaeze.webp",
  "/images/avatar-chinedu.webp",
  "/images/avatar-ngozi.webp",
  "/images/avatar-tamuno.webp",
];

const TILE_LAYOUT: Record<string, string> = {
  her: "col-span-2 min-h-[320px] sm:min-h-[360px] lg:row-span-2 lg:min-h-0",
  him: "col-span-1 min-h-[196px] sm:min-h-[230px] lg:min-h-0",
  celebrate: "col-span-1 min-h-[196px] sm:min-h-[230px] lg:min-h-0",
  corporate: "col-span-1 min-h-[196px] sm:min-h-[230px] lg:min-h-0",
  "just-because": "col-span-1 min-h-[196px] sm:min-h-[230px] lg:min-h-0",
  "under-50": "col-span-2 min-h-[150px] sm:min-h-[176px] lg:min-h-0",
};

const CORPORATE_BULLETS = [
  "Custom branding on sleeves, ribbon or cards from 10 boxes",
  "One dedicated concierge from brief to delivery report",
  "Single office or multi-address delivery nationwide",
];

export default function HomePage() {
  const reviews = getAllReviews();
  const catalog = listCatalog();
  const featured = [...catalog]
    .sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) || b.reviewCount - a.reviewCount)
    .slice(0, 8);
  const reviewProducts = catalog.map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    image: product.image,
    price: product.price,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["GiftShop", "LocalBusiness"],
        "@id": `${SITE.url}/#business`,
        name: SITE.name,
        alternateName: "Jove Atelier",
        description: SITE.description,
        url: SITE.url,
        image: [`${SITE.url}/images/hero-main.webp`, `${SITE.url}/images/corporate-gifting.webp`],
        email: SITE.email,
        telephone: SITE.whatsappDisplay,
        priceRange: "₦₦",
        currenciesAccepted: "NGN",
        paymentAccepted: "Bank transfer, Card, Invoice",
        address: {
          "@type": "PostalAddress",
          addressLocality: SITE.city,
          addressRegion: SITE.region,
          addressCountry: "NG",
        },
        areaServed: [
          { "@type": "City", name: "Port Harcourt" },
          { "@type": "AdministrativeArea", name: "Rivers State" },
          { "@type": "Country", name: "Nigeria" },
        ],
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            opens: "09:00",
            closes: "18:00",
          },
        ],
        sameAs: [SITE.instagram],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        url: SITE.url,
        name: SITE.name,
        publisher: { "@id": `${SITE.url}/#business` },
        inLanguage: "en-NG",
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ============================== HERO ============================== */}
      <section className="px-4 pt-4 sm:px-6 sm:pt-6 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="hero-wine grain relative isolate overflow-hidden rounded-[32px] px-6 pb-14 pt-9 text-cream shadow-soft sm:rounded-[40px] sm:px-10 sm:pb-16 sm:pt-12 lg:px-16 lg:pb-20 lg:pt-16">
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute bottom-10 left-[42%] h-32 w-32 rounded-full border border-white/10" />
            <div className="bg-dots pointer-events-none absolute right-0 top-0 h-48 w-56 opacity-40" />

            <div className="relative z-10 grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 xl:gap-12">
              {/* Copy */}
              <div className="animate-fade-up">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.17em] text-cream backdrop-blur">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sun opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-sun" />
                  </span>
                  Port Harcourt&apos;s gift atelier
                </span>

                <h1 className="mt-6 font-display text-[43px] font-bold leading-[0.95] tracking-[-0.055em] text-cream sm:text-[56px] lg:text-[66px] xl:text-[78px]">
                  The art of giving,
                  <span className="mt-1 block font-serif-accent text-[1.12em] font-normal leading-[0.9] tracking-[-0.025em] text-sun">
                    beautifully done.
                  </span>
                </h1>

                <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-cream/80 sm:text-base">
                  Thoughtfully curated gift boxes, hampers and keepsakes — hand-wrapped in Port Harcourt and delivered to the people who matter most. Same-day in PH, nationwide, and beyond.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link href="/shop" className="btn btn-sun !px-6 !py-4">
                    Shop the collection <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link href="/build-a-box" className="btn btn-glass !px-6 !py-4">
                    <Gift className="h-4 w-4" /> Build a box
                  </Link>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3.5">
                  <div className="flex -space-x-2.5">
                    {HERO_AVATARS.map((avatar) => (
                      <span key={avatar} className="relative h-9 w-9 overflow-hidden rounded-full bg-brand-soft ring-2 ring-brand">
                        <SmartImage src={avatar} alt="Jové Atelier customer" fill sizes="36px" className="object-cover" />
                      </span>
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className="h-3.5 w-3.5 fill-sun text-sun" />
                      ))}
                      <span className="ml-1 text-xs font-bold text-cream">{REVIEW_SUMMARY.rating}/5</span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-cream/70">
                      Loved by {REVIEW_SUMMARY.total}+ happy gifters across Nigeria & beyond
                    </p>
                  </div>
                </div>
              </div>

              {/* Visual */}
              <div className="relative mx-auto w-full max-w-[530px] animate-fade-up animate-delay-1">
                <div className="relative ml-auto aspect-[4/5] w-[82%] overflow-hidden rounded-[34px] border-[6px] border-white/15 bg-brand-deep shadow-soft sm:w-[80%]">
                  <SmartImage
                    src="/images/hero-main.webp"
                    alt="Hand-wrapped Jové Atelier gift boxes with burgundy ribbon on kraft paper"
                    fill
                    priority
                    sizes="(max-width: 1024px) 80vw, 430px"
                    className="object-cover"
                  />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-cream/95 px-3 py-1.5 text-[10.5px] font-bold text-brand-deep shadow-sm backdrop-blur">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Hand-wrapped in PH
                  </span>
                </div>

                {/* Tilted detail card */}
                <div className="absolute -left-1 bottom-16 aspect-[4/5] w-[34%] max-w-[156px] -rotate-6 overflow-hidden rounded-[24px] border-[5px] border-cream bg-brand shadow-float sm:left-0 sm:bottom-20">
                  <SmartImage
                    src="/images/hero-gift.webp"
                    alt="A burgundy Jové gift box tied with a cream satin bow"
                    fill
                    priority
                    sizes="160px"
                    className="object-cover"
                  />
                </div>

                {/* Product float card */}
                <Link
                  href="/gifts/the-signature-edit"
                  className="animate-float group absolute -right-1 top-10 block max-w-[198px] rounded-[22px] bg-cream p-4 text-brand-deep shadow-card transition sm:right-0 sm:top-14"
                >
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-brand/65">Most gifted</p>
                  <p className="mt-1 font-display text-[15px] font-bold leading-tight tracking-[-0.02em] text-brand-deep">
                    The Signature Edit
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold text-brand">From {formatNaira(65000)}</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-cream transition group-hover:bg-brand-deep">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>

                {/* Circular seal */}
                <div className="absolute -bottom-5 right-2 flex h-[104px] w-[104px] items-center justify-center rounded-full bg-sun text-brand-deep shadow-float sm:-bottom-4 sm:right-4 sm:h-[122px] sm:w-[122px]">
                  <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden="true">
                    <defs>
                      <path id="hero-seal-path" d="M 60,60 m -44,0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0" />
                    </defs>
                    <text fontSize="8.8" fontWeight="700" letterSpacing="2.1" fill="currentColor">
                      <textPath href="#hero-seal-path" startOffset="0%">
                        JOVÉ ATELIER · THE ART OF GIVING ·
                      </textPath>
                    </text>
                  </svg>
                  <span className="font-serif text-[42px] font-semibold leading-none sm:text-[50px]">J</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== TRUST STRIP ============================== */}
      <section className="mx-auto mt-5 max-w-[1440px] px-4 sm:px-6 xl:px-10">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[28px] border border-line bg-line lg:grid-cols-4">
          {TRUST_POINTS.map((point) => {
            const Icon = TRUST_ICONS[point.icon];
            return (
              <div key={point.title} className="flex items-center gap-3.5 bg-white px-4 py-4 sm:px-5 sm:py-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[12.5px] font-bold leading-snug tracking-[-0.01em] text-ink sm:text-[13.5px]">{point.title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">{point.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================== BENTO: SHOP BY MOMENT ============================== */}
      <section className="mx-auto mt-16 max-w-[1440px] px-4 sm:px-6 md:mt-24 xl:px-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-brand">Shop by moment</p>
            <h2 className="mt-2 font-display text-[32px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[42px]">
              Find their kind of{" "}
              <span className="font-serif-accent font-normal tracking-[-0.015em] text-brand">wow.</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
              Some gifts are for birthdays. Some are for Tuesdays. Start with the person and the moment — we&apos;ll handle the rest.
            </p>
          </div>
          <Link href="/shop" className="btn btn-light !px-5 !py-3.5 text-xs">
            View all gifts <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-4 lg:auto-rows-[218px] lg:grid-cols-4">
          {BENTO_CATEGORIES.map((tile) => (
            <Link
              key={tile.key}
              href={tile.href}
              className={cn(
                "group relative isolate overflow-hidden rounded-[26px] bg-cream sm:rounded-[30px]",
                TILE_LAYOUT[tile.key] ?? "col-span-1 min-h-[218px]",
              )}
            >
              <SmartImage
                src={tile.image}
                alt={tile.title}
                fill
                sizes={tile.key === "her" || tile.key === "under-50" ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 1024px) 50vw, 25vw"}
                className="object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1c120f]/90 via-[#1c120f]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-cream sm:p-6">
                <div className="min-w-0">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full bg-cream/15 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-cream backdrop-blur",
                      tile.key !== "her" && "hidden sm:inline-flex",
                    )}
                  >
                    {tile.eyebrow}
                  </span>
                  <h3
                    className={cn(
                      "font-display font-bold leading-none tracking-[-0.04em] sm:mt-2.5",
                      tile.key === "her" ? "mt-2.5 text-[32px] sm:text-[40px]" : "text-[21px] sm:text-[27px]",
                    )}
                  >
                    {tile.title}
                  </h3>
                  <p
                    className={cn(
                      "mt-2 max-w-[280px] text-[11.5px] leading-relaxed text-cream/75",
                      tile.key !== "her" && "hidden sm:block",
                    )}
                  >
                    {tile.blurb}
                  </p>
                </div>
                <span
                  className={cn(
                    "h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-brand-deep transition duration-300 group-hover:bg-sun",
                    tile.key === "her" || tile.key === "under-50" ? "flex" : "hidden sm:flex",
                  )}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}

          {/* Builder tile */}
          <Link
            href="/build-a-box"
            className="group relative isolate col-span-2 min-h-[178px] overflow-hidden rounded-[26px] bg-brand text-cream sm:rounded-[30px] lg:min-h-0"
          >
            <SmartImage
              src="/images/build-a-box.webp"
              alt="Build your own Jové Atelier gift box"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center opacity-60 transition duration-700 group-hover:scale-[1.05] group-hover:opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-deep via-brand-deep/85 to-brand/25" />
            <div className="absolute inset-0 flex items-center justify-between gap-4 p-5 sm:p-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-brand-deep">
                  <Sparkles className="h-3 w-3" /> The gift builder
                </span>
                <h3 className="mt-2.5 font-display text-[24px] font-bold leading-[1.02] tracking-[-0.04em] sm:text-[28px]">
                  Build a box.{" "}
                  <span className="font-serif-accent font-normal text-sun">Make it theirs.</span>
                </h3>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-cream/75">Pick every item, add a note, choose the ribbon. From ₦35,000.</p>
              </div>
              <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sun text-brand-deep transition group-hover:bg-cream sm:flex">
                <ArrowUpRight className="h-[18px] w-[18px]" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* ============================== MOST-GIFTED PRODUCTS ============================== */}
      <section className="mt-16 bg-white py-16 md:mt-24 md:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-brand">The most-gifted edit</p>
              <h2 className="mt-2 font-display text-[32px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[42px]">
                Loved on sight.{" "}
                <span className="font-serif-accent font-normal tracking-[-0.015em] text-brand">Gifted on repeat.</span>
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                The boxes our clients keep coming back for — tested by real recipients, wrapped by hand and ready to send today.
              </p>
            </div>
            <Link href="/shop" className="btn btn-dark !px-5 !py-3.5 text-xs">
              Shop all gifts <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))}
          </div>

          <div className="mt-10 flex justify-center sm:hidden">
            <Link href="/shop" className="btn btn-primary w-full max-w-xs">
              Browse all gifts <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============================== ASK JOVÉ — GIFTING CALCULATOR ============================== */}
      <GiftCalculator />

      {/* ============================== CORPORATE BAND ============================== */}
      <section className="mt-16 px-4 sm:px-6 md:mt-24 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="brand-promo grain relative isolate overflow-hidden rounded-[32px] p-6 text-cream shadow-soft sm:rounded-[40px] sm:p-10 lg:p-14">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-white/[0.04] blur-2xl" />
            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
              <div className="relative">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] border border-white/15 bg-brand-deep shadow-soft">
                  <SmartImage
                    src="/images/corporate-gifting.webp"
                    alt="A row of cream corporate gift boxes tied with burgundy ribbon"
                    fill
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                  />
                </div>
                <div className="absolute -bottom-5 left-4 right-4 flex items-center gap-3 rounded-[22px] border border-white/50 bg-cream p-4 text-brand-deep shadow-card sm:left-5 sm:right-auto sm:max-w-[300px]">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-cream">
                    <Building2 className="h-[18px] w-[18px]" />
                  </span>
                  <div>
                    <p className="text-xs font-bold leading-none">Branding from 10 boxes</p>
                    <p className="mt-1 text-[11px] leading-snug text-brand/75">Logo on sleeves, ribbon or cards — mock-up included.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 lg:pt-0">
                <p className="eyebrow text-sun">Corporate &amp; bulk gifting</p>
                <h2 className="mt-2.5 font-display text-[34px] font-bold leading-[1.0] tracking-[-0.048em] text-cream sm:text-[44px]">
                  Your brand,{" "}
                  <span className="block font-serif-accent font-normal leading-[0.95] tracking-[-0.02em] text-sun">beautifully remembered.</span>
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-cream/78 sm:text-[15px]">
                  Client gifts, end-of-year hampers, onboarding boxes and team thank-yous — curated with your brand in mind and delivered on time, to one office or thirty homes.
                </p>

                <ul className="mt-6 space-y-3">
                  {CORPORATE_BULLETS.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-3 text-sm leading-relaxed text-cream/85">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sun/15 text-sun">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {bullet}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link href="/corporate#inquiry" className="btn btn-sun !px-6 !py-4">
                    Request a proposal <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/shop?collection=corporate" className="btn btn-glass !px-6 !py-4">
                    See corporate gifts
                  </Link>
                </div>

                <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
                  {[
                    { value: "10+", label: "boxes for custom branding" },
                    { value: "48 hrs", label: "for a tailored proposal" },
                    { value: "36 + FCT", label: "states covered nationwide" },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <p className="font-display text-[22px] font-bold leading-none tracking-[-0.04em] text-sun sm:text-[26px]">{stat.value}</p>
                      <p className="mt-1.5 text-[10.5px] leading-snug text-cream/60">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== OUR STORY ============================== */}
      <section className="mx-auto mt-16 max-w-[1440px] px-4 sm:px-6 md:mt-24 xl:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] bg-cream shadow-card sm:rounded-[40px]">
              <SmartImage
                src="/images/wrap-detail.webp"
                alt="Hands tying a burgundy satin bow on a kraft Jové Atelier gift box"
                fill
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1c120f]/30 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-6 -right-2 hidden w-[230px] rounded-[26px] bg-sun p-5 text-brand-deep shadow-card sm:block lg:-right-6">
              <p className="font-serif text-[22px] font-medium italic leading-tight">&ldquo;A gift should feel like a hug you can hold.&rdquo;</p>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-deep/60">The Jové promise</p>
            </div>
            <div className="absolute -left-3 top-6 flex h-[92px] w-[92px] -rotate-6 items-center justify-center rounded-full bg-cream text-center text-brand-deep shadow-card sm:-left-5 sm:h-[104px] sm:w-[104px]">
              <div>
                <p className="font-display text-[22px] font-bold leading-none tracking-[-0.04em]">PH</p>
                <p className="mt-1 text-[8px] font-bold uppercase leading-tight tracking-[0.14em] text-brand/70">Made with<br />intention</p>
              </div>
            </div>
          </div>

          <div>
            <p className="eyebrow text-brand">Our story</p>
            <h2 className="mt-2.5 font-display text-[34px] font-bold leading-[1.0] tracking-[-0.048em] text-ink sm:text-[44px]">
              Born in Port Harcourt.{" "}
              <span className="block font-serif-accent font-normal leading-[0.95] tracking-[-0.02em] text-brand">
                Made for the people who matter.
              </span>
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-soft sm:text-[15px]">
              <p>
                Jové Atelier began with a simple belief: in a city as warm and generous as Port Harcourt, a gift should feel personal — never last-minute, never generic.
              </p>
              <p>
                So we built an atelier around the details others skip. We source and sample every item ourselves, wrap each box by hand, write every note in ink, and deliver with the kind of care we&apos;d want for our own people.
              </p>
              <p>
                Today, our gifts travel from Port Harcourt to every state in Nigeria and beyond — for birthdays, weddings, boardrooms, apologies, thank-yous and ordinary Tuesdays that deserve something lovely.
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-2.5">
              {["Curated in-house", "Hand-wrapped by hand", "Real human support"].map((tag) => (
                <span key={tag} className="rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-ink-soft">
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/about" className="btn btn-dark !px-6 !py-4">
                Read our story <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn btn-light !px-6 !py-4">
                <HeartHandshake className="h-4 w-4" /> Visit the studio
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== REVIEWS ============================== */}
      <div className="mt-16 md:mt-24">
        <ReviewsMarquee reviews={reviews} products={reviewProducts} />
      </div>

      {/* ============================== FAQ ============================== */}
      <section className="px-4 pb-16 sm:px-6 md:pb-24 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="hero-cream relative overflow-hidden rounded-[32px] border border-line p-5 sm:rounded-[40px] sm:p-8 lg:p-12">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sun/30 blur-3xl" />
            <div className="relative grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-12">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <p className="eyebrow text-brand">Good to know</p>
                <h2 className="mt-2.5 font-display text-[34px] font-bold leading-[1.0] tracking-[-0.048em] text-ink sm:text-[42px]">
                  Questions,{" "}
                  <span className="font-serif-accent font-normal tracking-[-0.02em] text-brand">answered.</span>
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
                  Everything you need to know about ordering, delivery and making someone&apos;s day. Can&apos;t find your answer? We&apos;re one message away.
                </p>

                <div className="brand-promo mt-6 rounded-[26px] p-5 text-cream">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sun">Still deciding?</p>
                  <p className="mt-2 font-serif text-[24px] font-medium italic leading-tight">Talk to a real person.</p>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-cream/75">
                    Tell us who it&apos;s for and your budget. We&apos;ll suggest two or three lovely options — usually within the hour.
                  </p>
                  <div className="mt-4 flex flex-col gap-2.5">
                    <a
                      href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn btn-sun w-full !py-3.5 text-xs"
                    >
                      Chat on WhatsApp <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a href={mailtoLink("A little gifting help, please")} className="btn btn-glass w-full !py-3.5 text-xs">
                      {SITE.email}
                    </a>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/15 pt-4 text-[11px] text-cream/65">
                    <span>{SITE.hours}</span>
                    <span className="hidden h-3 w-px bg-white/20 sm:block" />
                    <span>Port Harcourt, Rivers State</span>
                  </div>
                </div>
              </div>

              <div>
                <FaqAccordion faqs={HOME_FAQS} defaultOpen={0} />
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-1">
                  <p className="text-xs text-muted">31 thoughtful answers on ordering, delivery, personalisation and more.</p>
                  <Link href="/faq" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand transition hover:text-brand-deep">
                    See all FAQs <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
