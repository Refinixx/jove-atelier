import { NextResponse } from "next/server";
import { changeAdminPassword, getAdmin } from "@/lib/auth";
import { apiError, guardOrigin } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(req: Request) {
  const admin = await getAdmin();
  if (!admin) return apiError("Please sign in to the admin workspace.", 401);
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  let body: { current?: string; next?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return apiError("Invalid request body.");
  }
  const current = String(body.current ?? "");
  const next = String(body.next ?? "");
  if (!current || !next) return apiError("Enter your current and new password.");
  if (next.length < 8) return apiError("New password must be at least 8 characters.");
  if (next === current) return apiError("Choose a new password that is different from the current one.");

  const result = changeAdminPassword(admin.id, current, next);
  if (!result.ok) return apiError(result.error || "Could not change password.", 400);
  return NextResponse.json({ ok: true, message: "Password updated. Use it next time you sign in." });
}
