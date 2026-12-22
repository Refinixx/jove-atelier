"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export default function NewsletterForm({ variant = "dark" }: { variant?: "dark" | "light" }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (state === "loading") return;
    setState("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setState("error");
        setMessage(data.error || "Something went wrong. Please try again.");
        return;
      }
      setState("done");
      setMessage(data.message || "You're on the list.");
      setEmail("");
    } catch {
      setState("error");
      setMessage("Could not subscribe right now. Please try again.");
    }
  }

  if (state === "done") {
    return (
      <div
        className={`flex items-center gap-2.5 rounded-full px-5 py-3.5 text-sm font-medium ${
          variant === "dark" ? "bg-white/[0.07] text-cream" : "bg-brand-soft text-ink"
        }`}
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sun text-brand-deep">
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
        {message || "You're on the list. Welcome to Jové Atelier."}
      </div>
    );
  }

  return (
    <div className="w-full">
      <form
        onSubmit={submit}
        className={`flex items-center gap-1.5 rounded-full p-1.5 pl-5 ${
          variant === "dark" ? "bg-white/[0.08]" : "bg-white shadow-[0_10px_26px_-22px_rgba(36,23,21,0.35)]"
        }`}
      >
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="Your email address"
          aria-label="Email address"
          className={`min-w-0 flex-1 bg-transparent py-2.5 text-sm font-medium outline-none ${
            variant === "dark"
              ? "autofill-dark text-cream placeholder:text-white/35"
              : "autofill-light text-ink placeholder:text-muted/70"
          }`}
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className="btn btn-sun !px-4 !py-3 text-xs disabled:opacity-70 sm:!px-5"
        >
          {state === "loading" ? "Joining…" : "Subscribe"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>
      {state === "error" ? <p className="mt-2 pl-2 text-xs font-medium text-rose-300">{message}</p> : null}
    </div>
  );
}
