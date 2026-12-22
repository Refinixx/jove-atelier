import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Gift, MapPin, PenLine, Truck } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import ShopCatalog, { DEFAULT_SHOP_FILTERS, type ShopFilters } from "@/components/store/ShopCatalog";
import { listCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop all gifts",
  description:
    "Shop curated gift boxes, hampers, home keepsakes and corporate gifts from Jové Atelier in Port Harcourt. Filter by occasion, recipient and budget — same-day delivery in Port Harcourt.",
  alternates: { canonical: "/shop" },
};

type SearchParams = Record<string, string | string[] | undefined>;

function pick(params: SearchParams, key: string): string {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const initialFilters: ShopFilters = {
    ...DEFAULT_SHOP_FILTERS,
    category: pick(params, "category"),
    occasion: pick(params, "occasion"),
    recipient: pick(params, "recipient"),
    budget: pick(params, "price"),
    collection: pick(params, "collection"),
    sort: pick(params, "sort") || "featured",
    q: pick(params, "q"),
  };

  const products = listCatalog();
  return (
    <>
      {/* Hero */}
      <section className="px-4 pt-4 sm:px-6 sm:pt-6 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="hero-cream relative isolate overflow-hidden rounded-[32px] border border-line px-6 py-8 sm:rounded-[40px] sm:px-10 sm:py-10 lg:px-14 lg:py-12">
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-sun/55 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-brand/[0.08] blur-3xl" />
            <div className="bg-dots-dark pointer-events-none absolute right-0 top-0 h-40 w-52 opacity-50" />

            <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                  <Link href="/" className="transition hover:text-brand">
                    Home
                  </Link>
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-ink-soft">All gifts</span>
                </nav>

                <p className="eyebrow mt-6 text-brand">The gift collection</p>
                <h1 className="mt-2.5 max-w-2xl font-display text-[38px] font-bold leading-[0.98] tracking-[-0.052em] text-ink sm:text-[52px] lg:text-[58px]">
                  Everything good,{" "}
                  <span className="font-serif-accent font-normal leading-[0.95] tracking-[-0.02em] text-brand">
                    beautifully wrapped.
                  </span>
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                  Curated gift boxes, generous hampers and client-ready sets — each one hand-wrapped in Port Harcourt with a handwritten note. Use the filters to find the perfect thing.
                </p>

                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5 text-[11.5px] font-semibold text-ink-soft">
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-brand" /> Same-day in Port Harcourt
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-brand" /> Nationwide &amp; international
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <PenLine className="h-3.5 w-3.5 text-brand" /> Handwritten note included
                  </span>
                </div>
              </div>

              {/* Editorial collage */}
              <div className="relative mx-auto hidden h-[230px] w-full max-w-[380px] lg:block" aria-hidden="true">
                <div className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/10" />
                <div className="absolute left-0 top-7 h-[190px] w-[138px] -rotate-6 overflow-hidden rounded-[24px] border-[4px] border-white bg-cream shadow-card">
                  <SmartImage src="/images/cat-her.webp" alt="" fill sizes="140px" className="object-cover" />
                </div>
                <div className="absolute left-1/2 top-2 z-10 h-[204px] w-[148px] -translate-x-1/2 overflow-hidden rounded-[24px] border-[4px] border-white bg-cream shadow-soft">
                  <SmartImage src="/images/cat-celebrate.webp" alt="" fill sizes="150px" className="object-cover" />
                </div>
                <div className="absolute right-0 top-7 h-[190px] w-[138px] rotate-6 overflow-hidden rounded-[24px] border-[4px] border-white bg-cream shadow-card">
                  <SmartImage src="/images/cat-him.webp" alt="" fill sizes="140px" className="object-cover" />
                </div>
                <div className="animate-float absolute -bottom-1 right-3 z-20 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-[11px] font-bold text-cream shadow-warm">
                  <Gift className="h-3.5 w-3.5 text-sun" /> 12 gifts, endlessly giftable
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalogue */}
      <ShopCatalog initialFilters={initialFilters} products={products} />
    </>
  );
}
