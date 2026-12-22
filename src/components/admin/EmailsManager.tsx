"use client";

import { useMemo, useState } from "react";
import { Check, Download, Eye, Loader2, Mail, RefreshCw, Search, Send, Users, X } from "lucide-react";
import { KpiCard, Pill } from "@/components/admin/ui";
import SelectMenu from "@/components/ui/SelectMenu";
import { cn, formatDate } from "@/lib/format";
import type { EmailRecord } from "@/lib/types";

interface TemplateOption {
  key: string;
  label: string;
  audience: "Customer" | "Studio";
  description: string;
}

const STATUS_TONE: Record<EmailRecord["status"], "green" | "amber" | "red"> = { sent: "green", queued: "amber", failed: "red" };
const STATUS_LABEL: Record<EmailRecord["status"], string> = { sent: "Sent", queued: "In outbox", failed: "Failed" };

export default function EmailsManager({
  initialEmails,
  subscribers,
  templates,
  configured,
  defaultTestTo,
  smtpHost,
}: {
  initialEmails: EmailRecord[];
  subscribers: { email: string; createdAt: string }[];
  templates: TemplateOption[];
  configured: boolean;
  defaultTestTo: string;
  smtpHost: string;
}) {
  const [emails, setEmails] = useState<EmailRecord[]>(initialEmails);
  const [tab, setTab] = useState<"all" | EmailRecord["status"]>("all");
  const [query, setQuery] = useState("");
  const [testTo, setTestTo] = useState(defaultTestTo);
  const [testTemplate, setTestTemplate] = useState("order-confirmation");
  const [testBusy, setTestBusy] = useState(false);
  const [testResult, setTestResult] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [preview, setPreview] = useState<EmailRecord | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [subscriberQuery, setSubscriberQuery] = useState("");

  const counts = useMemo(() => {
    const map = { all: emails.length, sent: 0, queued: 0, failed: 0 };
    for (const email of emails) map[email.status] += 1;
    return map;
  }, [emails]);

  const filterTemplate = (key: string) => templates.find((template) => template.key === key)?.label || key;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return emails.filter((email) => {
      if (tab !== "all" && email.status !== tab) return false;
      if (!needle) return true;
      const templateLabel = templates.find((template) => template.key === email.template)?.label || email.template;
      return [email.toEmail, email.toName, email.subject, email.template, templateLabel].join(" ").toLowerCase().includes(needle);
    });
  }, [emails, tab, query, templates]);

  const filteredSubscribers = useMemo(() => {
    const needle = subscriberQuery.trim().toLowerCase();
    return needle ? subscribers.filter((item) => item.email.includes(needle)) : subscribers;
  }, [subscribers, subscriberQuery]);

  async function sendTest(event: React.FormEvent) {
    event.preventDefault();
    if (testBusy) return;
    setTestBusy(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/admin/emails/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: testTo, template: testTemplate }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; email?: EmailRecord; configured?: boolean; error?: string };
      if (!res.ok || !data.ok || !data.email) {
        setTestResult({ tone: "error", text: data.error || "Could not send the test email." });
        setTestBusy(false);
        return;
      }
      const email = data.email;
      setEmails((current) => [email, ...current.filter((item) => item.id !== email.id)]);
      setTestResult({
        tone: "ok",
        text:
          email.status === "sent"
            ? `Test sent to ${email.toEmail} using “${filterTemplate(email.template)}”.`
            : email.status === "queued"
              ? `Saved to the outbox (${email.toEmail}). Add SMTP credentials to deliver it for real.`
              : `Saved, but delivery failed: ${email.error || "check your SMTP settings."}`,
      });
      setPreview(email);
    } catch {
      setTestResult({ tone: "error", text: "Could not reach the server. Please try again." });
    } finally {
      setTestBusy(false);
    }
  }

  async function resend(email: EmailRecord) {
    if (busyId) return;
    setBusyId(email.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/emails/${encodeURIComponent(email.id)}/resend`, { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; email?: EmailRecord; error?: string };
      if (!res.ok || !data.ok || !data.email) {
        setNotice({ tone: "error", text: data.error || "Could not resend this email." });
        setBusyId(null);
        return;
      }
      const updated = data.email;
      setEmails((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setPreview((current) => (current && current.id === updated.id ? updated : current));
      setNotice({
        tone: updated.status === "failed" ? "error" : "ok",
        text:
          updated.status === "sent"
            ? `Email delivered to ${updated.toEmail}.`
            : updated.status === "queued"
              ? "Still in the outbox — SMTP is not configured yet."
              : `Delivery failed: ${updated.error || "check your SMTP settings."}`,
      });
    } catch {
      setNotice({ tone: "error", text: "Could not reach the server." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-muted">Store workspace · Emails</p>
          <h1 className="mt-2 font-display text-[30px] font-bold leading-[1.03] tracking-[-0.045em] text-ink sm:text-[38px]">Emails &amp; The Atelier List</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">Branded transactional emails, the delivery outbox and your newsletter audience — all in one place.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className={cn("inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-bold", configured ? "bg-[#e9f0e2] text-[#3f6037]" : "bg-sun/35 text-[#7a5320]")}>
            <span className={cn("h-1.5 w-1.5 rounded-full", configured ? "bg-[#5f8a52]" : "bg-[#b27a2c]")} />
            {configured ? `SMTP connected · ${smtpHost || "live"}` : "Outbox mode — SMTP not configured"}
          </span>
          <a href="/api/admin/export?type=subscribers" className="btn btn-light !px-4 !py-3 text-xs">
            <Download className="h-3.5 w-3.5" /> Export list
          </a>
        </div>
      </div>

      {!configured ? (
        <div className="rounded-[24px] bg-[#f6ead6] px-5 py-4 text-[12.5px] leading-relaxed text-[#6a4a1f]">
          <strong className="font-bold">SMTP isn&apos;t connected yet.</strong> Every automatic and test email is still rendered in full and saved to the outbox below so nothing is lost. Add <code className="rounded bg-white/60 px-1.5 py-0.5 text-[11px]">SMTP_HOST</code>, <code className="rounded bg-white/60 px-1.5 py-0.5 text-[11px]">SMTP_PORT</code>, <code className="rounded bg-white/60 px-1.5 py-0.5 text-[11px]">SMTP_USER</code>, <code className="rounded bg-white/60 px-1.5 py-0.5 text-[11px]">SMTP_PASS</code> and <code className="rounded bg-white/60 px-1.5 py-0.5 text-[11px]">EMAIL_FROM</code> to <code className="rounded bg-white/60 px-1.5 py-0.5 text-[11px]">.env.local</code> and restart to deliver for real.
        </div>
      ) : null}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard label="Delivered" value={String(counts.sent)} note="Emails accepted by SMTP" icon="mail" tone="green" />
        <KpiCard label="In outbox" value={String(counts.queued)} note={configured ? "Waiting to send or resend" : "Queued until SMTP is connected"} icon="inbox" tone="amber" />
        <KpiCard label="Failed" value={String(counts.failed)} note="Check the error and resend" icon="clock" tone="rose" />
        <KpiCard label="Atelier List" value={String(subscribers.length)} note="Newsletter subscribers" icon="users" tone="blue" />
      </section>

      {notice ? (
        <div className={cn("flex items-start gap-2.5 rounded-[20px] px-4 py-3.5 text-xs font-medium", notice.tone === "ok" ? "bg-[#e9f0e2] text-[#3f6037]" : "bg-[#f9e3e0] text-[#9a2f37]")}>
          <span className="flex-1">{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notice"><X className="h-3.5 w-3.5" /></button>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          {/* Test email */}
          <div className="admin-card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[19px] font-bold tracking-[-0.03em] text-ink">Send a test email</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted">Preview any branded template in a real inbox. If SMTP isn&apos;t connected, it lands in the outbox and opens a full preview.</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand"><Send className="h-[18px] w-[18px]" /></span>
            </div>
            <form onSubmit={sendTest} className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_240px_auto] sm:items-end">
              <label className="block">
                <span className="field-label">Send to</span>
                <input id="admin-email-test-to" type="email" value={testTo} onChange={(event) => setTestTo(event.target.value)} placeholder="you@joveatelier.com" className="field" required />
              </label>
              <div>
                <span className="field-label">Template</span>
                <SelectMenu
                  value={testTemplate}
                  onChange={setTestTemplate}
                  options={templates.map((template) => ({ value: template.key, label: template.label, hint: template.audience }))}
                  ariaLabel="Email template"
                  variant="field"
                  searchable
                />
              </div>
              <button type="submit" disabled={testBusy} className="btn btn-primary h-[46px] !px-5 text-xs disabled:opacity-60">
                {testBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />} Send test
              </button>
            </form>
            {testResult ? (
              <div className={cn("mt-3 flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs font-medium", testResult.tone === "ok" ? "bg-[#e9f0e2] text-[#3f6037]" : "bg-[#f9e3e0] text-[#9a2f37]")}>
                {testResult.tone === "ok" ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />} {testResult.text}
              </div>
            ) : null}
          </div>

          {/* Outbox */}
          <div className="admin-card overflow-hidden">
            <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-display text-[19px] font-bold tracking-[-0.03em] text-ink">Email outbox</h2>
                <p className="mt-0.5 text-xs text-muted">Every automatic and test email, newest first</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex gap-1">
                  {(["all", "sent", "queued", "failed"] as const).map((item) => (
                    <button key={item} type="button" onClick={() => setTab(item)} className={cn("rounded-full px-3 py-2 text-[11px] font-semibold transition", tab === item ? "bg-ink text-cream" : "bg-paper text-ink-soft hover:bg-cream")}>
                      {item === "all" ? "All" : STATUS_LABEL[item]}
                      <span className="ml-1 text-[9.5px] opacity-60">{counts[item]}</span>
                    </button>
                  ))}
                </div>
                <div className="flex h-9 items-center gap-2 rounded-full bg-paper px-3 focus-within:bg-cream">
                  <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
                  <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search outbox…" aria-label="Search emails" className="w-28 min-w-0 bg-transparent text-[11px] font-medium outline-none placeholder:font-normal placeholder:text-muted sm:w-36" />
                </div>
              </div>
            </div>
            <div className="max-h-[520px] overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-paper text-muted"><Mail className="h-5 w-5" /></span>
                  <p className="mt-3 font-display text-[17px] font-bold text-ink">No emails here yet</p>
                  <p className="mt-1 text-xs text-muted">Send a test above, or place a test order to trigger real studio emails.</p>
                </div>
              ) : (
                <ul className="divide-y divide-line/80">
                  {filtered.map((email) => (
                    <li key={email.id} className="flex flex-col gap-3 px-4 py-3.5 transition hover:bg-paper/40 sm:flex-row sm:items-center sm:px-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-[12.5px] font-bold text-ink">{email.subject}</p>
                          <Pill tone={STATUS_TONE[email.status]}>{STATUS_LABEL[email.status]}</Pill>
                        </div>
                        <p className="mt-1 truncate text-[11px] text-muted">
                          To {email.toName ? `${email.toName} · ` : ""}{email.toEmail} · {filterTemplate(email.template)} · {formatDate(email.createdAt, { hour: "numeric", minute: "2-digit" })}
                        </p>
                        {email.error ? <p className="mt-0.5 truncate text-[10.5px] text-[#9a2f37]">{email.error}</p> : null}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button type="button" onClick={() => setPreview(email)} className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-[10.5px] font-bold text-ink transition hover:bg-cream">
                          <Eye className="h-3 w-3" /> Preview
                        </button>
                        <button type="button" onClick={() => resend(email)} disabled={busyId === email.id} className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-[10.5px] font-bold text-ink transition hover:bg-cream disabled:opacity-50">
                          {busyId === email.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />} Resend
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="border-t border-line px-5 py-3 text-[11px] text-muted">Showing {filtered.length} of {emails.length} emails</div>
          </div>
        </div>

        <div className="min-w-0 space-y-5">
          {/* Templates */}
          <div className="admin-card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[19px] font-bold tracking-[-0.03em] text-ink">Branded templates</h2>
                <p className="mt-1 text-xs text-muted">Every template uses the Jové wine, cream and gold email layout.</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {templates.map((template) => (
                <li key={template.key}>
                  <button
                    type="button"
                    onClick={() => {
                      setTestTemplate(template.key);
                      document.getElementById("admin-email-test-to")?.scrollIntoView({ behavior: "smooth", block: "center" });
                    }}
                    className="flex w-full items-start justify-between gap-3 rounded-[18px] bg-paper/70 px-4 py-3 text-left transition hover:bg-cream"
                  >
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[12.5px] font-bold text-ink">{template.label}</span>
                        <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em]", template.audience === "Customer" ? "bg-brand-soft text-brand" : "bg-ink text-cream")}>{template.audience}</span>
                      </span>
                      <span className="mt-1 block text-[11px] leading-relaxed text-muted">{template.description}</span>
                    </span>
                    <Send className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted/60" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Subscribers */}
          <div className="admin-card overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-line p-5">
              <div>
                <h2 className="font-display text-[19px] font-bold tracking-[-0.03em] text-ink">The Atelier List</h2>
                <p className="mt-0.5 text-xs text-muted">{subscribers.length} newsletter subscriber{subscribers.length === 1 ? "" : "s"}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-soft text-brand"><Users className="h-[18px] w-[18px]" /></span>
            </div>
            <div className="p-4">
              <div className="flex h-9 items-center gap-2 rounded-full bg-paper px-3 focus-within:bg-cream">
                <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
                <input value={subscriberQuery} onChange={(event) => setSubscriberQuery(event.target.value)} placeholder="Search subscribers…" aria-label="Search subscribers" className="min-w-0 flex-1 bg-transparent text-[11px] font-medium outline-none placeholder:font-normal placeholder:text-muted" />
              </div>
              <ul className="mt-3 max-h-[300px] divide-y divide-line/80 overflow-y-auto">
                {filteredSubscribers.length === 0 ? (
                  <li className="px-2 py-8 text-center text-xs text-muted">No subscribers yet. Sign-ups from the footer land here.</li>
                ) : (
                  filteredSubscribers.map((item) => (
                    <li key={item.email} className="flex items-center justify-between gap-3 py-2.5 text-[11.5px]">
                      <span className="min-w-0 truncate font-medium text-ink">{item.email}</span>
                      <span className="shrink-0 text-[10px] text-muted">{formatDate(item.createdAt)}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Email preview modal */}
      {preview ? (
        <div className="fixed inset-0 z-[95] flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-label="Email preview">
          <button type="button" aria-label="Close email preview" onClick={() => setPreview(null)} className="absolute inset-0" />
          <div className="animate-fade-up relative flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[30px] bg-[#fffdf9] shadow-2xl sm:rounded-[30px]">
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Email preview · {filterTemplate(preview.template)}</p>
                <h2 className="mt-1 truncate font-display text-[21px] font-bold leading-tight tracking-[-0.03em] text-ink">{preview.subject}</h2>
                <p className="mt-1 truncate text-[11px] text-muted">To {preview.toName ? `${preview.toName} · ` : ""}{preview.toEmail} · {STATUS_LABEL[preview.status]}{preview.error ? ` · ${preview.error}` : ""}</p>
              </div>
              <button type="button" onClick={() => setPreview(null)} aria-label="Close email preview" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition hover:bg-cream"><X className="h-4 w-4" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto bg-[#f5efe6] p-3 sm:p-5">
              <iframe title={`Preview of ${preview.subject}`} srcDoc={preview.html} sandbox="" className="h-[62vh] w-full rounded-[18px] bg-white shadow-sm" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-white px-5 py-3.5 sm:px-6">
              <p className="text-[11px] text-muted">Rendering from the exact HTML sent to customers.</p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setPreview(null)} className="btn btn-light !px-4 !py-2.5 text-xs">Close</button>
                <button type="button" onClick={() => resend(preview)} disabled={busyId === preview.id} className="btn btn-primary !px-4 !py-2.5 text-xs disabled:opacity-60">
                  {busyId === preview.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Resend
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
