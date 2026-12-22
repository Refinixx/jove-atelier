import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { createCatalogProduct } from "@/lib/catalog";
import { apiError, guardOrigin } from "@/lib/http";
import { parseProductInput } from "@/lib/product-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const admin = await getAdmin();
  if (!admin) return apiError("Please sign in to the admin workspace.", 401);
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return apiError("Invalid request body.");
  }

  const parsed = parseProductInput(body);
  if (!parsed.ok) return apiError(parsed.error, 400, { field: parsed.field });

  try {
    const product = createCatalogProduct(parsed.value);
    return NextResponse.json({ ok: true, product }, { status: 201 });
  } catch (error) {
    console.error("[admin:products:create]", error);
    return apiError(error instanceof Error ? error.message : "Could not create this gift.", 400);
  }
}
