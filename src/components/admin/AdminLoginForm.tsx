"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import Logo from "@/components/Logo";
import { cn } from "@/lib/format";

export default function AdminLoginForm({ demo }: { demo?: { email: string; password: string } }) {
  const router = useRouter();
  const [email, setEmail] = useState(demo?.email ?? "");
  const [password, setPassword] = useState(demo?.password ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (!email.trim() || !password) return setError("Enter your email and password.");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not sign you in.");
        setBusy(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Could not reach the studio. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-paper lg:grid-cols-[1.02fr_0.98fr]">
      {/* Brand panel */}
      <section className="brand-promo grain relative isolate hidden flex-col justify-between overflow-hidden p-10 text-cream lg:flex xl:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-sun/15 blur-3xl" />
        <div className="bg-dots pointer-events-none absolute left-0 top-0 h-48 w-56 opacity-30" />
        <Link href="/" className="relative z-10 w-fit">
          <Logo variant="light" className="text-[42px]" />
        </Link>
        <div className="relative z-10 max-w-lg">
          <p className="eyebrow text-sun">The studio workspace</p>
          <h1 className="mt-4 font-display text-[42px] font-bold leading-[1.0] tracking-[-0.05em] xl:text-[54px]">
            Every gift, every order,{" "}
            <span className="block font-serif-accent font-normal leading-[0.95] text-sun">beautifully managed.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-cream/75">
            Welcome back. Manage gift requests, the catalogue, reviews, inquiries, branded emails and studio settings from one calm place.
          </p>
          <div className="mt-8 grid gap-3 text-[12.5px] text-cream/80">
            {["Gift requests and delivery details in one view", "Update order status and email customers automatically", "Edit prices, stock and gifts across the storefront"].map((line) => (
              <div key={line} className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sun/15 text-sun">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                {line}
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 flex items-center justify-between gap-4 text-[11px] text-cream/50">
          <span>Port Harcourt, Rivers State</span>
          <span>Jové Atelier · ...the art of giving</span>
        </div>
      </section>

      {/* Sign-in */}
      <section className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14 xl:px-20">
        <div className="mx-auto w-full max-w-[420px]">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-brand lg:hidden">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Jové Atelier
          </Link>
          <div className="mt-7 lg:mt-0">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
              <LockKeyhole className="h-5 w-5" />
            </span>
            <p className="eyebrow mt-5 text-brand">Admin sign in</p>
            <h2 className="mt-2 font-display text-[34px] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-[40px]">
              Welcome back to the{" "}
              <span className="font-serif-accent font-normal text-brand">studio.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">Sign in with your admin credentials to manage the store.</p>
          </div>

          <form onSubmit={submit} noValidate className="mt-7 space-y-4">
            {error ? (
              <div role="alert" className="rounded-2xl bg-[#f9e3e0] px-4 py-3 text-xs font-medium leading-relaxed text-[#9a2f37]">
                {error}
              </div>
            ) : null}
            <label className="block">
              <span className="field-label">Email address</span>
              <input
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) setError("");
                }}
                placeholder="admin@joveatelier.com"
                autoComplete="username"
                className="field"
                required
              />
            </label>
            <label className="block">
              <span className="field-label">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (error) setError("");
                }}
                placeholder="Your admin password"
                autoComplete="current-password"
                className="field"
                required
              />
            </label>
            <button type="submit" disabled={busy} className="btn btn-primary h-[52px] w-full text-sm disabled:opacity-65">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {busy ? "Signing in…" : "Sign in to admin"}
              {!busy ? <ArrowRight className="h-4 w-4" /> : null}
            </button>
          </form>

          {demo ? (
            <div className="mt-6 rounded-[22px] bg-white p-4 text-[11.5px] leading-relaxed text-muted shadow-[0_16px_40px_-32px_rgba(36,23,21,0.4)]">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-brand">Demo access</p>
              <div className="mt-2 grid gap-1">
                <p>
                  Email: <strong className="font-semibold text-ink">{demo.email}</strong>
                </p>
                <p>
                  Password: <strong className="font-semibold text-ink">{demo.password}</strong>
                </p>
              </div>
              <p className="mt-2 text-[10.5px] text-muted/80">Prefilled above. Set ADMIN_EMAIL / ADMIN_PASSWORD and NEXT_PUBLIC_DEMO_MODE=false before launch.</p>
            </div>
          ) : null}

          <Link href="/" className={cn("mt-6 inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-brand", "lg:mt-8")}>
            <ArrowLeft className="h-3.5 w-3.5" /> Back to the storefront
          </Link>
        </div>
      </section>
    </main>
  );
}
