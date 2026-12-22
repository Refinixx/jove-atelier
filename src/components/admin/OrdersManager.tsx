"use client";

import { useMemo, useState } from "react";
import { Check, Download, Loader2, Mail, MapPin, Search, Truck, User as UserIcon, X } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { KpiCard, Pill } from "@/components/admin/ui";
import SelectMenu from "@/components/ui/SelectMenu";
import { cn, formatDate, formatNaira } from "@/lib/format";
import type { OrderStatus, PaymentStatus, StoredOrder } from "@/lib/types";

const STATUSES: { value: OrderStatus; label: string; hint: string }[] = [
  { value: "received", label: "Received", hint: "New request — awaiting confirmation" },
  { value: "confirmed", label: "Confirmed", hint: "Payment or details confirmed" },
  { value: "wrapping", label: "Wrapping", hint: "Being packed by hand in the studio" },
  { value: "dispatched", label: "Dispatched", hint: "With the rider or courier" },
  { value: "delivered", label: "Delivered", hint: "Handed over to the recipient" },
  { value: "cancelled", label: "Cancelled", hint: "Order cancelled" },
];

const STATUS_TONE: Record<OrderStatus, "amber" | "blue" | "sky" | "green" | "red" | "gray"> = {
  received: "amber",
  confirmed: "blue",
  wrapping: "amber",
  dispatched: "sky",
  delivered: "green",
  cancelled: "red",
};

const STATUS_LABEL: Record<OrderStatus, string> = Object.fromEntries(STATUSES.map((status) => [status.value, status.label])) as Record<OrderStatus, string>;

const PAYMENT_TONE: Record<PaymentStatus, "green" | "amber" | "red"> = { paid: "green", unpaid: "amber", refunded: "red" };

const PAYMENT_LABELS: Record<string, string> = {
  "bank-transfer": "Bank transfer",
  "payment-link": "Payment link",
  invoice: "Corporate invoice",
};

const TABS: { id: string; label: string }[] = [
  { id: "all", label: "All" },
  ...STATUSES.map((status) => ({ id: status.value, label: status.label })),
];

