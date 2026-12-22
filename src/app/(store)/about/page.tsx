import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Gift,
  Heart,
  HeartHandshake,
  MapPin,
  Sparkles,
  Star,
} from "lucide-react";
import ReviewsMarquee from "@/components/store/ReviewsMarquee";
import SmartImage from "@/components/SmartImage";
import { SITE, whatsappLink, DEFAULT_WHATSAPP_MESSAGE } from "@/lib/brand";
import { BRAND_VALUES, PROCESS_STEPS } from "@/lib/content";
import { PRODUCTS } from "@/lib/products";
import { REVIEW_SUMMARY } from "@/lib/reviews";
import { getAllReviews } from "@/lib/review-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "Meet Jové Atelier — a Port Harcourt gifting atelier creating thoughtfully curated gift boxes, hampers and keepsakes, hand-wrapped and delivered across Nigeria and beyond.",
  alternates: { canonical: "/about" },
};

const VALUE_ICONS = {
  sparkles: Sparkles,
  gift: Gift,
  clock: Clock,
  heart: Heart,
} as const;

const STATS = [
  { value: "1,500+", label: "Gifts hand-delivered" },
  { value: "4.9 / 5", label: "Average client rating" },
  { value: "12+", label: "Occasions curated for" },
  { value: "100%", label: "Wrapped by hand" },
];

const PH_AREAS = ["GRA & Old GRA", "Trans Amadi", "Woji", "Rumuomasi", "Eliozu", "Ada George", "Rumuokoro", "Obio-Akpor"];

