import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { deleteStoredReview, setReviewStatus } from "@/lib/db";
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
  const status = body.status === "hidden" ? "hidden" : "published";
  try {
    const updated = setReviewStatus(cleanText(id, 80), status);
    if (!updated) return apiError("That review could not be found. Seeded stories are read-only.", 404);
    return NextResponse.json({ ok: true, status });
  } catch (error) {
    console.error("[admin:reviews:update]", error);
    return apiError("Could not update this review right now.", 500);
  }
}

export async function DELETE(req: Request, { params }: Context) {
  const admin = await getAdmin();
  if (!admin) return apiError("Please sign in to the admin workspace.", 401);
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  const { id } = await params;
  try {
    const removed = deleteStoredReview(cleanText(id, 80));
    if (!removed) return apiError("That review could not be found. Seeded stories are read-only.", 404);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin:reviews:delete]", error);
    return apiError("Could not delete this review right now.", 500);
  }
}
