import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/db";
import { notify } from "@/lib/email";
import { apiError, cleanText, guardOrigin, isEmail } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  let body: { email?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return apiError("Invalid request body.");
  }

  const email = cleanText(body.email, 160).toLowerCase();
  if (!isEmail(email)) return apiError("Enter a valid email address.");

  try {
    const isNew = addSubscriber(email);
    if (isNew) {
      await notify({ to: email, template: "newsletter-welcome", data: { subscriberEmail: email } });
    }
    return NextResponse.json({ ok: true, message: "You're on the list. Welcome to Jové Atelier." });
  } catch (error) {
    console.error("[newsletter:subscribe]", error);
    return apiError("Could not add you to the list right now. Please try again.", 500);
  }
}