export default function AboutPage() {
  const reviews = getAllReviews();
  const reviewProducts = PRODUCTS.map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    image: product.image,
    price: product.price,
  }));

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="px-4 pt-4 sm:px-6 sm:pt-6 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="hero-cream relative isolate overflow-hidden rounded-[32px] border border-line px-6 py-10 sm:rounded-[40px] sm:px-10 sm:py-12 lg:px-16 lg:py-16">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sun/65 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-brand/[0.08] blur-3xl" />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" /> About Jové Atelier
                </span>
                <h1 className="mt-6 font-display text-[38px] font-bold leading-[0.98] tracking-[-0.052em] text-ink sm:text-[52px] lg:text-[60px]">
                  Good gifts should feel{" "}
                  <span className="font-serif-accent font-normal leading-[0.95] tracking-[-0.02em] text-brand">
                    like a hug you can hold.
                  </span>
                </h1>
                <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-soft">
                  Jové Atelier is a gifting house in Port Harcourt with one simple obsession: making the act of giving feel as beautiful as the thing inside the box. We curate every item, wrap every gift by hand and write every note in ink.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/shop" className="btn btn-primary !px-6 !py-4">
                    Shop the collection <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/contact" className="btn btn-light !px-6 !py-4">
                    Talk to our team
                  </Link>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[470px]">
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[28px] bg-white shadow-card">
                    <SmartImage src="/images/wrap-detail.webp" alt="Tying a burgundy ribbon on a Jové Atelier gift box" fill priority sizes="(max-width: 1024px) 45vw, 230px" className="object-cover" />
                  </div>
                  <div className="mt-8 space-y-4">
                    <div className="relative aspect-square overflow-hidden rounded-[28px] bg-white shadow-card">
                      <SmartImage src="/images/cat-her.webp" alt="A Jové Atelier gift box with keepsakes and flowers" fill priority sizes="(max-width: 1024px) 45vw, 230px" className="object-cover" />
                    </div>
                    <div className="rounded-[24px] bg-brand p-4 text-cream shadow-warm">
                      <p className="font-display text-[30px] font-bold leading-none tracking-[-0.04em]">1,500+</p>
                      <p className="mt-1.5 text-[11.5px] leading-relaxed text-cream/75">gifts hand-wrapped and delivered with care</p>
                    </div>
                  </div>
                </div>
                <div className="animate-float absolute -bottom-5 left-4 flex items-center gap-3 rounded-[22px] bg-white px-4 py-3 shadow-card">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sun">
                    <Star className="h-4 w-4 fill-brand-deep text-brand-deep" />
                  </span>
                  <div>
                    <p className="text-sm font-bold leading-none text-ink">{REVIEW_SUMMARY.rating} / 5 average</p>
                    <p className="mt-1 text-[10.5px] text-muted">from {REVIEW_SUMMARY.total}+ verified reviews</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== STATS ============================== */}
      <section className="mx-auto mt-6 max-w-[1440px] px-4 sm:px-6 xl:px-10">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[28px] border border-line bg-line lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="bg-white px-5 py-6 text-center sm:px-6 sm:py-7">
              <p className="font-display text-[30px] font-bold leading-none tracking-[-0.04em] text-ink sm:text-[36px]">{stat.value}</p>
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============================== STORY ============================== */}
      <section className="mx-auto mt-16 max-w-[1440px] px-4 sm:px-6 md:mt-24 xl:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[32px] bg-cream shadow-card sm:rounded-[40px]">
              <SmartImage
                src="/images/story-wrapping.webp"
                alt="Hands tying a burgundy satin bow on a Jové Atelier gift box"
                fill
                sizes="(max-width: 1024px) 100vw, 600px"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-2 hidden w-60 rounded-[26px] bg-sun p-5 text-brand-deep shadow-card sm:block lg:-right-6">
              <p className="font-serif text-[22px] font-medium italic leading-tight">&ldquo;A gift should feel like a hug you can hold.&rdquo;</p>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-deep/60">The Jové promise</p>
            </div>
          </div>
          <div>
            <p className="eyebrow text-brand">Our story</p>
            <h2 className="mt-2 font-display text-[32px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[42px]">
              Born in Port Harcourt, for the way{" "}
              <span className="font-serif-accent font-normal text-brand">you give.</span>
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-soft sm:text-[15px]">
              <p>
                Jové Atelier began with a simple observation: in a city as warm and generous as Port Harcourt, gifting often felt rushed. A last-minute hamper. A generic bag. Something picked because it was easy, not because it meant something.
              </p>
              <p>
                We wanted to build the opposite — a small atelier where every box starts with the person receiving it. What do they love? What would make their week? What would they never buy for themselves but secretly want?
              </p>
              <p>
                So we sample everything, edit ruthlessly and wrap each order by hand in our Port Harcourt studio. Today we send gifts to every state in Nigeria and beyond, but we still answer every WhatsApp message ourselves and we still tie every bow like it&apos;s going to our own family.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-2.5">
              {["Curated in-house", "Hand-wrapped, always", "Real human support"].map((tag) => (
                <span key={tag} className="rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-ink-soft">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================== VALUES ============================== */}
      <section id="values" className="mx-auto mt-16 max-w-[1440px] scroll-mt-28 px-4 sm:px-6 md:mt-24 xl:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-brand">What we stand for</p>
            <h2 className="mt-2 font-display text-[32px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[42px]">
              Four things we{" "}
              <span className="font-serif-accent font-normal text-brand">never compromise on.</span>
            </h2>
          </div>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BRAND_VALUES.map((value, index) => {
            const Icon = VALUE_ICONS[value.icon] ?? Sparkles;
            const tints = ["bg-sun", "bg-brand-soft", "bg-[#eef0e3]", "bg-white"];
            const ink = index === 0 ? "text-brand-deep" : "text-ink";
            return (
              <div key={value.title} className={`flex flex-col rounded-[28px] border border-line p-6 ${tints[index % tints.length]}`}>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-serif text-2xl italic text-brand/30">0{index + 1}</span>
                </div>
                <h3 className={`mt-6 font-display text-xl font-bold tracking-[-0.03em] ${ink}`}>{value.title}</h3>
                <p className={`mt-2 text-[13px] leading-relaxed ${index === 0 ? "text-brand-deep/75" : "text-ink-soft"}`}>{value.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================== PROCESS ============================== */}
      <section className="mt-16 bg-white py-16 md:mt-24 md:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-10">
          <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <div>
              <p className="eyebrow text-brand">How we do it</p>
              <h2 className="mt-2 font-display text-[32px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[42px]">
                From first idea{" "}
                <span className="font-serif-accent font-normal text-brand">to final bow.</span>
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
                Every Jové gift follows the same careful rhythm. It&apos;s why our catalogue stays considered — and why our clients keep coming back.
              </p>
              <Link href="/build-a-box" className="btn btn-dark mt-6 !px-5 !py-3.5 text-xs">
                Build a box with us <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {PROCESS_STEPS.map((step) => (
                <div key={step.number} className="rounded-[28px] border border-line bg-paper/60 p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand font-display text-[11px] font-bold text-cream">{step.number}</span>
                    <span className="h-px flex-1 mx-4 bg-line" />
                    <Gift className="h-4 w-4 text-brand/40" />
                  </div>
                  <h3 className="mt-5 font-display text-[21px] font-bold tracking-[-0.03em] text-ink">{step.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================== PORT HARCOURT ============================== */}
      <section className="mt-16 px-4 sm:px-6 md:mt-24 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="brand-promo grain relative isolate overflow-hidden rounded-[32px] p-6 text-cream shadow-soft sm:rounded-[40px] sm:p-10 lg:p-14">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
            <div className="bg-dots pointer-events-none absolute right-0 top-0 h-44 w-56 opacity-35" />
            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
              <div>
                <p className="eyebrow text-sun">Proudly Port Harcourt</p>
                <h2 className="mt-2.5 font-display text-[34px] font-bold leading-[1.0] tracking-[-0.048em] text-cream sm:text-[44px]">
                  Made here.{" "}
                  <span className="font-serif-accent font-normal text-sun">For here.</span> And everywhere after.
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-cream/80 sm:text-[15px]">
                  Port Harcourt is more than our postcode — it&apos;s our standard. We know the roads, the offices and the people, so same-day hand delivery across the city is second nature. And when a gift needs to travel, our courier partners carry the same care across Nigeria and internationally.
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {PH_AREAS.map((area) => (
                    <span key={area} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-[11.5px] font-semibold text-cream/85">
                      <MapPin className="h-3 w-3 text-sun" /> {area}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/contact" className="btn btn-sun !px-6 !py-4">
                    Visit the studio <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn-glass !px-6 !py-4"
                  >
                    Chat on WhatsApp
                  </a>
                </div>
                <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-cream/60">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> {SITE.hours}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5" /> Studio visits by appointment
                  </span>
                </p>
              </div>

              <div className="relative mx-auto w-full max-w-[380px]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[30px] border-[5px] border-white/15 bg-brand-deep shadow-soft sm:rounded-[36px]">
                  <SmartImage
                    src="/images/hero-bag.webp"
                    alt="A kraft Jové Atelier gift bag with burgundy ribbon handles"
                    fill
                    sizes="(max-width: 1024px) 100vw, 380px"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-deep/50 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 rounded-[20px] bg-cream/95 p-4 text-brand-deep backdrop-blur">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand/60">Our promise</p>
                    <p className="mt-1 font-serif text-[21px] font-medium italic leading-tight">
                      If it wouldn&apos;t make our own day, it doesn&apos;t leave the studio.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== REVIEWS ============================== */}
      <div className="mt-16 md:mt-24">
        <ReviewsMarquee reviews={reviews} products={reviewProducts} compact />
      </div>

      {/* ============================== CTA ============================== */}
      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 md:pb-24 xl:px-10">
        <div className="hero-cream flex flex-col items-start justify-between gap-6 rounded-[32px] border border-line p-6 sm:rounded-[40px] sm:p-10 lg:flex-row lg:items-center lg:p-12">
          <div>
            <p className="eyebrow text-brand">Ready when you are</p>
            <h2 className="mt-2.5 font-display text-[32px] font-bold leading-[1.0] tracking-[-0.048em] text-ink sm:text-[42px]">
              Ready to make someone&apos;s{" "}
              <span className="font-serif-accent font-normal text-brand">day?</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
              Shop a ready-to-gift box, build something personal, or tell us the brief and let our concierge curate for you.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-primary !px-6 !py-4">
              Shop all gifts <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/build-a-box" className="btn btn-light !px-6 !py-4">
              <HeartHandshake className="h-4 w-4" /> Build a box
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
