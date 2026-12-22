import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { listInquiries, listOrders, listSubscribers } from "@/lib/db";
import { apiError } from "@/lib/http";
import { formatDate } from "@/lib/format";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cell(value: unknown): string {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

function toCsv(rows: unknown[][]): string {
  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}

export async function GET(req: Request) {
  const admin = await getAdmin();
  if (!admin) return apiError("Please sign in to the admin workspace.", 401);

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "orders";

  let csv = "";
  let filename = "jove-export.csv";

  if (type === "orders") {
    const orders = listOrders();
    csv = toCsv([
      ["Reference", "Created", "Status", "Payment status", "Payment method", "Customer", "Email", "Phone", "Recipient", "Recipient phone", "Region", "City", "Address", "Subtotal NGN", "Delivery NGN", "Total NGN", "Gift note", "Items"],
      ...orders.map((order) => [
        order.reference,
        order.createdAt,
        order.status,
        order.paymentStatus,
        order.paymentMethod,
        order.customer.name,
        order.customer.email,
        order.customer.phone,
        order.recipient.name,
        order.recipient.phone,
        order.recipient.region,
        order.recipient.city,
        order.recipient.address,
        order.subtotal,
        order.deliveryFee,
        order.total,
        order.giftNote,
        order.items.map((item) => `${item.name} x${item.quantity} (${item.price})`).join("; "),
      ]),
    ]);
    filename = `jove-orders-${formatDate(new Date().toISOString())}.csv`;
  } else if (type === "subscribers") {
    const subscribers = listSubscribers();
    csv = toCsv([["Email", "Joined"], ...subscribers.map((item) => [item.email, item.createdAt])]);
    filename = `jove-atelier-list-${formatDate(new Date().toISOString())}.csv`;
  } else if (type === "inquiries") {
    const inquiries = listInquiries();
    csv = toCsv([
      ["Reference", "Type", "Status", "Created", "Name", "Email", "Phone", "Company", "Occasion", "Quantity", "Budget", "City", "Message"],
      ...inquiries.map((item) => [item.id, item.type, item.status, item.createdAt, item.name, item.email, item.phone, item.company, item.occasion, item.quantity, item.budget, item.city, item.message]),
    ]);
    filename = `jove-inquiries-${formatDate(new Date().toISOString())}.csv`;
  } else {
    return apiError("Unknown export type.", 400);
  }

  return new NextResponse("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename.replace(/[^a-zA-Z0-9._-]/g, "-")}"`,
      "Cache-Control": "no-store",
    },
  });
}
