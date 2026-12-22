import { PRODUCTS } from "./products";
import { getDb } from "./db";
import { slugify } from "./format";
import type { Product, ProductCategory } from "./types";

export interface CatalogProductInput {
  name: string;
  category: ProductCategory;
  tagline: string;
  price: number;
  compareAtPrice: number | null;
  badge: string;
  image: string;
  stock: number;
  lowStockThreshold: number;
  status: "active" | "draft";
  isFeatured: boolean;
  collections: string[];
  shortDescription: string;
  description: string[];
  contents: string[];
  occasions: string[];
  recipients: string[];
  prepTime: string;
  boxSize: string;
  careNote: string;
}

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string;
  price: number;
  compare_at_price: number | null;
  rating: number;
  review_count: number;
  badge: string;
  image: string;
  gallery: string;
  stock: number;
  low_stock_threshold: number;
  status: string;
  is_featured: number;
  collections: string;
  short_description: string;
  description: string;
  contents: string;
  occasions: string;
  recipients: string;
  prep_time: string;
  box_size: string;
  care_note: string;
  sort_order: number;
}

function parseList(value: string): string[] {
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
  } catch {
    return [];
  }
}

function mapRow(row: ProductRow): Product {
  const gallery = parseList(row.gallery);
  return {
    id: row.slug,
    slug: row.slug,
    name: row.name,
    category: row.category as ProductCategory,
    tagline: row.tagline,
    price: Number(row.price),
    compareAtPrice: row.compare_at_price === null ? null : Number(row.compare_at_price),
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    badge: row.badge || undefined,
    image: row.image,
    gallery: gallery.length ? gallery : [row.image, "/images/wrap-detail.webp", "/images/hero-main.webp"],
    shortDescription: row.short_description,
    description: parseList(row.description),
    contents: parseList(row.contents),
    occasions: parseList(row.occasions),
    recipients: parseList(row.recipients),
    collections: parseList(row.collections),
    isFeatured: Boolean(row.is_featured),
    prepTime: row.prep_time,
    boxSize: row.box_size,
    careNote: row.care_note || undefined,
    stock: Number(row.stock),
    lowStockThreshold: Number(row.low_stock_threshold),
    status: row.status === "draft" ? "draft" : "active",
    sortOrder: Number(row.sort_order),
  };
}

function defaultGallery(image: string): string[] {
  return [image, "/images/wrap-detail.webp", "/images/hero-main.webp"];
}

