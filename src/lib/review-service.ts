import { listStoredReviews } from "./db";
import { SEED_REVIEWS, mergeReviews } from "./reviews";
import type { Review } from "./types";

function sortNewest(reviews: Review[]): Review[] {
  return [...reviews].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/** Seed reviews merged with customer reviews stored in SQLite. Falls back gracefully if storage is unavailable. */
export function getAllReviews(): Review[] {
  try {
    return mergeReviews(listStoredReviews());
  } catch (error) {
    console.error("[reviews:list]", error);
    return sortNewest(SEED_REVIEWS);
  }
}

export function getProductReviews(productSlug: string): Review[] {
  return getAllReviews().filter((review) => review.productSlug === productSlug);
}

/** Admin moderation list: seed stories plus every stored review, including hidden ones. */
export function getAdminReviewFeed(): Review[] {
  try {
    const stored = listStoredReviews(undefined, true);
    return sortNewest([...stored, ...SEED_REVIEWS]);
  } catch (error) {
    console.error("[reviews:admin]", error);
    return sortNewest(SEED_REVIEWS);
  }
}
