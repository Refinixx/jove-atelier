import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getOrder, updateOrder } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { apiError, cleanMultiline, cleanText, guardOrigin } from "@/lib/http";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ORDER_STATUSES: OrderStatus[] = ["received", "confirmed", "wrapping", "dispatched", "delivered", "cancelled"];
const PAYMENT_STATUSES: PaymentStatus[] = ["unpaid", "paid", "refunded"];

type Context = { params: Promise<{ reference: string }> };

export async function PATCH(req: Request, { params }: Context) {
  const admin = await getAdmin();
  if (!admin) return apiError("Please sign in to the admin workspace.", 401);
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  const { reference } = await params;
  let body: { status?: string; paymentStatus?: string; adminNotes?: string; note?: string; notifyCustomer?: boolean };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return apiError("Invalid request body.");
  }

  const current = getOrder(cleanText(reference, 60));
  if (!current) return apiError("That order could not be found.", 404);

  const status = ORDER_STATUSES.includes(body.status as OrderStatus) ? (body.status as OrderStatus) : current.status;
  const paymentStatus = PAYMENT_STATUSES.includes(body.paymentStatus as PaymentStatus) ? (body.paymentStatus as PaymentStatus) : current.paymentStatus;
  const adminNotes = cleanMultiline(body.adminNotes, 1500);
  const note = cleanText(body.note, 240);
  const statusChanged = status !== current.status;

  try {
    const updated = updateOrder(current.reference, {
      status,
      paymentStatus,
      adminNotes,
      by: admin.name,
      ...(statusChanged ? { note: note || undefined } : {}),
    });
    if (!updated) return apiError("That order could not be found.", 404);

    let email: { status: string; id: string; error?: string } | null = null;
    if (statusChanged && body.notifyCustomer !== false) {
      const record = await sendEmail({
        to: updated.customer.email,
        toName: updated.customer.name,
        template: "order-status",
        data: { order: updated, status: updated.status, note: note || undefined },
      });
      email = { status: record.status, id: record.id, error: record.error || undefined };
    }
    return NextResponse.json({ ok: true, order: updated, email });
  } catch (error) {
    console.error("[admin:orders:update]", error);
    return apiError("Could not update this order right now.", 500);
  }
}
