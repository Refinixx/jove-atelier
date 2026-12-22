import { NextResponse } from "next/server";
import { addOrder } from "@/lib/db";
import { notify } from "@/lib/email";
import { apiError, cleanMultiline, cleanText, guardOrigin, isEmail, isPhone } from "@/lib/http";
import { makeReference } from "@/lib/format";
import { SITE } from "@/lib/brand";
import { getStoreSettings } from "@/lib/settings";
import type { OrderItem, StoredOrder } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAYMENT_METHODS = new Set(["bank-transfer", "payment-link", "invoice"]);

function deliveryFeeFor(region: string): number {
  if (region === "Port Harcourt Metro") return SITE.phDeliveryFee;
  if (region === "Nigeria (outside Rivers)") return SITE.nationwideDeliveryFee;
  return 0;
}

export async function POST(req: Request) {
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return apiError("Invalid request body.");
  }

  const customerRaw = (body.customer ?? {}) as Record<string, unknown>;
  const recipientRaw = (body.recipient ?? {}) as Record<string, unknown>;
  const rawItems = Array.isArray(body.items) ? body.items : [];

  const customer = {
    name: cleanText(customerRaw.name, 80),
    email: cleanText(customerRaw.email, 160).toLowerCase(),
    phone: cleanText(customerRaw.phone, 30),
  };
  const recipient = {
    name: cleanText(recipientRaw.name, 80),
    phone: cleanText(recipientRaw.phone, 30),
    region: cleanText(recipientRaw.region, 60),
    city: cleanText(recipientRaw.city, 80),
    address: cleanMultiline(recipientRaw.address, 400),
    landmark: cleanText(recipientRaw.landmark, 160),
    date: cleanText(recipientRaw.date, 20),
    note: cleanMultiline(recipientRaw.note, 500),
  };
  const giftNote = cleanMultiline(body.giftNote, 220);
  const paymentMethod = cleanText(body.paymentMethod, 30);

  if (customer.name.length < 2) return apiError("Please add your full name.", 400, { field: "customer.name" });
  if (!isEmail(customer.email)) return apiError("Enter a valid email address.", 400, { field: "customer.email" });
  if (!isPhone(customer.phone)) return apiError("Enter a valid WhatsApp number.", 400, { field: "customer.phone" });
  if (recipient.name.length < 2) return apiError("Please add the recipient's name.", 400, { field: "recipient.name" });
  if (!isPhone(recipient.phone)) return apiError("Enter a valid recipient phone number.", 400, { field: "recipient.phone" });
  if (!["Port Harcourt Metro", "Nigeria (outside Rivers)", "International"].includes(recipient.region)) {
    return apiError("Choose a delivery region.", 400, { field: "recipient.region" });
  }
  if (recipient.city.length < 2) return apiError("Please add the delivery city or area.", 400, { field: "recipient.city" });
  if (recipient.address.length < 8) return apiError("Please add the full delivery address.", 400, { field: "recipient.address" });
  if (!PAYMENT_METHODS.has(paymentMethod)) return apiError("Choose a payment method.", 400, { field: "paymentMethod" });
  if (rawItems.length < 1 || rawItems.length > 30) return apiError("Your bag is empty.");

  const items: OrderItem[] = [];
  for (const raw of rawItems) {
    const item = (raw ?? {}) as Record<string, unknown>;
    const name = cleanText(item.name, 120);
    const price = Math.round(Number(item.price));
    const quantity = Math.round(Number(item.quantity));
    if (!name || !Number.isFinite(price) || price < 0 || price > 10_000_000) return apiError("One of the items in your bag is invalid.");
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 50) return apiError("One of the quantities in your bag is invalid.");
    items.push({
      id: cleanText(item.id, 160),
      name,
      image: cleanText(item.image, 300),
      price,
      quantity,
      meta: cleanText(item.meta, 400),
      note: cleanMultiline(item.note, 220) || undefined,
      kind: item.kind === "custom-box" ? "custom-box" : "product",
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (subtotal > 20_000_000) return apiError("This order is too large for online checkout — please contact us on WhatsApp for a tailored quote.");

  // Delivery is paid by the customer on every order (free only when a delivery fee is genuinely zero).
  const deliveryFee = deliveryFeeFor(recipient.region);
  const reference = makeReference("JVA");
  const createdAt = new Date().toISOString();
  const order: StoredOrder = {
    reference,
    createdAt,
    status: "received",
    paymentStatus: "unpaid",
    adminNotes: "",
    history: [{ status: "received", at: createdAt, by: "system", note: "Gift request received" }],
    customer,
    recipient,
    giftNote,
    paymentMethod,
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  };

  try {
    addOrder(order);
    const settings = getStoreSettings();
    const tasks = [
      notify({ to: customer.email, toName: customer.name, template: "order-confirmation", data: { order } }),
    ];
    if (settings.orderAlertEmail && settings.emailNotifications) {
      tasks.push(notify({ to: settings.orderAlertEmail, template: "order-alert", data: { order } }));
    }
    await Promise.allSettled(tasks);
    return NextResponse.json({ ok: true, reference, order }, { status: 201 });
  } catch (error) {
    console.error("[orders:create]", error);
    return apiError("Could not place your gift request right now. Please try again or order on WhatsApp.", 500);
  }
}
