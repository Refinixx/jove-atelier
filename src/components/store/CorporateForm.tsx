"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Loader2, Send } from "lucide-react";
import SelectMenu from "@/components/ui/SelectMenu";
import { whatsappLink } from "@/lib/brand";
import { cn } from "@/lib/format";

const OCCASION_OPTIONS = [
  "Client appreciation",
  "End-of-year gifting",
  "Employee appreciation",
  "Onboarding / welcome",
  "Event gifting",
  "Something else",
];

const QUANTITY_OPTIONS = ["10–24 boxes", "25–49 boxes", "50–99 boxes", "100–249 boxes", "250+ boxes", "Not sure yet"];

const BUDGET_OPTIONS = [
  "Under ₦40,000 per box",
  "₦40,000 – ₦70,000 per box",
  "₦70,000 – ₦120,000 per box",
  "₦120,000+ per box",
  "Not sure yet",
];

interface FormState {
  company: string;
  name: string;
  email: string;
  phone: string;
  occasion: string;
  quantity: string;
  budget: string;
  city: string;
  message: string;
}

const INITIAL: FormState = {
  company: "",
  name: "",
  email: "",
  phone: "",
  occasion: OCCASION_OPTIONS[0],
  quantity: QUANTITY_OPTIONS[0],
  budget: BUDGET_OPTIONS[1],
  city: "Port Harcourt",
  message: "",
};

export default function CorporateForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);
  const [success, setSuccess] = useState<{ reference: string; message: string } | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) setError(null);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError(null);
    if (form.company.trim().length < 2) return setError({ text: "Please add your company or organisation.", field: "company" });
    if (form.name.trim().length < 2) return setError({ text: "Please add your name.", field: "name" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) return setError({ text: "Enter a valid work email address.", field: "email" });
    if (form.message.trim().length < 10) return setError({ text: "Tell us a little more about what you have in mind.", field: "message" });

    setBusy(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, type: "corporate" }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; reference?: string; message?: string; error?: string; field?: string };
      if (!res.ok || !data.ok || !data.reference) {
        setError({ text: data.error || "Could not send your brief. Please try again.", field: data.field });
        setBusy(false);
        return;
      }
      setSuccess({ reference: data.reference, message: data.message || "Your brief is with our corporate team." });
    } catch {
      setError({ text: "Could not reach the studio. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center rounded-[30px] border border-line bg-white px-6 py-12 text-center shadow-card sm:px-10">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e7efe4] text-[#3f6b3f]">
          <Check className="h-8 w-8" strokeWidth={2.6} />
        </span>
        <p className="eyebrow mt-5 text-brand">Brief received</p>
        <h3 className="mt-2 font-display text-[30px] font-bold leading-[1.03] tracking-[-0.045em] text-ink">
          Leave it with us.{" "}
          <span className="font-serif-accent font-normal text-brand">We&apos;ll make it lovely.</span>
        </h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{success.message}</p>
        <div className="mt-5 rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-bold tracking-[0.04em] text-ink">
          Reference: {success.reference}
        </div>
        <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-muted">
          Want to move faster? Send us a WhatsApp message with your reference and we&apos;ll pick it up straight away.
        </p>
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <a
            href={whatsappLink(
              `Hello Jové Atelier! I just submitted a corporate gifting brief (${success.reference}) for ${form.company}. I'd love to discuss it.`,
            )}
            target="_blank"
            rel="noreferrer noopener"
            className="btn btn-primary !px-5 !py-3.5 text-xs"
          >
            Continue on WhatsApp <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => {
              setSuccess(null);
              setForm(INITIAL);
            }}
            className="btn btn-light !px-5 !py-3.5 text-xs"
          >
            Submit another brief
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-[30px] border border-line bg-white p-5 shadow-card sm:p-7">
      {error ? (
        <div role="alert" className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium leading-relaxed text-rose-700">
          {error.text}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="field-label">Company / organisation *</span>
          <input
            value={form.company}
            onChange={(event) => update("company", event.target.value)}
            placeholder="e.g. Rivergate Energy"
            maxLength={100}
            className={cn("field", error?.field === "company" && "field-error")}
            autoComplete="organization"
          />
        </label>
        <label className="block">
          <span className="field-label">Your name *</span>
          <input
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="e.g. Chinedu Eze"
            maxLength={80}
            className={cn("field", error?.field === "name" && "field-error")}
            autoComplete="name"
          />
        </label>
        <label className="block">
          <span className="field-label">Work email *</span>
          <input
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="you@company.com"
            maxLength={160}
            className={cn("field", error?.field === "email" && "field-error")}
            autoComplete="email"
          />
        </label>
        <label className="block">
          <span className="field-label">Phone / WhatsApp</span>
          <input
            type="tel"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            placeholder="+234 800 000 0000"
            maxLength={30}
            className="field"
            autoComplete="tel"
          />
        </label>
        <div>
          <span className="field-label">What&apos;s the occasion?</span>
          <SelectMenu
            value={form.occasion}
            onChange={(value) => update("occasion", value)}
            options={OCCASION_OPTIONS.map((option) => ({ value: option, label: option }))}
            ariaLabel="Gifting occasion"
            variant="field"
          />
        </div>
        <div>
          <span className="field-label">How many boxes?</span>
          <SelectMenu
            value={form.quantity}
            onChange={(value) => update("quantity", value)}
            options={QUANTITY_OPTIONS.map((option) => ({ value: option, label: option }))}
            ariaLabel="Estimated quantity"
            variant="field"
          />
        </div>
        <div>
          <span className="field-label">Budget per box</span>
          <SelectMenu
            value={form.budget}
            onChange={(value) => update("budget", value)}
            options={BUDGET_OPTIONS.map((option) => ({ value: option, label: option }))}
            ariaLabel="Budget per box"
            variant="field"
          />
        </div>
        <label className="block">
          <span className="field-label">Main delivery city</span>
          <input
            value={form.city}
            onChange={(event) => update("city", event.target.value)}
            placeholder="e.g. Port Harcourt"
            maxLength={80}
            className="field"
          />
        </label>
      </div>

      <label className="mt-4 block">
        <span className="field-label">Tell us about your brief *</span>
        <textarea
          value={form.message}
          onChange={(event) => update("message", event.target.value)}
          rows={4}
          maxLength={1800}
          placeholder="Who are the gifts for, how many delivery locations, any branding (logo, colours, cards), preferred delivery date, and anything else we should know."
          className={cn("field resize-none", error?.field === "message" && "field-error")}
        />
        <span className="mt-1.5 block text-[10.5px] text-muted">The more detail, the sharper our first proposal. {form.message.length}/1800</span>
      </label>

      <button type="submit" disabled={busy} className="btn btn-primary mt-5 h-[50px] w-full text-sm disabled:opacity-65">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {busy ? "Sending your brief…" : "Request my proposal"}
      </button>
      <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
        No obligation. We&apos;ll reply within one business day with curated options and a clear quote — usually much sooner.
      </p>
    </form>
  );
}
