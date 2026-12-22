import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { emailConfigured, EMAIL_TEMPLATES, sendTestEmail } from "@/lib/email";
import { apiError, cleanText, guardOrigin, isEmail } from "@/lib/http";
import type { EmailTemplateKey } from "@/lib/email-templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const admin = await getAdmin();
  if (!admin) return apiError("Please sign in to the admin workspace.", 401);
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  let body: { to?: string; template?: string; name?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return apiError("Invalid request body.");
  }

  const to = cleanText(body.to, 160).toLowerCase();
  if (!isEmail(to)) return apiError("Enter a valid email address to send the test to.", 400, { field: "to" });
  const key = cleanText(body.template, 40) as EmailTemplateKey;
  if (!EMAIL_TEMPLATES.some((template) => template.key === key)) return apiError("Choose a valid email template.");

  try {
    const email = await sendTestEmail(to, key, cleanText(body.name, 60) || admin.name);
    return NextResponse.json({ ok: true, email, configured: emailConfigured() }, { status: 201 });
  } catch (error) {
    console.error("[admin:emails:test]", error);
    return apiError("Could not send the test email right now.", 500);
  }
}
