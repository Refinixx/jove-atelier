"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Gift,
  MessageCircle,
  PenLine,
  Plus,
  RotateCcw,
  Send,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useStore } from "@/components/providers/StoreProvider";
import { DEFAULT_WHATSAPP_MESSAGE, SITE, whatsappLink } from "@/lib/brand";
import {
  BUILDER_BOXES,
  BUILDER_GIFTS,
  GIFT_NOTE_TEMPLATES,
  RIBBON_OPTIONS,
} from "@/lib/content";
import { cn, formatNaira, slugify } from "@/lib/format";

const NAME_ON_CARD_PRICE = 2500;

const STEP_LABELS = ["The box", "The gifts", "Finishing touches"];

const TIER_BADGES: Record<string, string> = {
  petite: "Everyday treat",
  signature: "Most loved",
  grand: "Grand gesture",
};

function TierArt({ tier, active }: { tier: string; active: boolean }) {
  const scale = tier === "petite" ? 0.86 : tier === "signature" ? 0.97 : 1.06;
  const ribbon = active ? "#e8ca8c" : "#6f1f2b";
  const ribbonDark = active ? "#b98c47" : "#4b111c";
  const boxTop = active ? "#f8ead4" : "#fbf5ec";
  const boxBottom = active ? "#d6b58b" : "#dbc7ac";
  const id = `tier-art-${tier}`;
  return (
    <svg viewBox="0 0 160 104" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-box`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={boxTop} />
          <stop offset="100%" stopColor={boxBottom} />
        </linearGradient>
        <linearGradient id={`${id}-ribbon`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={ribbonDark} />
          <stop offset="50%" stopColor={ribbon} />
          <stop offset="100%" stopColor={ribbonDark} />
        </linearGradient>
      </defs>
      <ellipse cx="80" cy="93" rx={44 * scale + 8} ry="6.5" fill="#1c1412" opacity="0.2" />
      <g transform={`translate(80 90) scale(${scale}) translate(-80 -90)`}>
        <rect x="38" y="53" width="84" height="34" rx="7" fill={`url(#${id}-box)`} />
        <rect x="38" y="59" width="84" height="5" fill={ribbon} opacity="0.85" />
        <rect x="72" y="49" width="16" height="38" fill={`url(#${id}-ribbon)`} />
        <rect x="33" y="41" width="94" height="14" rx="6" fill={active ? "#fff8eb" : "#f1e5d5"} />
        <rect x="35" y="52" width="90" height="3" rx="1.5" fill="#000" opacity="0.09" />
        <rect x="72" y="41" width="16" height="14" fill={`url(#${id}-ribbon)`} />
        <g transform="translate(80 43)">
          <path d="M -2 2 C -12 12 -20 18 -27 25 C -15 23 -5 15 2 6 Z" fill={ribbonDark} />
          <path d="M 2 2 C 12 12 20 18 27 25 C 15 23 5 15 -2 6 Z" fill={ribbonDark} />
          <path d="M 0 0 C -10 -12 -28 -11 -27 -2 C -25 6 -9 5 0 1 Z" fill={`url(#${id}-ribbon)`} />
          <path d="M 0 0 C 10 -12 28 -11 27 -2 C 25 6 9 5 0 1 Z" fill={`url(#${id}-ribbon)`} />
          <ellipse cx="0" cy="1" rx="4.5" ry="5" fill={ribbonDark} />
        </g>
        <path
          d="M122 22 C123 27 124 28 129 29 C124 30 123 31 122 36 C121 31 120 30 115 29 C120 28 121 27 122 22Z"
          fill={active ? "#f4d99f" : "#c8a57d"}
          opacity={active ? 0.95 : 0.55}
        />
      </g>
    </svg>
  );
}

export default function BuildABox() {
  const { addToCart, setCartOpen, showToast } = useStore();

  const [step, setStep] = useState(0);
  const [boxId, setBoxId] = useState("signature");
  const [selected, setSelected] = useState<string[]>([]);
  const [ribbonId, setRibbonId] = useState<string>("burgundy");
  const [note, setNote] = useState("");
  const [addName, setAddName] = useState(false);
  const [nameOnCard, setNameOnCard] = useState("");
  const [mode, setMode] = useState<"studio" | "custom">("studio");
  const [customName, setCustomName] = useState("");
  const [customOccasion, setCustomOccasion] = useState("");
  const [customBoxes, setCustomBoxes] = useState("20");
  const [customBudget, setCustomBudget] = useState("");
  const [customCity, setCustomCity] = useState("Port Harcourt");
  const [customDetails, setCustomDetails] = useState("");
  const [customError, setCustomError] = useState("");

  const box = BUILDER_BOXES.find((item) => item.id === boxId) ?? BUILDER_BOXES[1];
  const ribbon = RIBBON_OPTIONS.find((item) => item.id === ribbonId) ?? RIBBON_OPTIONS[0];

  const selectedGifts = useMemo(
    () => BUILDER_GIFTS.filter((gift) => selected.includes(gift.id)),
    [selected],
  );
  const slotsUsed = selectedGifts.reduce((sum, gift) => sum + gift.slots, 0);
  const slotsLeft = Math.max(0, box.slots - slotsUsed);
  const picksNeeded = Math.max(0, box.minPicks - selectedGifts.length);
  const isComplete = picksNeeded === 0;
  const giftsTotal = selectedGifts.reduce((sum, gift) => sum + gift.price, 0);
  const nameFee = addName ? NAME_ON_CARD_PRICE : 0;
  const total = box.price + giftsTotal + nameFee;

  function chooseBox(id: string) {
    const nextBox = BUILDER_BOXES.find((item) => item.id === id);
    if (!nextBox) return;
    let used = 0;
    const kept: string[] = [];
    for (const giftId of selected) {
      const gift = BUILDER_GIFTS.find((item) => item.id === giftId);
      if (!gift) continue;
      if (used + gift.slots <= nextBox.slots) {
        kept.push(giftId);
        used += gift.slots;
      }
    }
    if (kept.length !== selected.length) {
      showToast("We trimmed a couple of picks so everything fits your new box.", "info");
    }
    setBoxId(id);
    setSelected(kept);
  }

  function toggleGift(giftId: string) {
    const gift = BUILDER_GIFTS.find((item) => item.id === giftId);
    if (!gift) return;
    if (selected.includes(giftId)) {
      setSelected((current) => current.filter((id) => id !== giftId));
      return;
    }
    if (slotsUsed + gift.slots > box.slots) {
      showToast(`${box.name} is full. Remove a pick or choose a bigger box.`, "info");
      return;
    }
    setSelected((current) => [...current, giftId]);
  }

  function resetBox() {
    setStep(0);
    setBoxId("signature");
    setSelected([]);
    setRibbonId("burgundy");
    setNote("");
    setAddName(false);
    setNameOnCard("");
  }

  function addCustomBox() {
    if (!isComplete) {
      setStep(1);
      showToast(`Add ${picksNeeded} more ${picksNeeded === 1 ? "pick" : "picks"} to complete ${box.name}.`, "info");
      return;
    }
    const cardName = nameOnCard.trim();
    if (addName && cardName.length < 2) {
      setStep(2);
      showToast("Add the name or initials for the card, or switch that option off.", "error");
      return;
    }

    const giftNames = selectedGifts.map((gift) => gift.name).join(", ");
    const meta = [
      box.name,
      `${ribbon.name} ribbon`,
      `${selectedGifts.length} ${selectedGifts.length === 1 ? "pick" : "picks"}: ${giftNames}`,
      addName ? `Name on card: ${cardName}` : "",
    ]
      .filter(Boolean)
      .join(" · ");
    const trimmedNote = note.trim();
    const signature = slugify(`${box.id}-${[...selected].sort().join("-")}-${ribbon.id}-${addName ? cardName : ""}-${trimmedNote.slice(0, 28)}`);
    const id = `custom-${signature || "box"}`;

    addToCart({
      id,
      kind: "custom-box",
      slug: "build-a-box",
      name: `Custom ${box.name}`,
      image: "/images/build-a-box.webp",
      price: total,
      meta,
      note: trimmedNote || undefined,
      customBox: { boxId: box.id, ribbon: ribbon.name, gifts: selected },
    });
    setCartOpen(true);
  }

  function sendCustomRequest(event: React.FormEvent) {
    event.preventDefault();
    setCustomError("");
    if (customDetails.trim().length < 10) {
      setCustomError("Tell us a little more about the gifts you'd like (at least 10 characters).");
      return;
    }
    const boxes = Math.max(1, Math.round(Number(customBoxes) || 1));
    const lines = [
      "Hello Jové Atelier! I'd like a custom gift quote.",
      customName.trim() ? `Name: ${customName.trim()}` : "",
      customOccasion.trim() ? `Occasion: ${customOccasion.trim()}` : "",
      `Number of boxes: ${boxes}`,
      customBudget.trim() ? `Budget per box: ${customBudget.trim()}` : "",
      customCity.trim() ? `Delivery city: ${customCity.trim()}` : "",
      `What I'd like: ${customDetails.trim()}`,
    ].filter(Boolean);
    window.open(whatsappLink(lines.join("\n")), "_blank", "noopener,noreferrer");
    showToast("Opening WhatsApp with your custom request — hit send there and we'll reply with a quote.", "info");
  }

  const modeTabs = (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="inline-flex w-fit rounded-full bg-white p-1.5 shadow-[0_14px_34px_-26px_rgba(36,23,21,0.45)]" role="tablist" aria-label="How would you like to build?">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "studio"}
          onClick={() => setMode("studio")}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition",
            mode === "studio" ? "bg-brand text-cream shadow-warm" : "text-ink-soft hover:bg-paper hover:text-ink",
          )}
        >
          <Gift className="h-3.5 w-3.5" /> Build from the studio
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "custom"}
          onClick={() => setMode("custom")}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition",
            mode === "custom" ? "bg-brand text-cream shadow-warm" : "text-ink-soft hover:bg-paper hover:text-ink",
          )}
        >
          <MessageCircle className="h-3.5 w-3.5" /> Request a custom gift
        </button>
      </div>
      <p className="text-[11.5px] leading-relaxed text-muted">
        {mode === "studio" ? "Pick from our studio favourites and check out instantly." : "Can't see the perfect gift? Tell us what you want and we'll quote it on WhatsApp."}
      </p>
    </div>
  );

  if (mode === "custom") {
    return (
      <div>
        {modeTabs}
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-8">
          <div className="min-w-0 rounded-[30px] border border-line bg-white p-5 sm:p-7">
            <p className="eyebrow text-brand">Custom gift request</p>
            <h2 className="mt-2 font-display text-[27px] font-bold leading-[1.04] tracking-[-0.04em] text-ink sm:text-[32px]">
              Tell us what you have in mind.{" "}
              <span className="font-serif-accent font-normal text-brand">We&apos;ll send a quote on WhatsApp.</span>
            </h2>
            <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted">
              Looking for something outside our studio picks — a specific item, a larger quantity, branded gifts or a bespoke hamper? Describe it here and we&apos;ll reply on WhatsApp with a tailored quote, including delivery.
            </p>

            <form onSubmit={sendCustomRequest} noValidate className="mt-6 space-y-4">
              {customError ? <div role="alert" className="rounded-2xl bg-[#f9e3e0] px-4 py-3 text-xs font-medium leading-relaxed text-[#9a2f37]">{customError}</div> : null}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="field-label">Your name <span className="font-normal text-muted">(optional)</span></span>
                  <input value={customName} onChange={(event) => setCustomName(event.target.value.slice(0, 80))} placeholder="e.g. Chidi Okonkwo" className="field" autoComplete="name" />
                </label>
                <label className="block">
                  <span className="field-label">Occasion <span className="font-normal text-muted">(optional)</span></span>
                  <input value={customOccasion} onChange={(event) => setCustomOccasion(event.target.value.slice(0, 80))} placeholder="e.g. Client appreciation, wedding, birthday" className="field" />
                </label>
                <label className="block">
                  <span className="field-label">How many boxes? *</span>
                  <input type="number" min="1" max="1000" value={customBoxes} onChange={(event) => setCustomBoxes(event.target.value)} className="field" required />
                </label>
                <label className="block">
                  <span className="field-label">Budget per box <span className="font-normal text-muted">(optional)</span></span>
                  <input value={customBudget} onChange={(event) => setCustomBudget(event.target.value.slice(0, 40))} placeholder="e.g. ₦50,000 – ₦70,000" className="field" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="field-label">Delivery city <span className="font-normal text-muted">(optional)</span></span>
                  <input value={customCity} onChange={(event) => setCustomCity(event.target.value.slice(0, 80))} placeholder="e.g. Port Harcourt" className="field" />
                </label>
              </div>
              <label className="block">
                <span className="field-label">What would you like in the gift? *</span>
                <textarea
                  value={customDetails}
                  onChange={(event) => {
                    setCustomDetails(event.target.value.slice(0, 1200));
                    if (customError) setCustomError("");
                  }}
                  rows={5}
                  maxLength={1200}
                  placeholder="Describe the items, colours, branding, gift notes or anything else you'd like. e.g. 20 boxes with a branded mug, locally made chocolate, a candle and a handwritten note for each client."
                  className="field resize-none"
                  required
                />
                <span className="mt-1.5 flex items-center justify-between text-[10.5px] text-muted">
                  <span>Custom requests are quoted on WhatsApp — no payment is taken here.</span>
                  <span>{customDetails.length}/1200</span>
                </span>
              </label>
              <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
                <button type="submit" className="btn btn-primary !px-6 !py-4">
                  <Send className="h-4 w-4" /> Send request to WhatsApp for a quote
                </button>
                <button type="button" onClick={() => setMode("studio")} className="btn btn-light !px-5 !py-4 text-xs">
                  Or build from the studio
                </button>
              </div>
              <p className="text-[11px] leading-relaxed text-muted">
                We&apos;ll open WhatsApp with your request ready to send. Our team usually replies within the hour during studio hours ({SITE.hours}) with a quote and delivery options.
              </p>
            </form>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <div className="brand-promo grain relative isolate overflow-hidden rounded-[30px] p-6 text-cream shadow-soft sm:p-7">
              <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full border border-white/10" />
              <div className="relative z-10">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sun text-brand-deep">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <p className="eyebrow mt-5 text-sun">How custom quotes work</p>
                <h3 className="mt-2 font-display text-[26px] font-bold leading-[1.05] tracking-[-0.04em] text-cream">
                  From your idea to <span className="font-serif-accent font-normal text-sun">a lovely quote.</span>
                </h3>
                <ol className="mt-5 space-y-4">
                  {[
                    { n: "01", t: "You describe it", d: "Items, quantity, occasion, budget and delivery city." },
                    { n: "02", t: "We reply on WhatsApp", d: "A tailored quote with curation ideas, delivery fee and lead time." },
                    { n: "03", t: "You approve & pay", d: "Once you're happy, we confirm your order and payment details." },
                    { n: "04", t: "We wrap & deliver", d: "Hand-wrapped in Port Harcourt, with your notes and branding." },
                  ].map((item) => (
                    <li key={item.n} className="flex items-start gap-3.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 font-display text-[10.5px] font-bold text-sun">{item.n}</span>
                      <div>
                        <p className="text-[13px] font-bold text-cream">{item.t}</p>
                        <p className="mt-0.5 text-[11.5px] leading-relaxed text-cream/65">{item.d}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <a href={whatsappLink("Hello Jové Atelier! I'd like to discuss a custom gift request.")} target="_blank" rel="noreferrer noopener" className="btn btn-sun mt-6 w-full !py-3.5 text-xs">
                  Or chat with us directly <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <p className="mt-3 text-center text-[10.5px] text-cream/55">{SITE.hours} · {SITE.city}</p>
              </div>
            </div>
            <div className="rounded-[24px] border border-line bg-white p-5">
              <p className="text-[12.5px] font-bold text-ink">Need it sooner, or for a big team?</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted">Our corporate team handles bulk branding, multi-address delivery and invoices.</p>
              <Link href="/corporate" className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand transition hover:text-brand-deep">
                Visit corporate gifting <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <>
      {modeTabs}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-8">
      {/* ============================== BUILDER ============================== */}
      <div className="min-w-0 rounded-[30px] border border-line bg-white p-5 sm:p-7">
        {/* Steps */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {STEP_LABELS.map((label, index) => {
              const active = step === index;
              const done = index < step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStep(index)}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-3 py-2 text-[11.5px] font-bold transition sm:px-3.5",
                    active ? "bg-brand text-cream shadow-warm" : done ? "bg-brand-soft text-brand" : "bg-paper text-muted hover:text-ink",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold",
                      active ? "bg-cream/20 text-cream" : done ? "bg-brand text-cream" : "bg-white text-muted",
                    )}
                  >
                    {done ? <Check className="h-3 w-3" strokeWidth={3} /> : index + 1}
                  </span>
                  <span className="hidden sm:inline">{label}</span>
                  <span className="sm:hidden">{index + 1}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={resetBox}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-semibold text-muted transition hover:bg-paper hover:text-brand"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Start over
          </button>
        </div>

        <div className="mt-6">
          {/* STEP 1 — BOX */}
          {step === 0 ? (
            <div className="animate-fade-up">
              <p className="eyebrow text-brand">Step one</p>
              <h2 className="mt-2 font-display text-[26px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[30px]">
                Choose the box.{" "}
                <span className="font-serif-accent font-normal text-brand">We&apos;ll do the rest.</span>
              </h2>
              <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted">
                Every box is a rigid cream keepsake box with tissue, a satin ribbon and a handwritten note. The price includes the box and wrapping — your picks are added next.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {BUILDER_BOXES.map((item) => {
                  const active = item.id === box.id;
                  const highlight = item.id === "signature";
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => chooseBox(item.id)}
                      aria-pressed={active}
                      className={cn(
                        "group relative flex flex-col overflow-hidden rounded-[28px] p-4 text-left transition-all duration-300 sm:p-5",
                        active
                          ? "brand-promo grain -translate-y-1 text-cream shadow-warm"
                          : "bg-[#f8f2e9] text-ink shadow-[0_16px_40px_-32px_rgba(36,23,21,0.4)] hover:-translate-y-1 hover:bg-[#f4ebdf] hover:shadow-card",
                      )}
                    >
                      {active ? <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" /> : null}
                      <div className="relative flex items-start justify-between gap-2">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em]",
                            active ? "bg-white/10 text-sun" : highlight ? "bg-brand text-cream" : "bg-white/80 text-muted",
                          )}
                        >
                          {highlight ? <Sparkles className="h-3 w-3" /> : null}
                          {TIER_BADGES[item.id] || item.tag}
                        </span>
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition",
                            active ? "bg-sun text-brand-deep" : "bg-white/85 text-muted/50 group-hover:text-brand",
                          )}
                        >
                          {active ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <span className="h-2 w-2 rounded-full bg-current opacity-30" />}
                        </span>
                      </div>

                      <div className={cn("relative mt-3 flex h-[108px] items-center justify-center overflow-hidden rounded-[20px]", active ? "bg-white/[0.07]" : "bg-white/75")}>
                        <TierArt tier={item.id} active={active} />
                      </div>

                      <div className="relative mt-4 flex flex-1 flex-col">
                        <h3 className={cn("font-display text-[23px] font-bold leading-none tracking-[-0.035em]", active ? "text-cream" : "text-ink")}>{item.name}</h3>
                        <p className={cn("mt-2 font-display text-[24px] font-bold leading-none tracking-[-0.035em]", active ? "text-sun" : "text-brand")}>{formatNaira(item.price)}</p>
                        <p className={cn("mt-2.5 text-[11.5px] leading-relaxed", active ? "text-cream/75" : "text-muted")}>{item.description}</p>
                        <div className={cn("mt-4 flex items-center justify-between gap-2 border-t pt-3 text-[10.5px] font-semibold", active ? "border-white/15 text-cream/70" : "border-ink/[0.07] text-ink-soft")}>
                          <span>Holds up to {item.slots} picks</span>
                          <span className={active ? "text-sun" : "text-muted"}>Box + wrap included</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                <p className="text-[12px] text-muted">
                  Not sure which size? <strong className="font-semibold text-ink">The Signature</strong> is our most-loved.
                </p>
                <button type="button" onClick={() => setStep(1)} className="btn btn-primary !px-5 !py-3.5 text-xs">
                  Choose gifts <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 2 — GIFTS */}
          {step === 1 ? (
            <div className="animate-fade-up">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow text-brand">Step two</p>
                  <h2 className="mt-2 font-display text-[26px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[30px]">
                    Pick the little luxuries.{" "}
                    <span className="font-serif-accent font-normal text-brand">Make them smile.</span>
                  </h2>
                </div>
                <span className="rounded-full bg-paper px-3.5 py-2 text-[11.5px] font-bold text-ink-soft">
                  {slotsUsed} of {box.slots} slots used
                </span>
              </div>

              <div className="mt-4 rounded-[20px] border border-line bg-paper/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                  <span className="font-semibold text-ink-soft">
                    {picksNeeded === 0 ? (
                      <span className="inline-flex items-center gap-1.5 text-[#4f6b45]">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} /> {box.name} is complete
                      </span>
                    ) : (
                      <>
                        Add <strong className="font-bold text-brand">{picksNeeded}</strong> more {picksNeeded === 1 ? "pick" : "picks"} to complete {box.name}
                      </>
                    )}
                  </span>
                  <span className="text-muted">
                    {picksNeeded === 0 && slotsLeft > 0 ? `You can still add up to ${slotsLeft} more` : `Minimum ${box.minPicks} picks`}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-brand transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.round((slotsUsed / box.slots) * 100))}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {BUILDER_GIFTS.map((gift) => {
                  const active = selected.includes(gift.id);
                  const full = !active && slotsUsed + gift.slots > box.slots;
                  return (
                    <button
                      key={gift.id}
                      type="button"
                      onClick={() => toggleGift(gift.id)}
                      disabled={full}
                      aria-pressed={active}
                      className={cn(
                        "group relative flex flex-col overflow-hidden rounded-[22px] border text-left transition",
                        active
                          ? "border-brand bg-brand-soft/40 shadow-[0_0_0_3px_rgba(111,31,43,0.08)]"
                          : "border-line bg-white hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-card",
                        full && "cursor-not-allowed opacity-45 hover:translate-y-0 hover:border-line hover:shadow-none",
                      )}
                    >
                      <span className="relative block aspect-[4/3] w-full overflow-hidden bg-cream">
                        <SmartImage
                          src={gift.image}
                          alt={gift.name}
                          fill
                          sizes="(max-width: 640px) 45vw, 200px"
                          className="object-cover transition duration-500 group-hover:scale-[1.04]"
                        />
                        <span
                          className={cn(
                            "absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition",
                            active ? "bg-brand text-cream" : "bg-white/95 text-ink group-hover:bg-sun group-hover:text-brand-deep",
                          )}
                        >
                          {active ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <Plus className="h-3.5 w-3.5" strokeWidth={2.6} />}
                        </span>
                        {active ? (
                          <span className="absolute left-2 top-2 rounded-full bg-brand px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-cream">
                            In your box
                          </span>
                        ) : null}
                      </span>
                      <span className="flex flex-1 flex-col p-3.5">
                        <span className="block text-[12.5px] font-bold leading-snug tracking-[-0.01em] text-ink">{gift.name}</span>
                        <span className="mt-0.5 block text-[10.5px] text-muted">{gift.note}</span>
                        <span className="mt-2.5 flex items-center justify-between gap-2">
                          <span className="text-[13px] font-bold text-brand">{formatNaira(gift.price)}</span>
                          <span className="text-[10px] font-semibold text-muted">{active ? "Tap to remove" : full ? "Box full" : "Tap to add"}</span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                <button type="button" onClick={() => setStep(0)} className="btn btn-light !px-5 !py-3.5 text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to boxes
                </button>
                <button type="button" onClick={() => setStep(2)} className="btn btn-primary !px-5 !py-3.5 text-xs">
                  Finishing touches <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 3 — FINISHING TOUCHES */}
          {step === 2 ? (
            <div className="animate-fade-up">
              <p className="eyebrow text-brand">Step three</p>
              <h2 className="mt-2 font-display text-[26px] font-bold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[30px]">
                The finishing touches.{" "}
                <span className="font-serif-accent font-normal text-brand">The part they remember.</span>
              </h2>
              <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted">
                A handwritten note is included with every box. Add their name to the card, pick a ribbon colour, and we&apos;ll take care of the bow.
              </p>

              <div className="mt-5 space-y-5">
                {/* Gift note */}
                <div className="rounded-[24px] border border-line bg-paper/50 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="builder-note" className="flex items-center gap-2 text-[13px] font-bold text-ink">
                      <PenLine className="h-4 w-4 text-brand" /> Your handwritten gift note
                    </label>
                    <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-bold text-brand">Complimentary</span>
                  </div>
                  <textarea
                    id="builder-note"
                    value={note}
                    onChange={(event) => setNote(event.target.value.slice(0, 180))}
                    rows={3}
                    maxLength={180}
                    placeholder="Write it like you'd say it — we'll write it beautifully by hand."
                    className="field mt-3 resize-none"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {GIFT_NOTE_TEMPLATES.map((template) => (
                      <button
                        key={template}
                        type="button"
                        onClick={() => setNote(template.slice(0, 180))}
                        className="max-w-full truncate rounded-full border border-line bg-white px-3 py-1.5 text-[10.5px] font-medium text-ink-soft transition hover:border-brand/35 hover:text-brand"
                        title={template}
                      >
                        {template.length > 42 ? `${template.slice(0, 40)}…` : template}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-right text-[10.5px] text-muted">{note.length}/180</p>
                </div>

                {/* Ribbon */}
                <div className="rounded-[24px] border border-line bg-paper/50 p-4 sm:p-5">
                  <p className="text-[13px] font-bold text-ink">Pick a ribbon colour</p>
                  <p className="mt-1 text-[11.5px] text-muted">We&apos;ll hand-tie the bow to match.</p>
                  <div className="mt-3.5 flex flex-wrap gap-2.5">
                    {RIBBON_OPTIONS.map((option) => {
                      const active = option.id === ribbon.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setRibbonId(option.id)}
                          aria-pressed={active}
                          className={cn(
                            "inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold transition",
                            active ? "border-brand bg-white text-brand shadow-sm" : "border-line bg-white text-ink-soft hover:border-brand/30",
                          )}
                        >
                          <span className="h-4 w-4 rounded-full ring-2 ring-white ring-offset-1" style={{ backgroundColor: option.hex }} />
                          {option.name}
                          {active ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name on card */}
                <div className="rounded-[24px] border border-line bg-paper/50 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-bold text-ink">Add their name or initials to the card</p>
                      <p className="mt-0.5 text-[11.5px] text-muted">Hand-lettered by our studio · +{formatNaira(NAME_ON_CARD_PRICE)}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={addName}
                      aria-label="Add a name or initials to the card"
                      onClick={() => setAddName((value) => !value)}
                      className={cn(
                        "relative h-7 w-12 shrink-0 rounded-full p-1 transition-colors duration-300",
                        addName ? "bg-brand" : "bg-line",
                      )}
                    >
                      <span
                        className={cn(
                          "block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300",
                          addName ? "translate-x-5" : "translate-x-0",
                        )}
                      />
                    </button>
                  </div>
                  {addName ? (
                    <label className="mt-3 block">
                      <span className="field-label">Name or initials for the card</span>
                      <input
                        value={nameOnCard}
                        onChange={(event) => setNameOnCard(event.target.value.slice(0, 24))}
                        maxLength={24}
                        placeholder="e.g. Adaeze O. or A.O."
                        className="field"
                      />
                    </label>
                  ) : null}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                <button type="button" onClick={() => setStep(1)} className="btn btn-light !px-5 !py-3.5 text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to gifts
                </button>
                <button type="button" onClick={addCustomBox} className="btn btn-primary !px-5 !py-3.5 text-xs">
                  <ShoppingBag className="h-3.5 w-3.5" /> Add to bag · {formatNaira(total)}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* ============================== LIVE SUMMARY ============================== */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="grain relative isolate overflow-hidden rounded-[30px] bg-espresso p-5 text-cream shadow-soft sm:p-6">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border border-white/10" />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow text-sun">Your box, so far</p>
                <h2 className="mt-2 font-display text-[25px] font-bold leading-none tracking-[-0.04em] text-cream">{box.name}</h2>
              </div>
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-cream shadow-inner"
                style={{ backgroundColor: ribbon.hex }}
                title={`${ribbon.name} ribbon`}
              >
                <Gift className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-4 rounded-[20px] bg-white/[0.06] p-4">
              <div className="flex items-center justify-between gap-3 text-[11.5px]">
                <span className="font-semibold text-cream/80">
                  {isComplete ? (
                    <span className="inline-flex items-center gap-1.5 text-sun">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} /> Box complete
                    </span>
                  ) : (
                    <>
                      {picksNeeded} more {picksNeeded === 1 ? "pick" : "picks"} needed
                    </>
                  )}
                </span>
                <span className="text-cream/55">
                  {selectedGifts.length}/{box.slots} slots
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-sun transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.round((slotsUsed / box.slots) * 100))}%` }}
                />
              </div>
            </div>

            {/* Contents */}
            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between gap-3 text-[12.5px]">
                <span className="text-cream/75">{box.name} keepsake box, tissue &amp; wrap</span>
                <span className="shrink-0 font-semibold text-cream">{formatNaira(box.price)}</span>
              </div>
              {selectedGifts.length === 0 ? (
                <div className="rounded-[16px] border border-dashed border-white/15 px-3.5 py-3 text-[11.5px] leading-relaxed text-cream/55">
                  Nothing inside yet. {step === 0 ? "Choose a box, then pick a few lovely things." : "Tap the gifts you'd like to add."}
                </div>
              ) : (
                <ul className="space-y-2">
                  {selectedGifts.map((gift) => (
                    <li key={gift.id} className="flex items-start justify-between gap-3 text-[12px]">
                      <span className="flex min-w-0 items-start gap-2 text-cream/80">
                        <Check className="mt-0.5 h-3 w-3 shrink-0 text-sun" strokeWidth={3} />
                        <span className="min-w-0">{gift.name}</span>
                      </span>
                      <span className="shrink-0 font-semibold text-cream">{formatNaira(gift.price)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {addName ? (
                <div className="flex items-center justify-between gap-3 text-[12.5px]">
                  <span className="text-cream/75">Name on card{nameOnCard.trim() ? ` · ${nameOnCard.trim()}` : ""}</span>
                  <span className="shrink-0 font-semibold text-cream">{formatNaira(nameFee)}</span>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3 text-[12.5px]">
                <span className="text-cream/75">Ribbon &amp; handwritten note</span>
                <span className="font-semibold text-sun">Included</span>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/15 pt-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cream/50">Box total</p>
                <p className="mt-1 font-display text-[32px] font-bold leading-none tracking-[-0.045em] text-cream">{formatNaira(total)}</p>
              </div>
              {!isComplete ? (
                <button type="button" onClick={() => setStep(1)} className="rounded-full bg-white/10 px-3 py-2 text-[10.5px] font-semibold text-cream/75 transition hover:bg-white/15">
                  Add my picks
                </button>
              ) : null}
            </div>

            <button
              type="button"
              onClick={addCustomBox}
              disabled={!isComplete}
              className="btn btn-sun mt-4 h-[50px] w-full text-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {isComplete ? `Add box to bag · ${formatNaira(total)}` : `Add ${picksNeeded} more ${picksNeeded === 1 ? "pick" : "picks"} to continue`}
            </button>
            <p className="mt-2.5 text-center text-[10.5px] leading-relaxed text-cream/50">
              Hand-wrapped with tissue, a hand-tied bow and your note. Delivery is confirmed at checkout.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px]">
              <a
                href={whatsappLink(`Hello Jové Atelier! I'm building a custom box (${box.name}) and would love a little help. ${DEFAULT_WHATSAPP_MESSAGE}`)}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 font-semibold text-sun transition hover:text-white"
              >
                Ask a concierge <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <Link href="/shop" className="text-cream/60 transition hover:text-cream">
                Or shop ready-to-gift boxes
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-4 hidden items-center gap-3 rounded-[22px] border border-line bg-white px-4 py-3.5 lg:flex">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
            <Sparkles className="h-4 w-4" />
          </span>
          <p className="text-[11.5px] leading-relaxed text-ink-soft">
            <strong className="font-bold text-ink">Every box is checked by hand</strong> before it leaves our Port Harcourt studio. If we wouldn&apos;t gift it, we won&apos;t send it.
          </p>
        </div>
      </div>
      </div>
    </>
  );
}
