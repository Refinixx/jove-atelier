"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, ChevronUp, PenLine, Sparkles } from "lucide-react";
import { cn, formatNaira } from "@/lib/format";

const TIERS = [
  { id: "petite", name: "Petite", from: 35000, picks: "3 picks" },
  { id: "signature", name: "Signature", from: 52000, picks: "4–5 picks" },
  { id: "grand", name: "Grand", from: 70500, picks: "5–8 picks" },
] as const;

type TierId = (typeof TIERS)[number]["id"];
type Currency = "NGN" | "USD";

const USD_RATE = 1550;
const MAX_BOXES = 999;
const MAX_NGN = 50_000_000;

function StepperPill({
  children,
  onIncrease,
  onDecrease,
  increaseLabel,
  decreaseLabel,
}: {
  children: ReactNode;
  onIncrease: () => void;
  onDecrease: () => void;
  increaseLabel: string;
  decreaseLabel: string;
}) {
  return (
    <span className="inline-flex h-[1.34em] items-center rounded-full bg-[#64212d] pl-4 pr-1.5 align-middle text-[0.86em] font-bold leading-none text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-200 hover:bg-[#712533]">
      {children}
      <span className="ml-1.5 flex flex-col">
        <button
          type="button"
          onClick={onIncrease}
          aria-label={increaseLabel}
          className="flex h-[0.56em] w-5 items-center justify-center rounded-full text-cream/65 transition hover:bg-white/10 hover:text-sun active:scale-90"
        >
          <ChevronUp className="h-[0.42em] w-[0.42em]" strokeWidth={3} />
        </button>
        <button
          type="button"
          onClick={onDecrease}
          aria-label={decreaseLabel}
          className="flex h-[0.56em] w-5 items-center justify-center rounded-full text-cream/65 transition hover:bg-white/10 hover:text-sun active:scale-90"
        >
          <ChevronDown className="h-[0.42em] w-[0.42em]" strokeWidth={3} />
        </button>
      </span>
    </span>
  );
}

