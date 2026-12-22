import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { setInquiryStatus } from "@/lib/db";
import { apiError, cleanText, guardOrigin } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Context) {
  const admin = await getAdmin();
  if (!admin) return apiError("Please sign in to the admin workspace.", 401);
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  const { id } = await params;
  let body: { status?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return apiError("Invalid request body.");
  }
  const status = body.status === "handled" ? "handled" : "new";
  try {
    const inquiry = setInquiryStatus(cleanText(id, 60), status);
    if (!inquiry) return apiError("That message could not be found.", 404);
    return NextResponse.json({ ok: true, inquiry });
  } catch (error) {
    console.error("[admin:inquiries:update]", error);
    return apiError("Could not update this message right now.", 500);
  }
}
