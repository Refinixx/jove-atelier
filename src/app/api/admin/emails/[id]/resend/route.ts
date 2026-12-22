import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { resendEmail } from "@/lib/email";
import { apiError, cleanText, guardOrigin } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Context) {
  const admin = await getAdmin();
  if (!admin) return apiError("Please sign in to the admin workspace.", 401);
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  const { id } = await params;
  try {
    const email = await resendEmail(cleanText(id, 80));
    if (!email) return apiError("That email could not be found.", 404);
    return NextResponse.json({ ok: true, email });
  } catch (error) {
    console.error("[admin:emails:resend]", error);
    return apiError("Could not resend this email right now.", 500);
  }
}
