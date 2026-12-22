import { NextResponse } from "next/server";
import { addReview } from "@/lib/db";
import { apiError, cleanText, guardOrigin } from "@/lib/http";
import { getCatalogProduct } from "@/lib/catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  let body: { productId?: string; author?: string; location?: string; rating?: number; title?: string; body?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return apiError("Invalid request body.");
  }

  const productSlug = cleanText(body.productId, 90);
  const author = cleanText(body.author, 60);
  const location = cleanText(body.location, 80);
  const title = cleanText(body.title, 90);
  const text = cleanText(body.body, 900);
  const rating = Math.round(Number(body.rating));

  if (!productSlug || !getCatalogProduct(productSlug)) return apiError("Choose the gift you're reviewing.", 400, { field: "productId" });
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) return apiError("Choose a star rating from 1 to 5.", 400, { field: "rating" });
  if (author.length < 2) return apiError("Please add your name.", 400, { field: "author" });
  if (title.length < 3) return apiError("Add a short headline for your review.", 400, { field: "title" });
  if (text.length < 10) return apiError("Tell us a little more — at least 10 characters.", 400, { field: "body" });

  try {
    const review = addReview({ productSlug, author, location: location || "Nigeria", rating, title, body: text });
    return NextResponse.json(
      {
        ok: true,
        review,
        message: `Thank you, ${author.split(" ")[0]}! Your review is now live.`,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[reviews:create]", error);
    return apiError("Could not publish your review right now. Please try again.", 500);
  }
}
