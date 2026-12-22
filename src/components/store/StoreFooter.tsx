import type { CSSProperties } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import FooterLinkGroups, { type FooterLinkGroup } from "@/components/store/FooterLinkGroups";
import NewsletterForm from "@/components/store/NewsletterForm";
import { SITE, whatsappLink, DEFAULT_WHATSAPP_MESSAGE } from "@/lib/brand";

const WORDMARK = ["J", "o", "v", "é"];

function SocialIcon({ name, className }: { name: "instagram" | "whatsapp" | "mail"; className?: string }) {
  if (name === "instagram") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (name === "whatsapp") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.4L4 20.3l1.4-4A8.4 8.4 0 1 1 20.5 11.6z" />
        <path d="M9 8.7c.2 2.9 2.4 5.1 5.3 5.3.6 0 1-.4 1-.9v-1.2l-2-.7-.9.9c-1-.5-1.8-1.3-2.3-2.3l.9-.9-.7-2H9.9c-.5 0-.9.4-.9 1z" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export default function StoreFooter() {
  const year = new Date().getFullYear();

  const groups: FooterLinkGroup[] = [
    {
      title: "Shop",
      links: [
        { label: "Shop all gifts", href: "/shop" },
        { label: "Best sellers", href: "/shop?collection=best-sellers" },
        { label: "New arrivals", href: "/shop?collection=new" },
        { label: "Gifts under ₦50k", href: "/shop?collection=under-50k" },
        { label: "Build your own box", href: "/build-a-box" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "Our story", href: "/about" },
        { label: "Corporate gifting", href: "/corporate" },
        { label: "Reviews", href: "/reviews" },
        { label: "Contact us", href: "/contact" },
      ],
    },
    {
      title: "Help",
      links: [
        { label: "FAQs", href: "/faq" },
        { label: "Delivery & returns", href: "/faq" },
        { label: "Gift notes", href: "/faq" },
        { label: "Your bag", href: "/cart" },
        { label: "Wishlist", href: "/wishlist" },
        { label: "Download app", href: "/download" },
      ],
    },
    {
      title: "Visit",
      links: [
        { label: "Port Harcourt studio", href: "/contact" },
        { label: "WhatsApp us", href: whatsappLink(DEFAULT_WHATSAPP_MESSAGE), external: true },
        { label: "Instagram", href: SITE.instagram, external: true },
        { label: SITE.email, href: `mailto:${SITE.email}` },
        { label: "Store admin", href: "/admin" },
      ],
    },
  ];

  return (
    <footer className="footer-grain relative isolate overflow-hidden bg-espresso text-cream">
      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10">
        {/* Newsletter strip */}
        <div className="flex flex-col gap-5 border-b border-white/[0.08] py-10 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:py-12">
          <div>
            <p className="eyebrow text-sun">The Atelier List</p>
            <h2 className="mt-2.5 font-display text-[28px] font-bold leading-[1.03] tracking-[-0.04em] sm:text-[34px]">
              First to know.{" "}
              <span className="font-serif-accent font-normal text-sun">First to gift.</span>
            </h2>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#bda9a0]">
              New collections, seasonal edits and private studio notes — twice a month, never noise.
            </p>
          </div>
          <div className="w-full max-w-md">
            <NewsletterForm variant="dark" />
          </div>
        </div>

        {/* Brand + link columns */}
        <div className="grid gap-x-8 gap-y-2 pb-2 pt-10 lg:grid-cols-[1.55fr_1fr_1fr_1fr_1fr] lg:gap-y-0 lg:pb-0 lg:pt-16">
          <div className="max-w-[320px] pb-5 lg:pb-0">
            <Link href="/" aria-label="Jové Atelier home" className="inline-flex">
              <Logo variant="light" className="text-[38px]" />
            </Link>
            <p className="mt-5 text-[15px] leading-[1.65] text-[#bda9a0]">
              Thoughtfully curated gifts, hand-wrapped in Port Harcourt and delivered to the people who matter most — across Nigeria and beyond.
            </p>

            <div className="mt-6 flex flex-col gap-1.5 text-[15px]">
              <span className="font-semibold text-cream">Need a hand choosing?</span>
              <a
                href={`mailto:${SITE.email}`}
                className="w-fit text-[#e8d9cb] underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                {SITE.email}
              </a>
              <span className="mt-0.5 text-[13px] text-[#9b8379]">{SITE.hours}</span>
              <span className="text-[13px] text-[#9b8379]">Port Harcourt, Rivers State · By appointment</span>
            </div>

            <div className="mt-6 flex items-center gap-2.5">
              {[
                { name: "instagram" as const, label: "Jové Atelier on Instagram", href: SITE.instagram },
                { name: "whatsapp" as const, label: "Chat with Jové Atelier on WhatsApp", href: whatsappLink(DEFAULT_WHATSAPP_MESSAGE) },
                { name: "mail" as const, label: "Email Jové Atelier", href: `mailto:${SITE.email}` },
              ].map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target={social.name === "mail" ? undefined : "_blank"}
                  rel="noreferrer noopener"
                  aria-label={social.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#3f2c26] text-[#d9c7bb] transition-all duration-300 hover:-translate-y-0.5 hover:border-sun hover:bg-white/[0.04] hover:text-sun"
                >
                  <SocialIcon name={social.name} className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>

          <FooterLinkGroups groups={groups} />
        </div>

        {/* Copyright row */}
        <div className="mt-10 flex flex-col gap-3 border-t border-[#3a2722] py-6 text-sm text-[#9b8379] sm:flex-row sm:items-center sm:justify-between lg:mt-14">
          <p>© {year} {SITE.legalName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
            <span>Secure payments · Naira (₦)</span>
            <span className="hidden h-3 w-px bg-white/15 sm:block" />
            <span>Hand-wrapped in Port Harcourt, delivered nationwide</span>
          </div>
        </div>
      </div>

      {/* Giant interactive wordmark */}
      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 pb-[calc(98px+env(safe-area-inset-bottom))] pt-2 sm:px-8 lg:px-10 lg:pb-10">
        <div className="jt-watermark flex w-full select-none items-end justify-between" role="img" aria-label="Jové Atelier wordmark">
          {WORDMARK.map((letter, index) => (
            <span key={`${letter}-${index}`} className="jt-letter" style={{ "--jt-i": index } as CSSProperties} aria-hidden="true">
              <span className="jt-glyph">{letter}</span>
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.32em] text-[#6d574e]">
          <span>Atelier</span>
          <span className="hidden sm:inline">...the art of giving</span>
          <span>Port Harcourt</span>
        </div>
      </div>
    </footer>
  );
}
