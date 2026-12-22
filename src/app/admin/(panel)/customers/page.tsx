import type { Metadata } from "next";
import CustomersManager, { type CustomerRow } from "@/components/admin/CustomersManager";
import { listOrders, listSubscribers } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Customers" };

export default function AdminCustomersPage() {
  const orders = listOrders();
  const subscribers = listSubscribers();
  const map = new Map<string, CustomerRow>();

  for (const order of orders) {
    if (order.status === "cancelled") continue;
    const email = order.customer.email.toLowerCase();
    const current =
      map.get(email) ??
      ({
        name: order.customer.name,
        email,
        phone: order.customer.phone,
        city: order.recipient.city,
        orders: 0,
        requested: 0,
        paid: 0,
        lastOrder: "",
        subscribed: false,
        segment: "New",
      } satisfies CustomerRow);
    current.name = order.customer.name || current.name;
    current.phone = order.customer.phone || current.phone;
    current.city = current.city || order.recipient.city;
    current.orders += 1;
    current.requested += order.total;
    if (order.paymentStatus === "paid") current.paid += order.total;
    if (!current.lastOrder || order.createdAt > current.lastOrder) current.lastOrder = order.createdAt;
    map.set(email, current);
  }

  for (const subscriber of subscribers) {
    const email = subscriber.email.toLowerCase();
    const existing = map.get(email);
    if (existing) {
      existing.subscribed = true;
    } else {
      map.set(email, {
        name: "",
        email,
        phone: "",
        city: "",
        orders: 0,
        requested: 0,
        paid: 0,
        lastOrder: "",
        subscribed: true,
        segment: "Subscriber",
      });
    }
  }

  const customers = [...map.values()]
    .map((customer) => {
      let segment: CustomerRow["segment"] = "Subscriber";
      if (customer.orders >= 3 || customer.requested >= 300000) segment = "VIP";
      else if (customer.orders === 2) segment = "Loyal";
      else if (customer.orders === 1) segment = "New";
      return { ...customer, segment };
    })
    .sort((a, b) => b.requested - a.requested || (b.lastOrder || "").localeCompare(a.lastOrder || ""));

  return <CustomersManager customers={customers} />;
}
