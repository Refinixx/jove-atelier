import type { Metadata } from "next";
import ReviewsManager from "@/components/admin/ReviewsManager";
import { listCatalog } from "@/lib/catalog";
import { getAdminReviewFeed } from "@/lib/review-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Reviews" };

export default function AdminReviewsPage() {
  const catalog = listCatalog(true);
  const productNames = Object.fromEntries(catalog.map((product) => [product.slug, product.name]));
  return <ReviewsManager initialReviews={getAdminReviewFeed()} productNames={productNames} />;
}
