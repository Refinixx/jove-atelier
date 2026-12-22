import type { Metadata } from "next";
import ReviewsExplorer from "@/components/store/ReviewsExplorer";
import { listCatalog } from "@/lib/catalog";
import { getAllReviews } from "@/lib/review-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reviews",
  description:
    "Read real reviews from Jové Atelier gifters across Port Harcourt and Nigeria — and share your own experience with our gift boxes, hampers and corporate gifts.",
  alternates: { canonical: "/reviews" },
};

export default function ReviewsPage() {
  const reviews = getAllReviews();
  const products = listCatalog().map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    image: product.image,
    price: product.price,
  }));

  return <ReviewsExplorer initialReviews={reviews} products={products} />;
}
