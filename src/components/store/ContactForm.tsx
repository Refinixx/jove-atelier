"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Loader2, Send } from "lucide-react";
import SelectMenu from "@/components/ui/SelectMenu";
import { whatsappLink } from "@/lib/brand";
import { cn } from "@/lib/format";

const TOPICS = [
  "Help choosing a gift",
  "Question about my order",
  "Personalisation request",
  "Corporate or bulk gifting",
  "Collaboration or press",
  "Something else",
];

interface FormState {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
}

const INITIAL: FormState = { name: "", email: "", phone: "", topic: TOPICS[0], message: "" };

export default function ContactForm() {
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
    if (form.name.trim().length < 2) return setError({ text: "Please add your name.", field: "name" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) return setError({ text: "Enter a valid email address.", field: "email" });
    if (form.message.trim().length < 10) return setError({ text: "Tell us a little more — at least 10 characters.", field: "message" });

    setBusy(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, type: "general" }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; reference?: string; message?: string; error?: string; field?: string };
      if (!res.ok || !data.ok || !data.reference) {
        setError({ text: data.error || "Could not send your message. Please try again.", field: data.field });
        setBusy(false);
        return;
      }
      setSuccess({ reference: data.reference, message: data.message || "Your message is with us." });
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
        <p className="eyebrow mt-5 text-brand">Message received</p>
        <h3 className="mt-2 font-display text-[30px] font-bold leading-[1.03] tracking-[-0.045em] text-ink">
          Thank you, {form.name.split(" ")[0]}.{" "}
          <span className="font-serif-accent font-normal text-brand">We&apos;re on it.</span>
        </h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{success.message}</p>
        <div className="mt-5 rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-bold tracking-[0.04em] text-ink">
          Reference: {success.reference}
        </div>
        <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-muted">
          In a hurry? WhatsApp is the fastest way to reach the studio during opening hours.
        </p>
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <a
            href={whatsappLink(`Hello Jové Atelier! I just sent a message through the website (${success.reference}).`)}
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
            Send another message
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
          <span className="field-label">Your name *</span>
          <input
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="e.g. Adaeze Okonkwo"
            maxLength={80}
            className={cn("field", error?.field === "name" && "field-error")}
            autoComplete="name"
          />
        </label>
        <label className="block">
          <span className="field-label">Email address *</span>
          <input
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="you@example.com"
            maxLength={160}
            className={cn("field", error?.field === "email" && "field-error")}
            autoComplete="email"
          />
        </label>
        <label className="block">
          <span className="field-label">Phone / WhatsApp <span className="font-normal text-muted">(optional)</span></span>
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
          <span className="field-label">What can we help with?</span>
          <SelectMenu
            value={form.topic}
            onChange={(value) => update("topic", value)}
            options={TOPICS.map((topic) => ({ value: topic, label: topic }))}
            ariaLabel="Message topic"
            variant="field"
          />
        </div>
      </div>

      <label className="mt-4 block">
        <span className="field-label">Your message *</span>
        <textarea
          value={form.message}
          onChange={(event) => update("message", event.target.value)}
          rows={5}
          maxLength={1800}
          placeholder="Tell us who the gift is for, the occasion, your budget, or anything else we should know."
          className={cn("field resize-none", error?.field === "message" && "field-error")}
        />
        <span className="mt-1.5 block text-[10.5px] text-muted">{form.message.length}/1800</span>
      </label>

      <button type="submit" disabled={busy} className="btn btn-primary mt-5 h-[50px] w-full text-sm disabled:opacity-65">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {busy ? "Sending your message…" : "Send message"}
      </button>
      <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
        We usually reply within the hour during studio hours ({`Mon–Sat, 9am–6pm WAT`}). For urgent same-day gifts, WhatsApp is fastest.
      </p>
    </form>
  );
}