export default function OrdersManager({ initialOrders, initialReference }: { initialOrders: StoredOrder[]; initialReference?: string }) {
  const [orders, setOrders] = useState<StoredOrder[]>(initialOrders);
  const initialSelected = initialOrders.find((order) => order.reference === initialReference) ?? null;
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedRef, setSelectedRef] = useState<string | null>(initialSelected?.reference ?? null);
  const [status, setStatus] = useState<OrderStatus>(initialSelected?.status ?? "received");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(initialSelected?.paymentStatus ?? "unpaid");
  const [statusNote, setStatusNote] = useState("");
  const [adminNotes, setAdminNotes] = useState(initialSelected?.adminNotes ?? "");
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const selected = orders.find((order) => order.reference === selectedRef) ?? null;

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: orders.length };
    for (const order of orders) map[order.status] = (map[order.status] ?? 0) + 1;
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (tab !== "all" && order.status !== tab) return false;
      if (!needle) return true;
      return [
        order.reference,
        order.customer.name,
        order.customer.email,
        order.customer.phone,
        order.recipient.name,
        order.recipient.phone,
        order.recipient.city,
        order.recipient.region,
        ...order.items.map((item) => item.name),
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [orders, tab, query]);

  const stats = useMemo(() => {
    const live = orders.filter((order) => order.status !== "cancelled");
    const paid = live.filter((order) => order.paymentStatus === "paid");
    const unpaid = live.filter((order) => order.paymentStatus === "unpaid");
    return {
      requested: live.reduce((sum, order) => sum + order.total, 0),
      paidRevenue: paid.reduce((sum, order) => sum + order.total, 0),
      paidCount: paid.length,
      toFulfil: orders.filter((order) => order.status === "received" || order.status === "confirmed" || order.status === "wrapping").length,
      unpaidCount: unpaid.length,
      unpaidValue: unpaid.reduce((sum, order) => sum + order.total, 0),
    };
  }, [orders]);

  function openOrder(order: StoredOrder) {
    setSelectedRef(order.reference);
    setStatus(order.status);
    setPaymentStatus(order.paymentStatus);
    setStatusNote("");
    setAdminNotes(order.adminNotes);
    setNotifyCustomer(true);
    setMessage(null);
  }

  function closeOrder() {
    setSelectedRef(null);
    setMessage(null);
  }

  async function saveOrder() {
    if (!selected || saving) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(selected.reference)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, paymentStatus, adminNotes, note: statusNote, notifyCustomer }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        order?: StoredOrder;
        email?: { status: string; error?: string } | null;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.order) {
        setMessage({ tone: "error", text: data.error || "Could not update this order." });
        setSaving(false);
        return;
      }
      const updated = data.order;
      setOrders((current) => current.map((order) => (order.reference === updated.reference ? updated : order)));
      setStatus(updated.status);
      setPaymentStatus(updated.paymentStatus);
      setStatusNote("");
      const emailText =
        data.email === null
          ? ""
          : data.email?.status === "sent"
            ? " A status email was sent to the customer."
            : data.email?.status === "queued"
              ? " A status email is waiting in the outbox (SMTP not configured)."
              : data.email?.status === "failed"
                ? " The status email could not be delivered — check Emails."
                : "";
      setMessage({ tone: "ok", text: `Order ${updated.reference} saved.${emailText}` });
    } catch {
      setMessage({ tone: "error", text: "Could not reach the server. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-muted">Store workspace · Orders</p>
          <h1 className="mt-2 font-display text-[30px] font-bold leading-[1.03] tracking-[-0.045em] text-ink sm:text-[38px]">Gift requests</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">Confirm payments, add studio notes and keep customers updated with branded status emails.</p>
        </div>
        <a href="/api/admin/export?type=orders" className="btn btn-light !px-4 !py-3 text-xs">
          <Download className="h-3.5 w-3.5" /> Export CSV
        </a>
      </div>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard label="Total requests" value={String(orders.length)} note={`${counts.delivered ?? 0} delivered · ${counts.cancelled ?? 0} cancelled`} icon="bag" tone="ink" />
        <KpiCard label="Requested value" value={formatNaira(stats.requested)} note="Active requests, delivery included" icon="wallet" tone="blue" />
        <KpiCard label="Paid revenue" value={formatNaira(stats.paidRevenue)} note={`${stats.paidCount} paid requests`} icon="banknote" tone="green" />
        <KpiCard label="To fulfil / unpaid" value={`${stats.toFulfil} / ${stats.unpaidCount}`} note={`${formatNaira(stats.unpaidValue)} awaiting payment`} icon="truck" tone="rose" />
      </section>

      <div className="admin-card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition",
                  tab === item.id ? "bg-ink text-cream" : "bg-paper text-ink-soft hover:bg-cream",
                )}
              >
                {item.label}
                <span className={cn("rounded-full px-1.5 py-0.5 text-[9.5px]", tab === item.id ? "bg-white/15 text-cream" : "bg-white text-muted")}>{counts[item.id] ?? 0}</span>
              </button>
            ))}
          </div>
          <div className="flex h-10 items-center gap-2 rounded-full bg-paper px-3.5 transition-colors focus-within:bg-cream lg:w-72">
            <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search requests, customers…"
              aria-label="Search orders"
              className="min-w-0 flex-1 bg-transparent text-xs font-medium outline-none placeholder:font-normal placeholder:text-muted"
            />
            {query ? (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-muted hover:text-ink">
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left">
            <thead>
              <tr className="border-b border-line bg-paper/60 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                <th className="px-5 py-3.5 sm:px-6">Request</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Recipient</th>
                <th className="px-4 py-3.5">Delivery</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Total</th>
                <th className="px-5 py-3.5 text-right sm:px-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/80">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-16 text-center">
                    <p className="font-display text-lg font-bold tracking-[-0.02em] text-ink">No gift requests match this view</p>
                    <p className="mt-1 text-xs text-muted">Try another status tab or clear your search.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.reference} className="text-[12.5px] transition hover:bg-paper/50">
                    <td className="px-5 py-4 sm:px-6">
                      <button type="button" onClick={() => openOrder(order)} className="text-left font-bold text-ink hover:text-brand">
                        {order.reference}
                      </button>
                      <p className="mt-0.5 text-[10.5px] text-muted">{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod} · {order.items.reduce((sum, item) => sum + item.quantity, 0)} items</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="max-w-[160px] truncate font-semibold text-ink">{order.customer.name}</p>
                      <p className="max-w-[160px] truncate text-[10.5px] text-muted">{order.customer.email}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="max-w-[150px] truncate font-medium text-ink">{order.recipient.name}</p>
                      <p className="max-w-[150px] truncate text-[10.5px] text-muted">{order.recipient.city}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-xs text-ink-soft">{order.recipient.region}</p>
                      <p className="text-[10.5px] text-muted">{order.recipient.region === "International" ? "Quoted separately" : formatNaira(order.deliveryFee)}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-4"><Pill tone={PAYMENT_TONE[order.paymentStatus]} className="capitalize">{order.paymentStatus}</Pill></td>
                    <td className="px-4 py-4"><Pill tone={STATUS_TONE[order.status]}>{STATUS_LABEL[order.status]}</Pill></td>
                    <td className="px-4 py-4 text-right font-bold text-ink">{formatNaira(order.total)}</td>
                    <td className="px-5 py-4 text-right sm:px-6">
                      <button type="button" onClick={() => openOrder(order)} className="rounded-full bg-paper px-3.5 py-2 text-[11px] font-bold text-ink transition hover:bg-brand hover:text-cream">
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-line px-5 py-3.5 text-[11px] text-muted sm:px-6">
          <span>Showing {filtered.length} of {orders.length} requests</span>
          <span>Click a request to view details and update its status</span>
        </div>
      </div>

      {/* Order modal */}
      {selected ? (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/55 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-label={`Order ${selected.reference}`}>
          <button type="button" aria-label="Close order" onClick={closeOrder} className="absolute inset-0" />
          <div className="animate-fade-up relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[30px] bg-[#fffdf9] shadow-2xl sm:rounded-[30px]">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-line bg-[#fffdf9]/95 px-5 py-4 backdrop-blur sm:px-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Gift request details</p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.03em] text-ink">{selected.reference}</h2>
                <p className="mt-1 text-[11px] text-muted">{formatDate(selected.createdAt, { hour: "numeric", minute: "2-digit" })} · {PAYMENT_LABELS[selected.paymentMethod] || selected.paymentMethod}</p>
              </div>
              <button type="button" onClick={closeOrder} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition hover:bg-cream" aria-label="Close order">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 px-5 py-5 sm:px-6">
              {message ? (
                <div className={cn("flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs font-medium leading-relaxed", message.tone === "ok" ? "bg-[#e9f0e2] text-[#3f6037]" : "bg-[#f9e3e0] text-[#9a2f37]")}>
                  {message.tone === "ok" ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
                  {message.text}
                </div>
              ) : null}

              {/* Status editor */}
              <div className="rounded-[22px] bg-paper/70 p-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted">Update request</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <span className="field-label">Order status</span>
                    <SelectMenu
                      value={status}
                      onChange={(value) => setStatus(value as OrderStatus)}
                      options={STATUSES.map((item) => ({ value: item.value, label: item.label, hint: item.hint }))}
                      ariaLabel="Order status"
                      variant="field"
                      buttonClassName="!h-[42px] !text-xs"
                    />
                  </div>
                  <div>
                    <span className="field-label">Payment status</span>
                    <SelectMenu
                      value={paymentStatus}
                      onChange={(value) => setPaymentStatus(value as PaymentStatus)}
                      options={[
                        { value: "unpaid", label: "Unpaid", hint: "Awaiting payment" },
                        { value: "paid", label: "Paid", hint: "Payment confirmed" },
                        { value: "refunded", label: "Refunded", hint: "Money returned" },
                      ]}
                      ariaLabel="Payment status"
                      variant="field"
                      buttonClassName="!h-[42px] !text-xs"
                    />
                  </div>
                </div>
                <label className="mt-3 block">
                  <span className="field-label">Customer email note <span className="font-normal text-muted">(optional — included if status changes)</span></span>
                  <input
                    value={statusNote}
                    onChange={(event) => setStatusNote(event.target.value.slice(0, 240))}
                    placeholder="e.g. Your gift is with our rider and will arrive before 3pm."
                    className="field !bg-white"
                  />
                </label>
                <label className="mt-3 block">
                  <span className="field-label">Internal studio notes <span className="font-normal text-muted">(not shown to customer)</span></span>
                  <textarea value={adminNotes} onChange={(event) => setAdminNotes(event.target.value.slice(0, 1500))} rows={2} placeholder="Rider name, substitution, gift note details…" className="field resize-none !bg-white" />
                </label>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <label className="flex cursor-pointer items-center gap-2.5 text-[11px] font-medium text-ink-soft">
                    <input type="checkbox" checked={notifyCustomer} onChange={(event) => setNotifyCustomer(event.target.checked)} className="peer sr-only" />
                    <span aria-hidden="true" className={cn("relative h-5 w-9 rounded-full transition", notifyCustomer ? "bg-brand" : "bg-line")}>
                      <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all", notifyCustomer ? "left-[18px]" : "left-0.5")} />
                    </span>
                    <Mail className="h-3.5 w-3.5 text-muted" /> Email the customer when the status changes
                  </label>
                  <button type="button" onClick={saveOrder} disabled={saving} className="btn btn-primary !px-4 !py-2.5 text-xs disabled:opacity-60">
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Save changes
                  </button>
                </div>
              </div>

              {/* Items */}
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted">Items ({selected.items.reduce((sum, item) => sum + item.quantity, 0)})</p>
                <ul className="mt-3 divide-y divide-line rounded-[22px] bg-paper/50 px-3.5">
                  {selected.items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3.5 py-3">
                      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-cream">
                        <SmartImage src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-bold text-ink">{item.name}</p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted">{item.meta || (item.kind === "custom-box" ? "Custom box" : "Curated gift")} · Qty {item.quantity}</p>
                        {item.note ? <p className="mt-0.5 truncate text-[10.5px] italic text-brand/80">&ldquo;{item.note}&rdquo;</p> : null}
                      </div>
                      <span className="shrink-0 text-[13px] font-bold text-ink">{formatNaira(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="ml-auto mt-3 max-w-xs space-y-2 text-xs">
                  <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-semibold text-ink">{formatNaira(selected.subtotal)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Delivery · {selected.recipient.region}</dt><dd className="font-semibold text-ink">{selected.recipient.region === "International" ? "Quoted separately" : formatNaira(selected.deliveryFee)}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Gift wrap &amp; note</dt><dd className="font-semibold text-brand">Included</dd></div>
                  <div className="flex justify-between border-t border-line pt-2 text-sm font-bold text-ink"><dt>{selected.recipient.region === "International" ? "Estimated total" : "Total"}</dt><dd>{formatNaira(selected.total)}</dd></div>
                </dl>
              </div>

              {/* Customer + delivery */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[22px] bg-paper/70 p-4">
                  <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted"><UserIcon className="h-3.5 w-3.5" /> Customer</p>
                  <p className="mt-2.5 text-[13px] font-bold text-ink">{selected.customer.name}</p>
                  <p className="mt-1 text-xs text-muted">{selected.customer.email}</p>
                  <p className="mt-0.5 text-xs text-muted">{selected.customer.phone}</p>
                </div>
                <div className="rounded-[22px] bg-paper/70 p-4">
                  <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted"><MapPin className="h-3.5 w-3.5" /> Deliver to</p>
                  <p className="mt-2.5 text-[13px] font-bold text-ink">{selected.recipient.name} · {selected.recipient.phone}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">{selected.recipient.address}{selected.recipient.city ? `, ${selected.recipient.city}` : ""}{selected.recipient.landmark ? ` · ${selected.recipient.landmark}` : ""}</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10.5px] font-semibold text-ink-soft">
                    <Truck className="h-3 w-3 text-brand" /> {selected.recipient.region}{selected.recipient.date ? ` · ${formatDate(selected.recipient.date, { weekday: "short" })}` : ""}
                  </p>
                </div>
              </div>

              {selected.giftNote ? (
                <div className="rounded-[22px] bg-brand-soft/55 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand">Handwritten gift note</p>
                  <p className="mt-2 font-serif text-[20px] font-medium italic leading-snug text-brand-deep">&ldquo;{selected.giftNote}&rdquo;</p>
                </div>
              ) : null}

              {selected.history.length > 1 ? (
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted">History</p>
                  <ul className="mt-2.5 space-y-2">
                    {selected.history.map((entry, index) => (
                      <li key={`${entry.at}-${index}`} className="flex items-start gap-2.5 text-[11.5px] text-ink-soft">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                        <span>
                          <strong className="font-semibold text-ink">{STATUS_LABEL[entry.status]}</strong> · {formatDate(entry.at, { hour: "numeric", minute: "2-digit" })} · {entry.by}
                          {entry.note ? <span className="block text-[11px] text-muted">{entry.note}</span> : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
