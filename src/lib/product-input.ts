import type { CatalogProductInput } from "./catalog";
import { OCCASIONS, RECIPIENTS } from "./products";
import type { ProductCategory } from "./types";

const CATEGORIES: ProductCategory[] = ["Gift Boxes", "Hampers", "Home & Keepsakes", "Corporate"];
const COLLECTIONS = ["best-sellers", "new", "under-50k", "corporate"];

function text(value: unknown, max: number): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

function multiline(value: unknown, max: number): string {
  return String(value ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
}

function stringList(value: unknown, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => text(item, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

function textToParagraphs(value: unknown): string[] {
  return multiline(value, 4000)
    .split(/\n\s*\n/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 12);
}

export function parseProductInput(body: Record<string, unknown>): { ok: true; value: CatalogProductInput } | { ok: false; error: string; field?: string } {
  const name = text(body.name, 100);
  if (name.length < 2) return { ok: false, error: "Add a gift name (at least 2 characters).", field: "name" };

  const category = text(body.category, 40) as ProductCategory;
  if (!CATEGORIES.includes(category)) return { ok: false, error: "Choose a valid category.", field: "category" };

  const tagline = text(body.tagline, 140);
  if (tagline.length < 2) return { ok: false, error: "Add a short tagline.", field: "tagline" };

  const price = Math.round(Number(body.price));
  if (!Number.isFinite(price) || price < 0 || price > 50_000_000) return { ok: false, error: "Enter a valid price in Naira.", field: "price" };

  const compareRaw = body.compareAtPrice === "" || body.compareAtPrice === null || body.compareAtPrice === undefined ? null : Math.round(Number(body.compareAtPrice));
  if (compareRaw !== null && (!Number.isFinite(compareRaw) || compareRaw < 0 || compareRaw > 50_000_000)) {
    return { ok: false, error: "Enter a valid compare-at price or leave it blank.", field: "compareAtPrice" };
  }
  if (compareRaw !== null && compareRaw > 0 && compareRaw <= price) {
    return { ok: false, error: "Compare-at price should be higher than the selling price.", field: "compareAtPrice" };
  }

  const image = text(body.image, 300);
  if (!image || (!image.startsWith("/") && !image.startsWith("http"))) {
    return { ok: false, error: "Choose a product image from the library or enter a valid image path.", field: "image" };
  }

  const stock = Math.round(Number(body.stock));
  if (!Number.isFinite(stock) || stock < 0 || stock > 100_000) return { ok: false, error: "Enter a stock count of 0 or more.", field: "stock" };
  const lowStockThreshold = Math.round(Number(body.lowStockThreshold));
  if (!Number.isFinite(lowStockThreshold) || lowStockThreshold < 1 || lowStockThreshold > 100_000) {
    return { ok: false, error: "Low-stock threshold must be at least 1.", field: "lowStockThreshold" };
  }

  const status = body.status === "draft" ? "draft" : "active";
  const isFeatured = Boolean(body.isFeatured);
  const collections = stringList(body.collections, 8, 40).filter((item) => COLLECTIONS.includes(item));
  const shortDescription = text(body.shortDescription, 500);
  if (shortDescription.length < 10) return { ok: false, error: "Add a short description (at least 10 characters).", field: "shortDescription" };

  const description = Array.isArray(body.description) ? stringList(body.description, 12, 2000) : textToParagraphs(body.description);
  if (description.length === 0) return { ok: false, error: "Add at least one description paragraph.", field: "description" };

  const contents = Array.isArray(body.contents) ? stringList(body.contents, 30, 160) : multiline(body.contents, 3000).split("\n").map((line) => line.replace(/^[-•]\s*/, "").trim()).filter(Boolean).slice(0, 30);
  if (contents.length === 0) return { ok: false, error: "List at least one item that's inside the gift.", field: "contents" };

  const occasions = stringList(body.occasions, 20, 40).filter((item) => (OCCASIONS as readonly string[]).includes(item));
  const recipients = stringList(body.recipients, 10, 40).filter((item) => (RECIPIENTS as readonly string[]).includes(item));

  const prepTime = text(body.prepTime, 80) || "Ready in 24 hours";
  const boxSize = text(body.boxSize, 120) || "Signature box";
  const careNote = multiline(body.careNote, 500);
  const badge = text(body.badge, 40);

  return {
    ok: true,
    value: {
      name,
      category,
      tagline,
      price,
      compareAtPrice: compareRaw && compareRaw > 0 ? compareRaw : null,
      badge,
      image,
      stock,
      lowStockThreshold,
      status,
      isFeatured,
      collections,
      shortDescription,
      description,
      contents,
      occasions,
      recipients,
      prepTime,
      boxSize,
      careNote,
    },
  };
}
