"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Inbox, Loader2, Mail, MessageCircle, Search, X } from "lucide-react";
import { KpiCard, Pill } from "@/components/admin/ui";
import { cn, formatDate } from "@/lib/format";
import type { Inquiry } from "@/lib/types";

const TABS = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "corporate", label: "Corporate" },
  { id: "general", label: "General" },
  { id: "handled", label: "Handled" },
];

export default function InquiriesManager({ initialInquiries, initialOpenId }: { initialInquiries: Inquiry[]; initialOpenId?: string }) {
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(initialOpenId || null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const selected = inquiries.find((inquiry) => inquiry.id === selectedId) ?? null;
  const stats = useMemo(
    () => ({
      newCount: inquiries.filter((inquiry) => inquiry.status === "new").length,
      corporate: inquiries.filter((inquiry) => inquiry.type === "corporate").length,
      handled: inquiries.filter((inquiry) => inquiry.status === "handled").length,
    }),
    [inquiries],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return inquiries.filter((inquiry) => {
      if (tab === "new" && inquiry.status !== "new") return false;
      if (tab === "handled" && inquiry.status !== "handled") return false;
      if (tab === "corporate" && inquiry.type !== "corporate") return false;
      if (tab === "general" && inquiry.type !== "general") return false;
      if (!needle) return true;
      return [inquiry.id, inquiry.name, inquiry.email, inquiry.company, inquiry.occasion, inquiry.message, inquiry.city].join(" ").toLowerCase().includes(needle);
    });
  }, [inquiries, tab, query]);

  function openInquiry(inquiry: Inquiry) {
    setSelectedId(inquiry.id);
    setMessage(null);
  }

  async function setStatus(inquiry: Inquiry, status: "new" | "handled") {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(inquiry.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; inquiry?: Inquiry; error?: string };
      if (!res.ok || !data.ok || !data.inquiry) {
        setMessage({ tone: "error", text: data.error || "Could not update this message." });
        setBusy(false);
        return;
      }
      const updated = data.inquiry;
      setInquiries((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setMessage({ tone: "ok", text: status === "handled" ? "Marked as handled." : "Reopened as new." });
    } catch {
      setMessage({ tone: "error", text: "Could not reach the server." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-muted">Store workspace · Inquiries</p>
          <h1 className="mt-2 font-display text-[30px] font-bold leading-[1.03] tracking-[-0.045em] text-ink sm:text-[38px]">Inbox</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">Corporate briefs and contact messages from the website. Reply by email or WhatsApp, then mark them handled.</p>
        </div>
        <a href="/api/admin/export?type=inquiries" className="btn btn-light !px-4 !py-3 text-xs">
          <Inbox className="h-3.5 w-3.5" /> Export inquiries
        </a>
      </div>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard label="Total inquiries" value={String(inquiries.length)} note="From contact and corporate forms" icon="inbox" tone="ink" />
        <KpiCard label="Needs reply" value={String(stats.newCount)} note="Still marked as new" icon="mail" tone="amber" />
        <KpiCard label="Corporate briefs" value={String(stats.corporate)} note="From the corporate gifting page" icon="bag" tone="blue" />
        <KpiCard label="Handled" value={String(stats.handled)} note="Replied or closed" icon="star" tone="green" />
      </section>

      <div className="admin-card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {TABS.map((item) => (
              <button key={item.id} type="button" onClick={() => setTab(item.id)} className={cn("rounded-full px-3.5 py-2 text-xs font-semibold transition", tab === item.id ? "bg-ink text-cream" : "bg-paper text-ink-soft hover:bg-cream")}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex h-10 items-center gap-2 rounded-full bg-paper px-3.5 transition-colors focus-within:bg-cream lg:w-72">
            <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search inbox…" aria-label="Search inquiries" className="min-w-0 flex-1 bg-transparent text-xs font-medium outline-none placeholder:font-normal placeholder:text-muted" />
            {query ? <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-muted hover:text-ink"><X className="h-3.5 w-3.5" /></button> : null}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-line bg-paper/60 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                <th className="px-5 py-3.5 sm:px-6">From</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Occasion / topic</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right sm:px-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/80">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <p className="font-display text-lg font-bold tracking-[-0.02em] text-ink">No messages match this view</p>
                    <p className="mt-1 text-xs text-muted">Try another tab or clear your search.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((inquiry) => (
                  <tr key={inquiry.id} className="text-[12.5px] transition hover:bg-paper/50">
                    <td className="px-5 py-4 sm:px-6">
                      <button type="button" onClick={() => openInquiry(inquiry)} className="text-left">
                        <span className="block font-bold text-ink hover:text-brand">{inquiry.name}</span>
                        <span className="mt-0.5 block text-[10.5px] text-muted">{inquiry.company || inquiry.email} · {inquiry.id}</span>
                      </button>
                    </td>
                    <td className="px-4 py-4"><Pill tone={inquiry.type === "corporate" ? "blue" : "gray"}>{inquiry.type === "corporate" ? "Corporate" : "General"}</Pill></td>
                    <td className="px-4 py-4 text-xs text-ink-soft">{inquiry.occasion || "General question"}{inquiry.quantity ? ` · ${inquiry.quantity}` : ""}</td>
                    <td className="px-4 py-4 text-xs text-muted">{formatDate(inquiry.createdAt)}</td>
                    <td className="px-4 py-4"><Pill tone={inquiry.status === "new" ? "amber" : "green"}>{inquiry.status === "new" ? "New" : "Handled"}</Pill></td>
                    <td className="px-5 py-4 text-right sm:px-6">
                      <button type="button" onClick={() => openInquiry(inquiry)} className="rounded-full bg-paper px-3.5 py-2 text-[11px] font-bold text-ink transition hover:bg-brand hover:text-cream">Open</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-line px-5 py-3.5 text-[11px] text-muted sm:px-6">
          <span>Showing {filtered.length} of {inquiries.length} messages</span>
          <span>Click a message to reply or mark it handled</span>
        </div>
      </div>

      {selected ? (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/55 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-label={`Message ${selected.id}`}>
          <button type="button" aria-label="Close message" onClick={() => setSelectedId(null)} className="absolute inset-0" />
          <div className="animate-fade-up relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[30px] bg-[#fffdf9] shadow-2xl sm:rounded-[30px]">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-line bg-[#fffdf9]/95 px-5 py-4 backdrop-blur sm:px-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{selected.type === "corporate" ? "Corporate gifting brief" : "Contact message"} · {selected.id}</p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.03em] text-ink">{selected.name}{selected.company ? ` · ${selected.company}` : ""}</h2>
                <p className="mt-1 text-[11px] text-muted">{formatDate(selected.createdAt, { hour: "numeric", minute: "2-digit" })}</p>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} aria-label="Close message" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition hover:bg-cream"><X className="h-4 w-4" /></button>
            </div>

            <div className="space-y-5 px-5 py-5 sm:px-6">
              {message ? (
                <div className={cn("flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs font-medium", message.tone === "ok" ? "bg-[#e9f0e2] text-[#3f6037]" : "bg-[#f9e3e0] text-[#9a2f37]")}>
                  {message.tone === "ok" ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />} {message.text}
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[22px] bg-paper/70 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">Contact</p>
                  <p className="mt-2 text-[13px] font-bold text-ink">{selected.name}</p>
                  <p className="mt-1 break-all text-xs text-ink-soft">{selected.email}</p>
                  {selected.phone ? <p className="mt-0.5 text-xs text-ink-soft">{selected.phone}</p> : null}
                </div>
                <div className="rounded-[22px] bg-paper/70 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">Brief details</p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                    {[selected.occasion, selected.quantity, selected.budget, selected.city].filter(Boolean).join(" · ") || "General inquiry"}
                  </p>
                </div>
              </div>

              <div className="rounded-[22px] bg-paper/70 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">Message</p>
                <p className="mt-2 whitespace-pre-line text-[13.5px] leading-relaxed text-ink-soft">{selected.message}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: your Jové Atelier ${selected.type === "corporate" ? "corporate brief" : "message"} (${selected.id})`)}`} className="btn btn-primary !px-5 !py-3 text-xs">
                  <Mail className="h-3.5 w-3.5" /> Reply by email <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                {selected.phone ? (
                  <a href={`https://wa.me/${selected.phone.replace(/[^\d]/g, "").replace(/^0/, "234")}`} target="_blank" rel="noreferrer noopener" className="btn btn-light !px-5 !py-3 text-xs">
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                ) : null}
                <button type="button" onClick={() => setStatus(selected, selected.status === "new" ? "handled" : "new")} disabled={busy} className="btn btn-light !px-5 !py-3 text-xs disabled:opacity-50">
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  {selected.status === "new" ? "Mark as handled" : "Reopen as new"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