export default function GiftCalculator() {
  const [count, setCount] = useState(3);
  const [tierId, setTierId] = useState<TierId>("signature");
  const [priceNgn, setPriceNgn] = useState(52000);
  const [currency, setCurrency] = useState<Currency>("NGN");

  const tier = TIERS.find((item) => item.id === tierId) ?? TIERS[1];
  const usdUnit = Math.max(0, Math.round(priceNgn / USD_RATE));
  const unit = currency === "NGN" ? priceNgn : usdUnit;
  const total = unit * count;
  const unitStep = currency === "NGN" ? 1000 : 5;

  function money(value: number): string {
    return currency === "NGN" ? formatNaira(value) : "$" + value.toLocaleString("en-US");
  }

  function changeCount(next: number) {
    setCount(Math.max(1, Math.min(MAX_BOXES, Math.round(Number.isFinite(next) ? next : 1))));
  }

  function changeCountText(raw: string) {
    const digits = raw.replace(/[^\d]/g, "");
    if (!digits) return;
    changeCount(Number(digits));
  }

  function changePrice(nextNgn: number) {
    setPriceNgn(Math.max(0, Math.min(MAX_NGN, Math.round(nextNgn))));
  }

  function changePriceText(raw: string) {
    const digits = raw.replace(/[^\d]/g, "");
    const value = digits ? Number(digits) : 0;
    changePrice(currency === "NGN" ? value : value * USD_RATE);
  }

  function stepPrice(direction: 1 | -1) {
    changePrice(priceNgn + direction * unitStep * (currency === "USD" ? USD_RATE : 1));
  }

  function chooseTier(nextId: TierId) {
    setTierId(nextId);
    const next = TIERS.find((item) => item.id === nextId);
    if (next) setPriceNgn(next.from);
  }

  return (
    <section id="gift-calculator" className="mx-auto mt-16 max-w-[1440px] scroll-mt-28 px-4 sm:px-6 md:mt-24 xl:px-10">
      <div className="grain relative isolate overflow-hidden rounded-[32px] bg-[#1a1412] px-5 py-16 text-cream shadow-soft sm:rounded-[40px] sm:px-10 sm:py-20 lg:py-24">
        <div className="pointer-events-none absolute -bottom-48 left-[-12%] h-[80%] w-[60%] rounded-full bg-brand/55 blur-[120px]" />
        <div className="pointer-events-none absolute -right-24 top-1/3 h-[60%] w-[42%] rounded-full bg-[#c2934d]/20 blur-[120px]" />
        <div className="bg-dots pointer-events-none absolute left-0 top-0 h-44 w-56 opacity-25" />

        <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-2 text-[11px] font-bold tracking-[0.02em] text-cream/85">
            <Sparkles className="h-3.5 w-3.5 text-sun" /> Ask Jové
          </span>

          <h2 className="mt-6 max-w-3xl text-balance font-display text-[36px] font-bold leading-[1.02] tracking-[-0.05em] text-cream sm:text-[52px] lg:text-[62px]">
            What would your gift list cost?
          </h2>

          <p className="mt-8 max-w-4xl text-balance font-display text-[26px] font-bold leading-[1.55] tracking-[-0.035em] text-cream/40 sm:mt-10 sm:text-[35px] sm:leading-[1.55] lg:text-[42px]">
            If I send{" "}
            <StepperPill
              onIncrease={() => changeCount(count + 1)}
              onDecrease={() => changeCount(count - 1)}
              increaseLabel="Add another gift box"
              decreaseLabel="Remove one gift box"
            >
              <input
                type="text"
                inputMode="numeric"
                aria-label="Number of gift boxes"
                value={count}
                onChange={(event) => changeCountText(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
                className="calc-input bg-transparent p-0 text-center font-bold text-cream outline-none"
                style={{ width: `${Math.max(1, String(count).length) + 0.25}ch` }}
              />
            </StepperPill>{" "}
            <span className="relative inline-flex h-[1.34em] items-center rounded-full bg-[#64212d] align-middle text-[0.86em] font-bold leading-none text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-200 hover:bg-[#712533]">
              <select
                aria-label="Box type"
                value={tierId}
                onChange={(event) => chooseTier(event.target.value as TierId)}
                className="h-full cursor-pointer appearance-none bg-transparent py-0 pl-4 pr-9 font-bold text-cream outline-none"
              >
                {TIERS.map((item) => (
                  <option key={item.id} value={item.id} className="bg-[#241714] text-cream">
                    {item.name} {count === 1 ? "box" : "boxes"}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 h-[0.55em] w-[0.55em] text-sun" strokeWidth={2.6} />
            </span>{" "}
            at{" "}
            <StepperPill
              onIncrease={() => stepPrice(1)}
              onDecrease={() => stepPrice(-1)}
              increaseLabel="Increase price per box"
              decreaseLabel="Decrease price per box"
            >
              <span className="text-sun">{currency === "NGN" ? "₦" : "$"}</span>
              <input
                type="text"
                inputMode="numeric"
                aria-label="Price per box"
                value={unit}
                onChange={(event) => changePriceText(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
                className="calc-input bg-transparent p-0 text-center font-bold text-cream outline-none"
                style={{ width: `${Math.max(1, String(unit).length) + 0.25}ch` }}
              />
            </StepperPill>{" "}
            each, you&apos;ll spend
          </p>

          <p className="mt-7 flex items-center justify-center gap-2 text-[12px] font-medium text-cream/40">
            <PenLine className="h-3.5 w-3.5" /> Tap the highlighted values to change the numbers
          </p>

          <div className="mt-7 inline-flex items-center gap-1 rounded-full bg-white/[0.06] p-1" role="group" aria-label="Display currency">
            {(["NGN", "USD"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setCurrency(option)}
                aria-pressed={currency === option}
                className={cn(
                  "rounded-full px-5 py-2 text-[11.5px] font-bold tracking-[0.08em] transition",
                  currency === option ? "bg-cream text-brand-deep shadow-sm" : "text-cream/50 hover:text-cream",
                )}
              >
                {option}
              </button>
            ))}
          </div>

          {/* Result */}
          <div className="mt-10 w-full max-w-3xl rounded-[30px] bg-white/[0.055] px-5 py-9 sm:rounded-[38px] sm:px-10 sm:py-11">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-cream/45">Your gift budget</p>
            <p
              aria-live="polite"
              className="mt-3 break-words font-display text-[54px] font-bold leading-none tracking-[-0.06em] text-cream sm:text-[84px] lg:text-[98px]"
            >
              {money(total)}
            </p>
            <p className="mx-auto mt-5 max-w-xl text-[14px] leading-relaxed text-cream/70 sm:text-[15px]">
              That&apos;s <strong className="font-bold text-cream">{money(unit)}</strong> per {tier.name} {count === 1 ? "box" : "boxes"} — hand-wrapped with a handwritten note.
            </p>
            <p className="mx-auto mt-2 max-w-xl text-[11.5px] leading-relaxed text-cream/40">
              Estimates based on complete boxes with minimum picks. Delivery is calculated at checkout. USD is indicative at ₦1,550 = $1; the final quote is in Naira.
            </p>
          </div>

          <div className="mt-9 flex flex-col items-center gap-3">
            <Link
              href="/build-a-box"
              className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-cream px-7 text-sm font-bold text-brand-deep transition hover:bg-white active:scale-[0.98]"
            >
              Start gifting now <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/shop" className="text-[12px] font-medium text-cream/40 underline-offset-4 transition hover:text-cream hover:underline">
              or explore ready-to-gift boxes
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
