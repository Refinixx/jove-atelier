import type { Metadata } from "next";
import OrdersManager from "@/components/admin/OrdersManager";
import { listOrders } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Orders" };

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const referenceParam = Array.isArray(params.order) ? params.order[0] : params.order;
  return <OrdersManager initialOrders={listOrders()} initialReference={referenceParam} />;
}
