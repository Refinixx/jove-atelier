"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Mail,
  MessageCircle,
  PenLine,
  Search,
  X,
} from "lucide-react";
import FaqAccordion from "@/components/store/FaqAccordion";
import { FAQ_CATEGORIES } from "@/lib/faqs";
import { DEFAULT_WHATSAPP_MESSAGE, SITE, mailtoLink, whatsappLink } from "@/lib/brand";
import { cn } from "@/lib/format";
import type { FaqItem } from "@/lib/types";

export default function FaqExplorer({ faqs }: { faqs: FaqItem[] }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();
  const categories = ["All", ...FAQ_CATEGORIES];

  const groups = useMemo(() => {
    const wanted = category === "All" ? [...FAQ_CATEGORIES] : [category];
    return wanted
      .map((cat) => ({
        category: cat,
        items: faqs.filter((faq) => {
          if (faq.category !== cat) return false;
          if (!needle) return true;
          return `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase().includes(needle);
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [faqs, category, needle]);

  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  function countFor(cat: string) {
    return cat === "All" ? faqs.length : faqs.filter((faq) => faq.category === cat).length;
  }

  function reset() {
    setQuery("");
    setCategory("All");
  }

  const helpPanel = (
    <div className="brand-promo rounded-[28px] p-5 text-cream sm:p-6">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sun">Still stuck?</p>
      <p className="mt-2 font-serif text-[26px] font-medium italic leading-tight">A real person is on the other end.</p>
      <p className="mt-2.5 text-[12.5px] leading-relaxed text-cream/75">
        Message us on WhatsApp and we&apos;ll help you choose, personalise, or sort out a delivery. We usually reply within the hour during studio hours.
      </p>
      <div className="mt-4 flex flex-col gap-2.5">
        <a
          href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
          target="_blank"
          rel="noreferrer noopener"
          className="btn btn-sun w-full !py-3.5 text-xs"
        >
          <MessageCircle className="h-3.5 w-3.5" /> Chat on WhatsApp <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
        <a href={mailtoLink("A question for Jové Atelier")} className="btn btn-glass w-full !py-3.5 text-xs">
          <Mail className="h-3.5 w-3.5" /> {SITE.email}
        </a>
      </div>
      <div className="mt-4 space-y-1 border-t border-white/15 pt-4 text-[11px] text-cream/65">
        <p>{SITE.hours}</p>
        <p>{SITE.city}, {SITE.region} · Studio visits by appointment</p>
      </div>
      <Link href="/contact" className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-bold text-sun transition hover:text-white">
        Visit the contact page <ChevronRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );

  return (
    <>
      {/* Hero */}
      <section className="px-4 pt-4 sm:px-6 sm:pt-6 xl:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="hero-cream relative isolate overflow-hidden rounded-[32px] border border-line px-6 py-9 sm:rounded-[40px] sm:px-10 sm:py-12 lg:px-14">
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-sun/55 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-brand/[0.07] blur-3xl" />
            <div className="bg-dots-dark pointer-events-none absolute right-0 top-0 h-40 w-56 opacity-50" />
            <div className="relative mx-auto max-w-3xl text-center">
              <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-muted">
                <Link href="/" className="transition hover:text-brand">
                  Home
                </Link>
                <ChevronRight className="h-3 w-3" />
                <span className="text-ink-soft">FAQs</span>
              </nav>
              <p className="eyebrow mt-5 text-brand">The help centre</p>
              <h1 className="mt-2.5 font-display text-[40px] font-bold leading-[0.96] tracking-[-0.054em] text-ink sm:text-[54px] lg:text-[60px]">
                Questions,{" "}
                <span className="font-serif-accent font-normal leading-[0.92] tracking-[-0.02em] text-brand">answered.</span>
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                Ordering, same-day delivery, personalisation, corporate gifting and everything in between. Search below, or browse by topic.
              </p>

              <div className="mx-auto mt-7 flex h-[54px] max-w-xl items-center rounded-full bg-white p-1.5 pl-5 shadow-[0_14px_34px_-24px_rgba(36,23,21,0.35)] transition focus-within:bg-white">
                <Search className="h-4 w-4 shrink-0 text-muted" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search questions — e.g. same-day, branding, returns…"
                  aria-label="Search frequently asked questions"
                  className="min-w-0 flex-1 bg-transparent px-3 text-sm font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted/70"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-cream hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <span className="hidden shrink-0 rounded-full bg-paper px-3.5 py-2 text-[10.5px] font-semibold text-muted sm:inline">
                    {faqs.length} answers
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-[1440px] px-4 pb-16 pt-8 sm:px-6 md:pb-24 xl:px-10">
        <div className="grid gap-8 lg:grid-cols-[268px_minmax(0,1fr)] lg:gap-10">
          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-4">
              <div className="rounded-[28px] border border-line bg-white p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-ink">Browse by topic</p>
                <div className="mt-3.5 space-y-1">
                  {categories.map((cat) => {
                    const active = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-full px-4 py-2.5 text-left text-[12.5px] font-semibold transition",
                          active ? "bg-brand text-cream" : "text-ink-soft hover:bg-cream",
                        )}
                      >
                        {cat === "All" ? "All questions" : cat}
                        <span className="text-[10.5px] font-medium opacity-60">{countFor(cat)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              {helpPanel}
            </div>
          </aside>

          {/* Questions */}
          <div className="min-w-0">
            {/* Mobile topic chips */}
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      "shrink-0 rounded-full border px-3.5 py-2 text-[11.5px] font-semibold transition",
                      active ? "border-brand bg-brand text-cream" : "border-line bg-white text-ink-soft",
                    )}
                  >
                    {cat === "All" ? "All questions" : cat}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 lg:mt-0">
              <p className="text-[13px] font-medium text-ink-soft">
                {total > 0 ? (
                  <>
                    Showing <strong className="font-bold text-ink">{total}</strong> {total === 1 ? "answer" : "answers"}
                    {category !== "All" ? <> in <strong className="font-bold text-ink">{category}</strong></> : null}
                    {needle ? <> for &ldquo;{query.trim()}&rdquo;</> : null}
                  </>
                ) : (
                  <>No answers found for &ldquo;{query.trim()}&rdquo;</>
                )}
              </p>
              {category !== "All" || needle ? (
                <button type="button" onClick={reset} className="text-[11.5px] font-semibold text-brand transition hover:text-brand-deep">
                  Clear search &amp; filters
                </button>
              ) : null}
            </div>

            {groups.length > 0 ? (
              <div className="mt-5 space-y-9">
                {groups.map((group, groupIndex) => (
                  <div key={group.category}>
                    <div className="mb-3 flex items-center justify-between gap-3 px-1">
                      <h2 className="font-display text-[21px] font-bold tracking-[-0.03em] text-ink">{group.category}</h2>
                      <span className="rounded-full bg-white px-3 py-1 text-[10.5px] font-semibold text-muted">
                        {group.items.length} {group.items.length === 1 ? "question" : "questions"}
                      </span>
                    </div>
                    <FaqAccordion
                      // Remount when the filter/search changes so the first matching question opens.
                      key={`${category}-${needle}-${group.category}-${group.items.length}`}
                      faqs={group.items}
                      defaultOpen={groupIndex === 0 ? 0 : null}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-5 flex flex-col items-center rounded-[28px] border border-dashed border-line bg-white px-6 py-14 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Search className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-[24px] font-bold tracking-[-0.04em] text-ink">
                  We couldn&apos;t find that{" "}
                  <span className="font-serif-accent font-normal text-brand">exact answer.</span>
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                  Try a shorter phrase, browse all questions, or send us a message — we&apos;d love to help.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <button type="button" onClick={reset} className="btn btn-light !px-5 !py-3.5 text-xs">
                    View all questions
                  </button>
                  <a
                    href={whatsappLink(DEFAULT_WHATSAPP_MESSAGE)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn-primary !px-5 !py-3.5 text-xs"
                  >
                    Ask us on WhatsApp <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}

            {/* Reassurance strip */}
            <div className="mt-9 flex flex-col items-start justify-between gap-4 rounded-[26px] bg-white p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <PenLine className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">Planning corporate or bulk gifting?</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted">Branding, lead times and multi-address delivery have their own page.</p>
                </div>
              </div>
              <Link href="/corporate" className="btn btn-dark shrink-0 !px-5 !py-3.5 text-xs">
                Corporate gifting <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Mobile help */}
            <div className="mt-6 lg:hidden">{helpPanel}</div>
          </div>
        </div>
      </section>
    </>
  );
}
