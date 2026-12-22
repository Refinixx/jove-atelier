import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { deleteCatalogProduct, updateCatalogProduct } from "@/lib/catalog";
import { apiError, cleanText, guardOrigin } from "@/lib/http";
import { parseProductInput } from "@/lib/product-input";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Context) {
  const admin = await getAdmin();
  if (!admin) return apiError("Please sign in to the admin workspace.", 401);
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return apiError("Invalid request body.");
  }

  const parsed = parseProductInput(body);
  if (!parsed.ok) return apiError(parsed.error, 400, { field: parsed.field });

  try {
    const product = updateCatalogProduct(cleanText(id, 90), parsed.value);
    if (!product) return apiError("That gift could not be found.", 404);
    return NextResponse.json({ ok: true, product });
  } catch (error) {
    console.error("[admin:products:update]", error);
    return apiError("Could not update this gift right now.", 500);
  }
}

export async function DELETE(req: Request, { params }: Context) {
  const admin = await getAdmin();
  if (!admin) return apiError("Please sign in to the admin workspace.", 401);
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  const { id } = await params;
  try {
    const removed = deleteCatalogProduct(cleanText(id, 90));
    if (!removed) return apiError("That gift could not be found.", 404);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin:products:delete]", error);
    return apiError("Could not delete this gift right now.", 500);
  }
}
