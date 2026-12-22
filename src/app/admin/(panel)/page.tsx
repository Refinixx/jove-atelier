import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download, Inbox, Mail, Package, Plus, Sparkles, Star, Target } from "lucide-react";
import AdminBarChart, { type BarPoint } from "@/components/admin/AdminBarChart";
import { AdminCard, KpiCard, Pill, SectionHeading } from "@/components/admin/ui";
import { getAdmin } from "@/lib/auth";
import { listCatalog } from "@/lib/catalog";
import { listInquiries, listOrders } from "@/lib/db";
import { countEmails } from "@/lib/email";
import { formatDate, formatNaira } from "@/lib/format";
import { getStoreSettings } from "@/lib/settings";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Overview" };

const STATUS_TONE: Record<OrderStatus, "amber" | "blue" | "sky" | "green" | "red" | "gray"> = {
  received: "amber",
  confirmed: "blue",
  wrapping: "amber",
  dispatched: "sky",
  delivered: "green",
  cancelled: "red",
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  received: "Received",
  confirmed: "Confirmed",
  wrapping: "Wrapping",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const PAYMENT_TONE: Record<PaymentStatus, "green" | "amber" | "red"> = {
  paid: "green",
  unpaid: "amber",
  refunded: "red",
};

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function AdminOverviewPage() {
  const admin = await getAdmin();
  const settings = getStoreSettings();
  const orders = listOrders();
  const products = listCatalog(true);
  const inquiries = listInquiries();
  const emails = countEmails();

  const liveOrders = orders.filter((order) => order.status !== "cancelled");
  const requestedValue = liveOrders.reduce((sum, order) => sum + order.total, 0);
  const paidOrders = liveOrders.filter((order) => order.paymentStatus === "paid");
  const paidRevenue = paidOrders.reduce((sum, order) => sum + order.total, 0);
  const unpaidOrders = liveOrders.filter((order) => order.paymentStatus === "unpaid");
  const unpaidValue = unpaidOrders.reduce((sum, order) => sum + order.total, 0);
  const aov = liveOrders.length ? Math.round(requestedValue / liveOrders.length) : 0;
  const toFulfil = orders.filter((order) => order.status === "received" || order.status === "confirmed" || order.status === "wrapping").length;
  const newInquiries = inquiries.filter((inquiry) => inquiry.status === "new");
  const lowStock = products.filter((product) => product.status === "active" && (product.stock ?? 0) <= (product.lowStockThreshold ?? settings.lowStockThreshold));

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString();
  const monthOrders = liveOrders.filter((order) => order.createdAt >= monthStart && order.createdAt < monthEnd);
  const monthValue = monthOrders.reduce((sum, order) => sum + order.total, 0);
  const goal = settings.monthlyGoal;
  const progress = goal > 0 ? Math.min(100, Math.round((monthValue / goal) * 100)) : 0;
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate());
  const monthLabel = now.toLocaleDateString("en-NG", { month: "long" });

  // Last 14 days of requested value
  const chart: BarPoint[] = [];
  for (let offset = 13; offset >= 0; offset -= 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    const dayOrders = liveOrders.filter((order) => order.createdAt.slice(0, 10) === key);
    chart.push({
      label: day.toLocaleDateString("en-NG", { day: "numeric", month: "short" }).replace(" ", "\u00a0"),
      fullLabel: day.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" }),
      value: dayOrders.reduce((sum, order) => sum + order.total, 0),
      count: dayOrders.length,
    });
  }

  // Best-selling gifts from order history
  const giftTotals = new Map<string, { units: number; value: number }>();
  for (const order of liveOrders) {
    for (const item of order.items) {
      const current = giftTotals.get(item.name) ?? { units: 0, value: 0 };
      current.units += item.quantity;
      current.value += item.price * item.quantity;
      giftTotals.set(item.name, current);
    }
  }
  const topGifts = [...giftTotals.entries()].sort((a, b) => b[1].value - a[1].value).slice(0, 5);
  const maxGiftValue = Math.max(1, ...topGifts.map(([, value]) => value.value));

  const todayLabel = now.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="space-y-5 lg:space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-muted">{todayLabel} · Store overview</p>
          <h1 className="mt-2 flex flex-wrap items-center gap-2.5 font-display text-[30px] font-bold leading-[1.03] tracking-[-0.045em] text-ink sm:text-[40px]">
            {greeting()}, {admin?.name.split(" ")[0] || "there"}
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-sun sm:h-10 sm:w-10">
              <Sparkles className="h-4 w-4 text-brand-deep sm:h-5 sm:w-5" />
            </span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted">Here&apos;s how Jové Atelier is doing today — and what needs your eye next.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a href="/api/admin/export?type=orders" className="btn btn-light !px-4 !py-3 text-xs">
            <Download className="h-3.5 w-3.5" /> Export orders
          </a>
          <Link href="/admin/products?new=1" className="btn btn-primary !px-5 !py-3 text-xs">
            <Plus className="h-4 w-4" /> Add gift
          </Link>
        </div>
      </div>

      {/* Monthly goal banner */}
      <section className="brand-promo grain relative isolate overflow-hidden rounded-[28px] p-6 text-cream sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute right-40 top-10 h-28 w-28 rounded-full border border-white/15" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl flex-1">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-cream/85">
              <Target className="h-3.5 w-3.5 text-sun" /> {monthLabel} goal
            </p>
            <h2 className="mt-4 font-display text-[26px] font-bold leading-[1.08] tracking-[-0.04em] sm:text-[32px]">
              {goal > 0 ? (
                <>
                  You&apos;re {progress}% toward your {formatNaira(goal)} month.
                </>
              ) : (
                <>Set a monthly goal to track your progress here.</>
              )}
            </h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-cream/70">
              {goal === 0
                ? "Add a monthly goal in Settings and we'll show how the studio is tracking right here."
                : monthValue >= goal
                  ? `Goal reached — ${formatNaira(monthValue)} in gift requests so far this month. Keep going!`
                  : `${formatNaira(monthValue)} in gift requests so far. ${formatNaira(Math.max(0, goal - monthValue))} to go with ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left.`}
            </p>
            <div className="mt-5 max-w-xl">
              <div className="flex items-center justify-between text-[11px] font-medium text-cream/70">
                <span>{formatNaira(monthValue)} requested</span>
                <span>{formatNaira(goal)} goal</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-sun transition-all duration-700" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 lg:flex-col lg:items-end">
            <div className="flex h-[104px] w-[104px] shrink-0 flex-col items-center justify-center rounded-full border-[7px] border-white/15 bg-white/10 backdrop-blur">
              <span className="font-display text-[26px] font-bold leading-none tracking-[-0.04em]">{progress}%</span>
              <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-cream/60">of goal</span>
            </div>
            <Link href="/admin/orders" className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-sun">
              Review orders <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard label="Gift requests" value={String(orders.length)} note={`${toFulfil} to fulfil · ${orders.filter((order) => order.status === "delivered").length} delivered`} icon="bag" tone="ink" />
        <KpiCard label="Requested value" value={formatNaira(requestedValue)} note={`${formatNaira(aov)} average request`} icon="wallet" tone="blue" />
        <KpiCard label="Paid revenue" value={formatNaira(paidRevenue)} note={`${paidOrders.length} paid · ${formatNaira(unpaidValue)} outstanding`} icon="banknote" tone="green" />
        <KpiCard label="New inquiries" value={String(newInquiries.length)} note={`${emails.sent} emails delivered · ${emails.queued} in outbox`} icon="inbox" tone="amber" />
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <AdminCard className="p-5 sm:p-6">
            <SectionHeading title="Gift requests — last 14 days" subtitle={`${formatNaira(chart.reduce((sum, point) => sum + point.value, 0))} requested in the last two weeks`} />
            <div className="mt-6">
              <AdminBarChart data={chart} height={220} />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Average request</p>
                <p className="mt-1 font-display text-lg font-bold tracking-[-0.03em] text-ink sm:text-xl">{formatNaira(aov)}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Paid orders</p>
                <p className="mt-1 font-display text-lg font-bold tracking-[-0.03em] text-ink sm:text-xl">{paidOrders.length}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Unpaid value</p>
                <p className="mt-1 font-display text-lg font-bold tracking-[-0.03em] text-ink sm:text-xl">{formatNaira(unpaidValue)}</p>
              </div>
            </div>
          </AdminCard>

          <AdminCard className="overflow-hidden">
            <div className="p-5 pb-2 sm:p-6 sm:pb-2">
              <SectionHeading
                title="Recent gift requests"
                subtitle="The latest requests across your storefront"
                action={
                  <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline">
                    View all <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
            </div>
            <div className="overflow-x-auto px-2 pb-2 sm:px-3">
              <table className="w-full min-w-[640px] text-left">
                <thead>
                  <tr className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                    <th className="px-3 py-3 font-bold sm:px-4">Request</th>
                    <th className="px-3 py-3 font-bold">Customer</th>
                    <th className="px-3 py-3 font-bold">Date</th>
                    <th className="px-3 py-3 font-bold">Payment</th>
                    <th className="px-3 py-3 font-bold">Status</th>
                    <th className="px-3 py-3 text-right font-bold sm:px-4">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/80">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-xs text-muted">
                        No gift requests yet. Share the storefront or send a test request from checkout.
                      </td>
                    </tr>
                  ) : (
                    orders.slice(0, 6).map((order) => (
                      <tr key={order.reference} className="text-[12.5px] transition hover:bg-paper/60">
                        <td className="px-3 py-3.5 sm:px-4">
                          <Link href={`/admin/orders?order=${order.reference}`} className="font-semibold text-ink hover:text-brand">
                            {order.reference}
                          </Link>
                          <p className="mt-0.5 text-[10.5px] text-muted">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items</p>
                        </td>
                        <td className="px-3 py-3.5">
                          <p className="max-w-[160px] truncate font-medium text-ink">{order.customer.name}</p>
                          <p className="max-w-[160px] truncate text-[10.5px] text-muted">{order.recipient.city}</p>
                        </td>
                        <td className="px-3 py-3.5 text-xs text-muted">{formatDate(order.createdAt)}</td>
                        <td className="px-3 py-3.5">
                          <Pill tone={PAYMENT_TONE[order.paymentStatus]} className="capitalize">{order.paymentStatus}</Pill>
                        </td>
                        <td className="px-3 py-3.5">
                          <Pill tone={STATUS_TONE[order.status]}>{STATUS_LABEL[order.status]}</Pill>
                        </td>
                        <td className="px-3 py-3.5 text-right font-bold text-ink">{formatNaira(order.total)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </div>

        <div className="min-w-0 space-y-5">
          {/* Action queue */}
          <AdminCard className="p-5 sm:p-6">
            <SectionHeading title="Needs your eye" subtitle="A quick studio to-do list" />
            <div className="mt-4 space-y-2.5">
              <Link href="/admin/inquiries" className="flex items-center justify-between gap-3 rounded-[18px] bg-paper px-4 py-3.5 transition hover:bg-cream">
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-brand"><Inbox className="h-4 w-4" /></span>
                  <span>
                    <span className="block text-[12.5px] font-bold text-ink">New inquiries</span>
                    <span className="text-[10.5px] text-muted">Corporate &amp; contact messages</span>
                  </span>
                </span>
                <span className="font-display text-[20px] font-bold text-ink">{newInquiries.length}</span>
              </Link>
              <Link href="/admin/orders" className="flex items-center justify-between gap-3 rounded-[18px] bg-paper px-4 py-3.5 transition hover:bg-cream">
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f6ead6] text-[#8a5a1f]"><Sparkles className="h-4 w-4" /></span>
                  <span>
                    <span className="block text-[12.5px] font-bold text-ink">Orders to fulfil</span>
                    <span className="text-[10.5px] text-muted">Received, confirmed or wrapping</span>
                  </span>
                </span>
                <span className="font-display text-[20px] font-bold text-ink">{toFulfil}</span>
              </Link>
              <Link href="/admin/products" className="flex items-center justify-between gap-3 rounded-[18px] bg-paper px-4 py-3.5 transition hover:bg-cream">
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f9e3e0] text-[#9a2f37]"><Package className="h-4 w-4" /></span>
                  <span>
                    <span className="block text-[12.5px] font-bold text-ink">Low stock gifts</span>
                    <span className="text-[10.5px] text-muted">At or below their threshold</span>
                  </span>
                </span>
                <span className="font-display text-[20px] font-bold text-ink">{lowStock.length}</span>
              </Link>
              <Link href="/admin/emails" className="flex items-center justify-between gap-3 rounded-[18px] bg-paper px-4 py-3.5 transition hover:bg-cream">
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e9f0e2] text-[#4f6b45]"><Mail className="h-4 w-4" /></span>
                  <span>
                    <span className="block text-[12.5px] font-bold text-ink">Email outbox</span>
                    <span className="text-[10.5px] text-muted">{emails.queued} queued · {emails.failed} failed</span>
                  </span>
                </span>
                <span className="font-display text-[20px] font-bold text-ink">{emails.total}</span>
              </Link>
            </div>
          </AdminCard>

          {/* Top gifts */}
          <AdminCard className="p-5 sm:p-6">
            <SectionHeading title="Most requested gifts" subtitle="By value across all orders" />
            <div className="mt-4 space-y-3.5">
              {topGifts.length === 0 ? (
                <p className="text-xs text-muted">Gift popularity will appear here after your first order.</p>
              ) : (
                topGifts.map(([name, totals]) => (
                  <div key={name}>
                    <div className="flex items-center justify-between gap-3 text-[12px]">
                      <span className="min-w-0 truncate font-semibold text-ink">{name}</span>
                      <span className="shrink-0 font-bold text-ink">{formatNaira(totals.value)}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2.5">
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper">
                        <span className="block h-full rounded-full bg-brand" style={{ width: `${Math.max(6, Math.round((totals.value / maxGiftValue) * 100))}%` }} />
                      </span>
                      <span className="w-14 shrink-0 text-right text-[10.5px] text-muted">{totals.units} units</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </AdminCard>

          {/* Recent inquiries */}
          <AdminCard className="p-5 sm:p-6">
            <SectionHeading
              title="Latest inquiries"
              subtitle="Corporate briefs and contact messages"
              action={
                <Link href="/admin/inquiries" className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline">
                  Inbox <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="mt-4 space-y-2.5">
              {inquiries.length === 0 ? (
                <p className="text-xs text-muted">No inquiries yet.</p>
              ) : (
                inquiries.slice(0, 4).map((inquiry) => (
                  <Link key={inquiry.id} href={`/admin/inquiries?open=${inquiry.id}`} className="block rounded-[18px] bg-paper px-4 py-3 transition hover:bg-cream">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[12.5px] font-bold text-ink">{inquiry.name}{inquiry.company ? ` · ${inquiry.company}` : ""}</p>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-bold ${inquiry.type === "corporate" ? "bg-brand-soft text-brand" : "bg-white text-muted"}`}>{inquiry.type === "corporate" ? "Corporate" : "General"}</span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-[11px] text-muted">{inquiry.occasion || inquiry.message}</p>
                    <p className="mt-1 text-[10px] text-muted/80">{formatDate(inquiry.createdAt)} · {inquiry.status === "new" ? "Needs reply" : "Handled"}</p>
                  </Link>
                ))
              )}
            </div>
          </AdminCard>

          <div className="flex items-center gap-2.5 px-1 text-[11px] text-muted">
            <Star className="h-3.5 w-3.5 text-brand" /> Reviews and notifications stay in sync with the storefront.
          </div>
        </div>
      </div>
    </div>
  );
}
