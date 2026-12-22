import { NextResponse } from "next/server";
import { authenticateAdmin, createAdminSession } from "@/lib/auth";
import { apiError, cleanText, guardOrigin } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const globalForLimit = globalThis as unknown as { __joveAdminLogin?: Map<string, { count: number; resetAt: number }> };
const attempts = (globalForLimit.__joveAdminLogin ??= new Map());

export async function POST(req: Request) {
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  let body: { email?: string; password?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return apiError("Invalid request.");
  }

  const email = cleanText(body.email, 160).toLowerCase();
  const password = String(body.password ?? "");
  if (!email || !password) return apiError("Enter your email and password.");

  const key = email;
  const now = Date.now();
  const record = attempts.get(key);
  if (record && record.resetAt > now && record.count >= 8) {
    return apiError("Too many sign-in attempts. Please wait a few minutes and try again.", 429);
  }

  const admin = authenticateAdmin(email, password);
  if (!admin) {
    const next = record && record.resetAt > now ? record : { count: 0, resetAt: now + 10 * 60_000 };
    next.count += 1;
    attempts.set(key, next);
    return apiError("Incorrect email or password.", 401);
  }

  attempts.delete(key);
  await createAdminSession(admin.id);
  return NextResponse.json({ ok: true, admin });
}
