import { NextResponse } from "next/server";
import { addInquiry } from "@/lib/db";
import { notify } from "@/lib/email";
import { apiError, cleanMultiline, cleanText, guardOrigin, isEmail } from "@/lib/http";
import { makeReference } from "@/lib/format";
import { getStoreSettings } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return apiError("Invalid request body.");
  }

  const type = body.type === "corporate" ? "corporate" : "general";
  const name = cleanText(body.name, 80);
  const email = cleanText(body.email, 160).toLowerCase();
  const phone = cleanText(body.phone, 30);
  const company = cleanText(body.company, 100);
  const occasion = cleanText(body.occasion, 80);
  const quantity = cleanText(body.quantity, 30);
  const budget = cleanText(body.budget, 60);
  const city = cleanText(body.city, 80);
  const message = cleanMultiline(body.message, 1800);

  if (name.length < 2) return apiError("Please add your name.", 400, { field: "name" });
  if (!isEmail(email)) return apiError("Enter a valid email address.", 400, { field: "email" });
  if (type === "corporate" && company.length < 2) return apiError("Please add your company or organisation.", 400, { field: "company" });
  if (message.length < 10) return apiError("Tell us a little more — at least 10 characters.", 400, { field: "message" });

  const id = makeReference(type === "corporate" ? "JVA-C" : "JVA-G");

  try {
    const inquiry = addInquiry({ id, type, name, email, phone, company, occasion, quantity, budget, city, message });
    const settings = getStoreSettings();
    const alertTo = settings.orderAlertEmail || process.env.ORDER_ALERT_EMAIL || "";
    const tasks = [
      notify({
        to: email,
        toName: name,
        template: type === "corporate" ? "corporate-ack" : "contact-ack",
        data: { inquiry },
      }),
    ];
    if (alertTo && settings.emailNotifications) {
      tasks.push(
        notify({
          to: alertTo,
          template: type === "corporate" ? "corporate-alert" : "contact-alert",
          data: { inquiry },
        }),
      );
    }
    await Promise.allSettled(tasks);

    return NextResponse.json(
      {
        ok: true,
        reference: id,
        message:
          type === "corporate"
            ? "Thank you — your brief is with our corporate gifting team. We'll reply within one business day (usually much sooner)."
            : "Thank you — your message is with us. We usually reply within the hour during studio hours.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[inquiries:create]", error);
    return apiError("Could not send your message right now. Please try again or reach us on WhatsApp.", 500);
  }
}