/** Seed the SQLite catalogue from the static catalogue once, on first DB use. */
export function ensureCatalogSeeded(): void {
  const db = getDb();
  const marker = db.prepare("SELECT value FROM settings WHERE key = 'catalog_seeded'").get() as { value: string } | undefined;
  if (marker) return;
  const count = db.prepare("SELECT COUNT(*) AS count FROM products").get() as { count: number } | undefined;
  if (Number(count?.count || 0) === 0) {
    const now = new Date().toISOString();
    const insert = db.prepare(
      `INSERT OR IGNORE INTO products (
        id, slug, name, category, tagline, price, compare_at_price, rating, review_count, badge, image, gallery,
        stock, low_stock_threshold, status, is_featured, collections, short_description, description, contents,
        occasions, recipients, prep_time, box_size, care_note, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    PRODUCTS.forEach((product, index) => {
      insert.run(
        product.slug,
        product.slug,
        product.name,
        product.category,
        product.tagline,
        product.price,
        product.compareAtPrice ?? null,
        product.rating,
        product.reviewCount,
        product.badge || "",
        product.image,
        JSON.stringify(product.gallery?.length ? product.gallery : defaultGallery(product.image)),
        index === 0 ? 18 : index % 4 === 0 ? 8 : 24,
        6,
        product.isFeatured ? 1 : 0,
        JSON.stringify(product.collections),
        product.shortDescription,
        JSON.stringify(product.description),
        JSON.stringify(product.contents),
        JSON.stringify(product.occasions),
        JSON.stringify(product.recipients),
        product.prepTime,
        product.boxSize,
        product.careNote || "",
        index,
        now,
        now,
      );
    });
  }
  db.prepare("INSERT INTO settings (key, value) VALUES ('catalog_seeded', '1') ON CONFLICT(key) DO UPDATE SET value = excluded.value").run();
}

/** Storefront catalogue (active gifts only unless includeDrafts is true). Falls back to the static catalogue if storage fails. */
export function listCatalog(includeDrafts = false): Product[] {
  try {
    ensureCatalogSeeded();
    const rows = getDb()
      .prepare("SELECT * FROM products" + (includeDrafts ? "" : " WHERE status = 'active'") + " ORDER BY sort_order ASC, name ASC")
      .all() as unknown as ProductRow[];
    return rows.map(mapRow);
  } catch (error) {
    console.error("[catalog:list]", error);
    return PRODUCTS.map((product, index) => ({
      ...product,
      stock: 24,
      lowStockThreshold: 6,
      status: "active" as const,
      sortOrder: index,
    })).filter((product) => includeDrafts || product.status === "active");
  }
}

export function getCatalogProduct(slug: string, includeDrafts = false): Product | null {
  try {
    ensureCatalogSeeded();
    const row = getDb().prepare("SELECT * FROM products WHERE slug = ?").get(slug) as unknown as ProductRow | undefined;
    if (!row) return null;
    const product = mapRow(row);
    if (!includeDrafts && product.status !== "active") return null;
    return product;
  } catch (error) {
    console.error("[catalog:get]", error);
    const fallback = PRODUCTS.find((product) => product.slug === slug);
    return fallback ? { ...fallback, stock: 24, lowStockThreshold: 6, status: "active" } : null;
  }
}

export function getRelatedCatalogProducts(catalog: Product[], product: Product, limit = 4): Product[] {
  return catalog
    .filter((item) => item.id !== product.id)
    .map((item) => {
      let score = 0;
      if (item.category === product.category) score += 3;
      if (item.collections.includes("best-sellers")) score += 1;
      score += item.occasions.filter((occasion) => product.occasions.includes(occasion)).length;
      score += item.recipients.filter((recipient) => product.recipients.includes(recipient)).length * 0.5;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score || b.item.rating - a.item.rating)
    .slice(0, limit)
    .map(({ item }) => item);
}

export function createCatalogProduct(input: CatalogProductInput): Product {
  ensureCatalogSeeded();
  const db = getDb();
  const base = slugify(input.name);
  if (!base) throw new Error("Enter a product name that includes letters or numbers.");
  let slug = base;
  let suffix = 2;
  while (db.prepare("SELECT id FROM products WHERE slug = ?").get(slug)) {
    slug = base + "-" + suffix;
    suffix += 1;
  }
  const now = new Date().toISOString();
  const sortRow = db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS max FROM products").get() as { max: number };
  db.prepare(
    `INSERT INTO products (
      id, slug, name, category, tagline, price, compare_at_price, rating, review_count, badge, image, gallery,
      stock, low_stock_threshold, status, is_featured, collections, short_description, description, contents,
      occasions, recipients, prep_time, box_size, care_note, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 5, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    slug,
    slug,
    input.name,
    input.category,
    input.tagline,
    Math.round(input.price),
    input.compareAtPrice && input.compareAtPrice > 0 ? Math.round(input.compareAtPrice) : null,
    input.badge,
    input.image,
    JSON.stringify(defaultGallery(input.image)),
    Math.round(input.stock),
    Math.round(input.lowStockThreshold),
    input.status,
    input.isFeatured ? 1 : 0,
    JSON.stringify(input.collections),
    input.shortDescription,
    JSON.stringify(input.description),
    JSON.stringify(input.contents),
    JSON.stringify(input.occasions),
    JSON.stringify(input.recipients),
    input.prepTime,
    input.boxSize,
    input.careNote,
    Number(sortRow.max) + 1,
    now,
    now,
  );
  return getCatalogProduct(slug, true) as Product;
}

export function updateCatalogProduct(id: string, input: Partial<CatalogProductInput>): Product | null {
  ensureCatalogSeeded();
  const db = getDb();
  const existingRow = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as unknown as ProductRow | undefined;
  if (!existingRow) return null;
  const existing = mapRow(existingRow);
  const merged: CatalogProductInput = {
    name: input.name ?? existing.name,
    category: input.category ?? existing.category,
    tagline: input.tagline ?? existing.tagline,
    price: input.price ?? existing.price,
    compareAtPrice: input.compareAtPrice !== undefined ? input.compareAtPrice : existing.compareAtPrice ?? null,
    badge: input.badge ?? existing.badge ?? "",
    image: input.image ?? existing.image,
    stock: input.stock ?? existing.stock ?? 24,
    lowStockThreshold: input.lowStockThreshold ?? existing.lowStockThreshold ?? 6,
    status: input.status ?? existing.status ?? "active",
    isFeatured: input.isFeatured ?? Boolean(existing.isFeatured),
    collections: input.collections ?? existing.collections,
    shortDescription: input.shortDescription ?? existing.shortDescription,
    description: input.description ?? existing.description,
    contents: input.contents ?? existing.contents,
    occasions: input.occasions ?? existing.occasions,
    recipients: input.recipients ?? existing.recipients,
    prepTime: input.prepTime ?? existing.prepTime,
    boxSize: input.boxSize ?? existing.boxSize,
    careNote: input.careNote ?? existing.careNote ?? "",
  };
  const gallery = merged.image === existing.image && existing.gallery.length ? existing.gallery : defaultGallery(merged.image);
  db.prepare(
    `UPDATE products SET name = ?, category = ?, tagline = ?, price = ?, compare_at_price = ?, badge = ?, image = ?, gallery = ?,
      stock = ?, low_stock_threshold = ?, status = ?, is_featured = ?, collections = ?, short_description = ?, description = ?,
      contents = ?, occasions = ?, recipients = ?, prep_time = ?, box_size = ?, care_note = ?, updated_at = ? WHERE id = ?`,
  ).run(
    merged.name,
    merged.category,
    merged.tagline,
    Math.round(merged.price),
    merged.compareAtPrice && merged.compareAtPrice > 0 ? Math.round(merged.compareAtPrice) : null,
    merged.badge,
    merged.image,
    JSON.stringify(gallery),
    Math.round(merged.stock),
    Math.round(merged.lowStockThreshold),
    merged.status,
    merged.isFeatured ? 1 : 0,
    JSON.stringify(merged.collections),
    merged.shortDescription,
    JSON.stringify(merged.description),
    JSON.stringify(merged.contents),
    JSON.stringify(merged.occasions),
    JSON.stringify(merged.recipients),
    merged.prepTime,
    merged.boxSize,
    merged.careNote,
    new Date().toISOString(),
    id,
  );
  return getCatalogProduct(existing.slug, true);
}

export function deleteCatalogProduct(id: string): boolean {
  ensureCatalogSeeded();
  const result = getDb().prepare("DELETE FROM products WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export function isCatalogProductInput(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
