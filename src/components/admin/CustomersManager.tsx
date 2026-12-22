"use client";

import { useMemo, useState } from "react";
import { Download, Search, X } from "lucide-react";
import { KpiCard, Pill } from "@/components/admin/ui";
import { formatDate, formatNaira } from "@/lib/format";

export interface CustomerRow {
  name: string;
  email: string;
  phone: string;
  city: string;
  orders: number;
  requested: number;
  paid: number;
  lastOrder: string;
  subscribed: boolean;
  segment: "VIP" | "Loyal" | "New" | "Subscriber";
}

const TABS = [
  { id: "all", label: "Everyone" },
  { id: "buyers", label: "With orders" },
  { id: "subscribers", label: "Atelier List" },
  { id: "vip", label: "VIP" },
];

const SEGMENT_TONE: Record<CustomerRow["segment"], "ink" | "blue" | "green" | "amber"> = {
  VIP: "ink",
  Loyal: "blue",
  New: "green",
  Subscriber: "amber",
};

export default function CustomersManager({ customers }: { customers: CustomerRow[] }) {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");

  const stats = useMemo(() => {
    const buyers = customers.filter((customer) => customer.orders > 0);
    const repeat = buyers.filter((customer) => customer.orders > 1).length;
    return { buyers: buyers.length, subscribers: customers.filter((customer) => customer.subscribed).length, repeat, value: buyers.reduce((sum, customer) => sum + customer.requested, 0) };
  }, [customers]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return customers.filter((customer) => {
      if (tab === "buyers" && customer.orders === 0) return false;
      if (tab === "subscribers" && !customer.subscribed) return false;
      if (tab === "vip" && customer.segment !== "VIP") return false;
      if (!needle) return true;
      return [customer.name, customer.email, customer.phone, customer.city].join(" ").toLowerCase().includes(needle);
    });
  }, [customers, tab, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-muted">Store workspace · Customers</p>
          <h1 className="mt-2 font-display text-[30px] font-bold leading-[1.03] tracking-[-0.045em] text-ink sm:text-[38px]">Your gifting community</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">Every sender and subscriber, with order history and lifetime value.</p>
        </div>
        <a href="/api/admin/export?type=subscribers" className="btn btn-light !px-4 !py-3 text-xs">
          <Download className="h-3.5 w-3.5" /> Export subscribers
        </a>
      </div>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard label="Total people" value={String(customers.length)} note="Senders and subscribers" icon="users" tone="ink" />
        <KpiCard label="Paying senders" value={String(stats.buyers)} note={`${stats.repeat} have ordered more than once`} icon="bag" tone="blue" />
        <KpiCard label="Requested value" value={formatNaira(stats.value)} note="Across all non-cancelled requests" icon="wallet" tone="green" />
        <KpiCard label="Atelier List" value={String(stats.subscribers)} note="Newsletter subscribers" icon="mail" tone="amber" />
      </section>

      <div className="admin-card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {TABS.map((item) => (
              <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${tab === item.id ? "bg-ink text-cream" : "bg-paper text-ink-soft hover:bg-cream"}`}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex h-10 items-center gap-2 rounded-full bg-paper px-3.5 transition-colors focus-within:bg-cream lg:w-72">
            <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, city…" aria-label="Search customers" className="min-w-0 flex-1 bg-transparent text-xs font-medium outline-none placeholder:font-normal placeholder:text-muted" />
            {query ? <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-muted hover:text-ink"><X className="h-3.5 w-3.5" /></button> : null}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left">
            <thead>
              <tr className="border-b border-line bg-paper/60 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                <th className="px-5 py-3.5 sm:px-6">Customer</th>
                <th className="px-4 py-3.5">City</th>
                <th className="px-4 py-3.5">Segment</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Requested</th>
                <th className="px-4 py-3.5">Paid</th>
                <th className="px-4 py-3.5">Last order</th>
                <th className="px-5 py-3.5 text-right sm:px-6">Atelier List</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/80">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center">
                    <p className="font-display text-lg font-bold tracking-[-0.02em] text-ink">No customers match this view</p>
                    <p className="mt-1 text-xs text-muted">Try another tab or clear your search.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((customer) => (
                  <tr key={customer.email} className="text-[12.5px] transition hover:bg-paper/50">
                    <td className="px-5 py-4 sm:px-6">
                      <p className="font-bold text-ink">{customer.name || "Newsletter friend"}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{customer.email}{customer.phone ? ` · ${customer.phone}` : ""}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-ink-soft">{customer.city || "—"}</td>
                    <td className="px-4 py-4"><Pill tone={SEGMENT_TONE[customer.segment]}>{customer.segment}</Pill></td>
                    <td className="px-4 py-4 text-xs font-semibold text-ink">{customer.orders}</td>
                    <td className="px-4 py-4 text-xs font-semibold text-ink">{formatNaira(customer.requested)}</td>
                    <td className="px-4 py-4 text-xs font-semibold text-ink">{formatNaira(customer.paid)}</td>
                    <td className="px-4 py-4 text-xs text-muted">{customer.lastOrder ? formatDate(customer.lastOrder) : "—"}</td>
                    <td className="px-5 py-4 text-right sm:px-6">
                      {customer.subscribed ? <Pill tone="green">Subscribed</Pill> : <span className="text-muted/50">—</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-line px-5 py-3.5 text-[11px] text-muted sm:px-6">
          <span>Showing {filtered.length} of {customers.length} people</span>
          <span>Segments: VIP = 3+ orders or ₦300k+ requested</span>
        </div>
      </div>
    </div>
  );
}
