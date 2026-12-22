"use client";

import Link from "next/link";
import { ArrowRight, Check, CloudOff, Download, Monitor, Share, ShieldCheck, Smartphone, WifiOff } from "lucide-react";
import Logo from "@/components/Logo";
import { usePwa } from "@/components/providers/PwaProvider";

const STEPS = [
  { icon: Monitor, title: "Chrome / Edge desktop", copy: "Click the install icon in the address bar, or open Menu → Cast, save and share → Install page as app." },
  { icon: Smartphone, title: "Android", copy: "Open the browser menu and choose Install app or Add to Home screen." },
  { icon: Share, title: "iPhone / iPad", copy: "In Safari tap Share, scroll down and choose Add to Home Screen." },
];

export default function DownloadView() {
  const { canInstall, isInstalled, isOnline, swReady, promptInstall } = usePwa();

  const installStatus = isInstalled ? "Installed" : canInstall ? "Ready — one click" : "Browser menu";

  return (
    <div className="relative min-h-screen overflow-hidden bg-paper text-ink">
      <div className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-brand-soft opacity-70 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-28 h-[420px] w-[420px] rounded-full bg-sun/20 blur-3xl" />

      <header className="relative z-10 mx-auto flex h-[74px] w-full max-w-6xl items-center justify-between gap-3 px-4 md:px-8">
        <Logo className="text-[30px]" />
        <div className="flex items-center gap-2">
          <Link href="/" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-[10.5px] font-extrabold text-ink-soft transition hover:border-brand/30 hover:text-brand">
            Back to boutique
          </Link>
          <Link href="/shop" className="hidden h-9 items-center gap-1.5 rounded-full bg-brand px-3.5 text-[10.5px] font-extrabold text-cream transition hover:bg-brand-deep sm:inline-flex">
            Shop gifts <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 md:px-8">
        <div className="rounded-[34px] border border-line/70 bg-white p-5 shadow-[0_46px_110px_-64px_rgba(36,23,21,0.4)] sm:p-7 md:rounded-[40px] md:p-9">
          <div className="grid items-center gap-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
            <section className="min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand-soft px-3 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-brand">
                <Download className="h-3 w-3" /> Jové Atelier app · Progressive Web App
              </span>
              <h1 className="mt-4 font-display text-[36px] leading-[1.02] font-bold tracking-[-0.04em] text-ink sm:text-[44px] md:text-[50px]">
                Gift beautifully.
                <span className="mt-1 block font-serif text-[1.08em] leading-[0.95] font-normal italic tracking-[-0.02em] text-brand">
                  installed &amp; offline.
                </span>
              </h1>
              <p className="mt-4 max-w-lg text-[13.5px] leading-relaxed font-medium text-ink-soft/80 md:text-[14px]">
                Install Jové Atelier as a real app on your desktop or phone. It opens in its own window with the same boutique,
                saved bag, wishlist and gift builder — and keeps working when you go offline.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void promptInstall()}
                  className="inline-flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-brand px-6 text-[13px] font-extrabold text-cream shadow-[0_18px_40px_-18px_rgba(111,31,43,0.75)] transition hover:bg-brand-deep"
                >
                  <Download className="h-4 w-4" /> {isInstalled ? "Jové Atelier installed" : "Install Jové Atelier app"}
                </button>
                <Link href="/" className="inline-flex h-[52px] items-center justify-center gap-2 rounded-2xl border border-line bg-white px-6 text-[13px] font-extrabold text-ink transition hover:border-brand/30 hover:text-brand">
                  Open boutique
                </Link>
              </div>
              <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] font-semibold text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand" /> Free install
                </span>
                <span>·</span> No app store needed
                <span>·</span> Works on any HTTPS host
              </p>

              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {[
                  { icon: Download, title: "One-click install", copy: "Add to desktop, dock, home screen or app list." },
                  { icon: WifiOff, title: "Works offline", copy: "Cached pages open even when you're offline." },
                  { icon: Monitor, title: "Desktop + mobile", copy: "Responsive standalone window on every device." },
                  { icon: CloudOff, title: "Auto-updates", copy: "New versions install quietly in the background." },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3 rounded-[20px] border border-line bg-paper/60 px-3.5 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-brand">
                      <item.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-extrabold text-ink">{item.title}</p>
                      <p className="mt-0.5 text-[10px] leading-relaxed font-medium text-muted">{item.copy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="min-w-0">
              <div className="relative overflow-hidden rounded-[30px] border border-line/80 bg-cream/70 p-3 sm:p-5">
                <div className="relative overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_30px_70px_-45px_rgba(36,23,21,0.4)]">
                  <div className="flex items-center gap-2 border-b border-line/70 bg-cream/70 px-3.5 py-2.5">
                    <span className="flex gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b5e]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-sun" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#34c759]" />
                    </span>
                    <span className="mx-auto hidden items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-[9px] font-bold text-muted sm:inline-flex">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Jové Atelier app · installed
                    </span>
                    <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[8.5px] font-extrabold text-brand sm:ml-0">
                      <Check className="h-2.5 w-2.5" strokeWidth={3.4} /> Standalone
                    </span>
                  </div>
                  <div className="bg-espresso px-5 py-7 text-cream">
                    <Logo variant="light" className="text-[40px]" />
                    <div className="mt-6 grid grid-cols-2 gap-2.5">
                      {["Shop gifts", "Build a box", "Your bag", "Wishlist"].map((label) => (
                        <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-3 text-[11px] font-bold text-cream/90">
                          {label}
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 flex items-center justify-between rounded-2xl bg-sun px-4 py-3 text-ink">
                      <div>
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-ink/60">App status</p>
                        <p className="text-[12px] font-extrabold">{swReady ? "Offline ready" : isOnline ? "Preparing cache…" : "Offline"}</p>
                      </div>
                      <span className="rounded-full bg-espresso px-2.5 py-1 text-[9px] font-extrabold text-cream">{installStatus}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                {STEPS.map((step) => (
                  <div key={step.title} className="rounded-2xl border border-line bg-paper/60 p-3">
                    <step.icon className="h-4 w-4 text-brand" />
                    <p className="mt-2 text-[10.5px] font-extrabold text-ink">{step.title}</p>
                    <p className="mt-1 text-[9.5px] leading-relaxed text-muted">{step.copy}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
