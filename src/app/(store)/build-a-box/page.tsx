import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronRight, Gift, PenLine, Sparkles, Truck } from "lucide-react";
import BuildABox from "@/components/store/BuildABox";
import SmartImage from "@/components/SmartImage";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappLink } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Build your own gift box",
  description:
    "Build a custom gift box with Jové Atelier in Port Harcourt. Pick from our studio favourites to add to cart and check out, or send a custom gift request on WhatsApp for a tailored quote. Boxes from ₦35,000.",
  alternates: { canonical: "/build-a-box" },
};

const HIGHLIGHTS = ["From ₦35,000", "Ready in 24–48 hours", "Handwritten note included"];

const NEXT_STEPS = [
  { number: "01", title: "You build it", text: "Choose a box, fill it with their favourites and add a note. Everything updates live as you go." },
  { number: "02", title: "We confirm on WhatsApp", text: "Our concierge confirms stock, delivery date and payment details — usually within the hour." },
  { number: "03", title: "We wrap it by hand", text: "Tissue, your chosen ribbon, a hand-tied bow and your note written in ink in our Port Harcourt studio." },
  { number: "04", title: "We deliver it", text: "Same-day across Port Harcourt when confirmed before 12 noon, or nationwide in 2–4 working days." },
];

export default function BuildABoxPage() {
  return (
    <>
      {/* Hero */}
      <section className="px-4 pt-4 sm:px-6 sm:pt-6 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="hero-cream relative isolate overflow-hidden rounded-[32px] border border-line px-6 py-8 sm:rounded-[40px] sm:px-10 sm:py-11 lg:px-14 lg:py-14">
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-sun/55 blur-3xl" />
            <div className="bg-dots-dark pointer-events-none absolute right-0 top-0 h-40 w-56 opacity-50" />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <div>
                <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                  <Link href="/" className="transition hover:text-brand">
                    Home
                  </Link>
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-ink-soft">Build a box</span>
                </nav>

                <p className="eyebrow mt-6 text-brand">The gift builder</p>
                <h1 className="mt-2.5 font-display text-[40px] font-bold leading-[0.96] tracking-[-0.054em] text-ink sm:text-[54px] lg:text-[62px]">
                  Build a box.
                  <span className="block font-serif-accent font-normal leading-[0.92] tracking-[-0.02em] text-brand">Make it theirs.</span>
                </h1>
                <p className="mt-5 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                  Nobody knows them like you do. Choose the keepsake box, fill it with things they&apos;ll genuinely use and love, add a handwritten note and pick the ribbon. We&apos;ll wrap it all by hand in Port Harcourt.
                </p>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  {HIGHLIGHTS.map((item) => (
                    <span key={item} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-[11.5px] font-semibold text-ink-soft">
                      <Check className="h-3.5 w-3.5 text-brand" strokeWidth={2.6} /> {item}
                    </span>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a href="#builder" className="btn btn-primary !px-6 !py-4">
                    <Gift className="h-4 w-4" /> Start building
                  </a>
                  <a
                    href={whatsappLink(`Hello Jové Atelier! I'd love help building a custom gift box. ${DEFAULT_WHATSAPP_MESSAGE}`)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn-light !px-6 !py-4"
                  >
                    Ask a concierge <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[480px]">
                <div className="relative aspect-[5/4] overflow-hidden rounded-[32px] border-[5px] border-white bg-cream shadow-soft sm:rounded-[38px]">
                  <SmartImage
                    src="/images/build-a-box.webp"
                    alt="A flat lay of gift wrapping ribbon, a keepsake box and treats for building a custom Jové Atelier box"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>
                <div className="animate-float absolute -left-2 -top-4 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2.5 text-[11.5px] font-bold text-brand-deep shadow-card sm:left-4">
                  <Sparkles className="h-3.5 w-3.5 text-brand" /> 12 little luxuries to choose from
                </div>
                <div className="absolute -bottom-5 right-3 rounded-[22px] bg-brand p-4 text-cream shadow-float sm:right-6">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-sun">
                    <PenLine className="h-3.5 w-3.5" /> Always included
                  </p>
                  <p className="mt-1.5 font-serif text-[20px] font-medium italic leading-tight">Tissue, ribbon &amp; a handwritten note.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Builder */}
      <section id="builder" className="mx-auto max-w-[1440px] scroll-mt-28 px-4 pt-12 sm:px-6 md:pt-16 xl:px-10">
        <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-brand">Your turn</p>
            <h2 className="mt-2 font-display text-[30px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[38px]">
              Three little steps to{" "}
              <span className="font-serif-accent font-normal text-brand">the perfect box.</span>
            </h2>
          </div>
          <p className="max-w-sm text-[12.5px] leading-relaxed text-muted">
            Everything updates live. Nothing is charged until our concierge confirms your box, delivery and payment on WhatsApp.
          </p>
        </div>
        <BuildABox />
      </section>

      {/* What happens next */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 xl:px-10">
        <div className="rounded-[32px] bg-white p-6 sm:rounded-[40px] sm:p-10 lg:p-12">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-brand">From screen to doorstep</p>
              <h2 className="mt-2 font-display text-[30px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[38px]">
                What happens{" "}
                <span className="font-serif-accent font-normal text-brand">after you add to bag.</span>
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-[11.5px] font-semibold text-ink-soft">
              <Truck className="h-3.5 w-3.5 text-brand" /> Same-day cut-off {`12 noon WAT`}
            </span>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {NEXT_STEPS.map((item) => (
              <div key={item.number} className="rounded-[26px] border border-line bg-paper/50 p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand font-display text-xs font-bold text-cream">{item.number}</span>
                <h3 className="mt-4 font-display text-[19px] font-bold tracking-[-0.03em] text-ink">{item.title}</h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{item.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[26px] bg-brand-soft/60 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-bold text-brand-deep">Building boxes for a team or an event?</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-brand/80">
                We can customise, brand and deliver to multiple addresses. Tell us the brief and we&apos;ll send a proposal within 48 hours.
              </p>
            </div>
            <Link href="/corporate" className="btn btn-primary shrink-0 !px-5 !py-3.5 text-xs">
              Corporate gifting <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
