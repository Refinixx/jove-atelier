import { NextResponse } from "next/server";
import { destroyAdminSession } from "@/lib/auth";
import { guardOrigin } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const blocked = guardOrigin(req);
  if (blocked) return blocked;
  await destroyAdminSession();
  return NextResponse.json({ ok: true });
}
