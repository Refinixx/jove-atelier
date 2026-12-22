import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import type {
  EmailRecord,
  Inquiry,
  OrderHistoryEntry,
  OrderStatus,
  PaymentStatus,
  Review,
  StoredOrder,
} from "./types";

const globalForDb = globalThis as unknown as { __joveDb?: DatabaseSync };

export function databaseFile(): string {
  if (process.env.JOVE_DATABASE_PATH) return resolve(process.env.JOVE_DATABASE_PATH);
  if (process.env.NODE_ENV === "production") return join(process.cwd(), "data", "jove.db");
  return join(tmpdir(), "jove-atelier-dev", "jove.db");
}

function ensureColumn(db: DatabaseSync, table: string, column: string, definition: string): void {
  const columns = db.prepare("PRAGMA table_info(" + table + ")").all() as unknown as { name: string }[];
  if (!columns.some((item) => item.name === column)) {
    db.exec("ALTER TABLE " + table + " ADD COLUMN " + column + " " + definition);
  }
}

export function getDb(): DatabaseSync {
  if (globalForDb.__joveDb) return globalForDb.__joveDb;
  const file = databaseFile();
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      author TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS subscribers (
      email TEXT PRIMARY KEY,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL DEFAULT '',
      occasion TEXT NOT NULL DEFAULT '',
      quantity TEXT NOT NULL DEFAULT '',
      budget TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      handled_at TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      reference TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL,
      payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      price INTEGER NOT NULL,
      compare_at_price INTEGER,
      rating REAL NOT NULL DEFAULT 5,
      review_count INTEGER NOT NULL DEFAULT 0,
      badge TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL,
      gallery TEXT NOT NULL DEFAULT '[]',
      stock INTEGER NOT NULL DEFAULT 24,
      low_stock_threshold INTEGER NOT NULL DEFAULT 6,
      status TEXT NOT NULL DEFAULT 'active',
      is_featured INTEGER NOT NULL DEFAULT 0,
      collections TEXT NOT NULL DEFAULT '[]',
      short_description TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '[]',
      contents TEXT NOT NULL DEFAULT '[]',
      occasions TEXT NOT NULL DEFAULT '[]',
      recipients TEXT NOT NULL DEFAULT '[]',
      prep_time TEXT NOT NULL DEFAULT 'Ready in 24 hours',
      box_size TEXT NOT NULL DEFAULT '',
      care_note TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS emails (
      id TEXT PRIMARY KEY,
      to_email TEXT NOT NULL,
      to_name TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      template TEXT NOT NULL,
      html TEXT NOT NULL,
      text TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'queued',
      error TEXT NOT NULL DEFAULT '',
      meta TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      sent_at TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
  ensureColumn(db, "reviews", "status", "TEXT NOT NULL DEFAULT 'published'");
  ensureColumn(db, "inquiries", "status", "TEXT NOT NULL DEFAULT 'new'");
  ensureColumn(db, "inquiries", "handled_at", "TEXT NOT NULL DEFAULT ''");
  globalForDb.__joveDb = db;
  return db;
}

/* ------------------------------- Reviews ------------------------------- */

interface ReviewRow {
  id: string;
  product_id: string;
  author: string;
  location: string;
  rating: number;
  title: string;
  body: string;
  status: string;
  created_at: string;
}

function mapReview(row: ReviewRow): Review {
  return {
    id: row.id,
    productSlug: row.product_id,
    author: row.author,
    location: row.location || "",
    rating: Number(row.rating),
    title: row.title,
    quote: row.body,
    date: row.created_at,
    verified: true,
    source: "customer",
    status: row.status === "hidden" ? "hidden" : "published",
  };
}

export function listStoredReviews(productSlug?: string, includeHidden = false): Review[] {
  const db = getDb();
  const where: string[] = [];
  const params: string[] = [];
  if (productSlug) {
    where.push("product_id = ?");
    params.push(productSlug);
  }
  if (!includeHidden) where.push("status = 'published'");
  const sql = "SELECT * FROM reviews" + (where.length ? " WHERE " + where.join(" AND ") : "") + " ORDER BY created_at DESC";
  const rows = db.prepare(sql).all(...params) as unknown as ReviewRow[];
  return rows.map(mapReview);
}

export function addReview(input: {
  productSlug: string;
  author: string;
  location: string;
  rating: number;
  title: string;
  body: string;
}): Review {
  const id = "rev-" + randomUUID();
  const createdAt = new Date().toISOString();
  getDb()
    .prepare(
      "INSERT INTO reviews (id, product_id, author, location, rating, title, body, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?)",
    )
    .run(id, input.productSlug, input.author, input.location, input.rating, input.title, input.body, createdAt);
  return {
    id,
    productSlug: input.productSlug,
    author: input.author,
    location: input.location,
    rating: input.rating,
    title: input.title,
    quote: input.body,
    date: createdAt,
    verified: true,
    source: "customer",
    status: "published",
  };
}

export function setReviewStatus(id: string, status: "published" | "hidden"): boolean {
  const result = getDb().prepare("UPDATE reviews SET status = ? WHERE id = ?").run(status, id);
  return Number(result.changes) > 0;
}

export function deleteStoredReview(id: string): boolean {
  const result = getDb().prepare("DELETE FROM reviews WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

/* ------------------------------ Newsletter ----------------------------- */

export function addSubscriber(email: string): boolean {
  const result = getDb()
    .prepare("INSERT OR IGNORE INTO subscribers (email, created_at) VALUES (?, ?)")
    .run(email, new Date().toISOString());
  return Number(result.changes) > 0;
}

export function listSubscribers(): { email: string; createdAt: string }[] {
  const rows = getDb().prepare("SELECT email, created_at FROM subscribers ORDER BY created_at DESC").all() as unknown as {
    email: string;
    created_at: string;
  }[];
  return rows.map((row) => ({ email: row.email, createdAt: row.created_at }));
}

/* ------------------------------ Inquiries ------------------------------ */

interface InquiryRow {
  id: string;
  type: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  occasion: string;
  quantity: string;
  budget: string;
  city: string;
  message: string;
  status: string;
  handled_at: string;
  created_at: string;
}

function mapInquiry(row: InquiryRow): Inquiry {
  return {
    id: row.id,
    type: row.type === "corporate" ? "corporate" : "general",
    name: row.name,
    email: row.email,
    phone: row.phone,
    company: row.company,
    occasion: row.occasion,
    quantity: row.quantity,
    budget: row.budget,
    city: row.city,
    message: row.message,
    status: row.status === "handled" ? "handled" : "new",
    createdAt: row.created_at,
    handledAt: row.handled_at || "",
  };
}

export function addInquiry(input: {
  id: string;
  type: "general" | "corporate";
  name: string;
  email: string;
  phone: string;
  company: string;
  occasion: string;
  quantity: string;
  budget: string;
  city: string;
  message: string;
}): Inquiry {
  const createdAt = new Date().toISOString();
  getDb()
    .prepare(
      "INSERT INTO inquiries (id, type, name, email, phone, company, occasion, quantity, budget, city, message, status, handled_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', '', ?)",
    )
    .run(
      input.id,
      input.type,
      input.name,
      input.email,
      input.phone,
      input.company,
      input.occasion,
      input.quantity,
      input.budget,
      input.city,
      input.message,
      createdAt,
    );
  return { ...input, status: "new", createdAt, handledAt: "" };
}

export function listInquiries(): Inquiry[] {
  const rows = getDb().prepare("SELECT * FROM inquiries ORDER BY created_at DESC").all() as unknown as InquiryRow[];
  return rows.map(mapInquiry);
}

export function setInquiryStatus(id: string, status: "new" | "handled"): Inquiry | null {
  const handledAt = status === "handled" ? new Date().toISOString() : "";
  getDb().prepare("UPDATE inquiries SET status = ?, handled_at = ? WHERE id = ?").run(status, handledAt, id);
  const row = getDb().prepare("SELECT * FROM inquiries WHERE id = ?").get(id) as unknown as InquiryRow | undefined;
  return row ? mapInquiry(row) : null;
}

/* -------------------------------- Orders ------------------------------- */

const ORDER_STATUSES: OrderStatus[] = ["received", "confirmed", "wrapping", "dispatched", "delivered", "cancelled"];
const PAYMENT_STATUSES: PaymentStatus[] = ["unpaid", "paid", "refunded"];

export function normalizeOrder(raw: Partial<StoredOrder>, reference?: string, fallbackCreatedAt?: string): StoredOrder {
  const ref = String(raw.reference || reference || "");
  const createdAt = String(raw.createdAt || fallbackCreatedAt || new Date().toISOString());
  const status = ORDER_STATUSES.includes(raw.status as OrderStatus) ? (raw.status as OrderStatus) : "received";
  const paymentStatus = PAYMENT_STATUSES.includes(raw.paymentStatus as PaymentStatus) ? (raw.paymentStatus as PaymentStatus) : "unpaid";
  const history: OrderHistoryEntry[] = Array.isArray(raw.history) && raw.history.length
    ? raw.history
    : [{ status, at: createdAt, by: "system", note: "Gift request received" }];
  return {
    reference: ref,
    createdAt,
    status,
    paymentStatus,
    adminNotes: typeof raw.adminNotes === "string" ? raw.adminNotes : "",
    history,
    customer: {
      name: String(raw.customer?.name || ""),
      email: String(raw.customer?.email || ""),
      phone: String(raw.customer?.phone || ""),
    },
    recipient: {
      name: String(raw.recipient?.name || ""),
      phone: String(raw.recipient?.phone || ""),
      region: String(raw.recipient?.region || "Port Harcourt Metro"),
      city: String(raw.recipient?.city || ""),
      address: String(raw.recipient?.address || ""),
      landmark: String(raw.recipient?.landmark || ""),
      date: String(raw.recipient?.date || ""),
      note: String(raw.recipient?.note || ""),
    },
    giftNote: String(raw.giftNote || ""),
    paymentMethod: String(raw.paymentMethod || "bank-transfer"),
    items: Array.isArray(raw.items) ? raw.items : [],
    subtotal: Number(raw.subtotal || 0),
    deliveryFee: Number(raw.deliveryFee || 0),
    total: Number(raw.total || 0),
  };
}

export function addOrder(order: StoredOrder): void {
  getDb()
    .prepare("INSERT INTO orders (reference, created_at, status, payload) VALUES (?, ?, ?, ?)")
    .run(order.reference, order.createdAt, order.status, JSON.stringify(order));
}

export function getOrder(reference: string): StoredOrder | null {
  const row = getDb().prepare("SELECT reference, created_at, payload FROM orders WHERE reference = ?").get(reference) as
    | { reference: string; created_at: string; payload?: string }
    | undefined;
  if (!row?.payload) return null;
  try {
    return normalizeOrder(JSON.parse(row.payload) as Partial<StoredOrder>, row.reference, row.created_at);
  } catch {
    return null;
  }
}

export function listOrders(): StoredOrder[] {
  const rows = getDb().prepare("SELECT reference, created_at, payload FROM orders ORDER BY created_at DESC").all() as unknown as {
    reference: string;
    created_at: string;
    payload: string;
  }[];
  const orders: StoredOrder[] = [];
  for (const row of rows) {
    try {
      orders.push(normalizeOrder(JSON.parse(row.payload) as Partial<StoredOrder>, row.reference, row.created_at));
    } catch {
      // Skip malformed rows rather than breaking the admin workspace.
    }
  }
  return orders;
}

export function updateOrder(
  reference: string,
  patch: { status?: OrderStatus; paymentStatus?: PaymentStatus; adminNotes?: string; by: string; note?: string },
): StoredOrder | null {
  const current = getOrder(reference);
  if (!current) return null;
  const next: StoredOrder = {
    ...current,
    status: patch.status ?? current.status,
    paymentStatus: patch.paymentStatus ?? current.paymentStatus,
    adminNotes: patch.adminNotes ?? current.adminNotes,
  };
  if (patch.status && patch.status !== current.status) {
    next.history = [
      ...current.history,
      { status: patch.status, at: new Date().toISOString(), by: patch.by, ...(patch.note ? { note: patch.note } : {}) },
    ];
  }
  getDb()
    .prepare("UPDATE orders SET status = ?, payload = ? WHERE reference = ?")
    .run(next.status, JSON.stringify(next), reference);
  return next;
}

/* -------------------------------- Emails ------------------------------- */

interface EmailRow {
  id: string;
  to_email: string;
  to_name: string;
  subject: string;
  template: string;
  html: string;
  text: string;
  status: string;
  error: string;
  meta: string;
  created_at: string;
  sent_at: string;
}

function mapEmail(row: EmailRow): EmailRecord {
  let meta: Record<string, unknown> = {};
  try {
    meta = JSON.parse(row.meta || "{}") as Record<string, unknown>;
  } catch {
    meta = {};
  }
  return {
    id: row.id,
    toEmail: row.to_email,
    toName: row.to_name,
    subject: row.subject,
    template: row.template,
    html: row.html,
    text: row.text,
    status: row.status === "sent" ? "sent" : row.status === "failed" ? "failed" : "queued",
    error: row.error,
    meta,
    createdAt: row.created_at,
    sentAt: row.sent_at || "",
  };
}

export function insertEmail(input: {
  toEmail: string;
  toName: string;
  subject: string;
  template: string;
  html: string;
  text: string;
  status: EmailRecord["status"];
  error?: string;
  meta?: Record<string, unknown>;
}): EmailRecord {
  const id = "eml-" + randomUUID();
  const createdAt = new Date().toISOString();
  getDb()
    .prepare(
      "INSERT INTO emails (id, to_email, to_name, subject, template, html, text, status, error, meta, created_at, sent_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '')",
    )
    .run(
      id,
      input.toEmail,
      input.toName,
      input.subject,
      input.template,
      input.html,
      input.text,
      input.status,
      input.error || "",
      JSON.stringify(input.meta || {}),
      createdAt,
    );
  return {
    id,
    toEmail: input.toEmail,
    toName: input.toName,
    subject: input.subject,
    template: input.template,
    html: input.html,
    text: input.text,
    status: input.status,
    error: input.error || "",
    meta: input.meta || {},
    createdAt,
    sentAt: "",
  };
}

export function updateEmailDelivery(
  id: string,
  patch: { status: EmailRecord["status"]; error?: string; sentAt?: string },
): EmailRecord | null {
  getDb()
    .prepare("UPDATE emails SET status = ?, error = ?, sent_at = ? WHERE id = ?")
    .run(patch.status, patch.error || "", patch.sentAt || "", id);
  return getEmail(id);
}

export function getEmail(id: string): EmailRecord | null {
  const row = getDb().prepare("SELECT * FROM emails WHERE id = ?").get(id) as unknown as EmailRow | undefined;
  return row ? mapEmail(row) : null;
}

export function listEmails(limit = 250): EmailRecord[] {
  const rows = getDb()
    .prepare("SELECT * FROM emails ORDER BY created_at DESC LIMIT ?")
    .all(Math.max(1, Math.min(1000, limit))) as unknown as EmailRow[];
  return rows.map(mapEmail);
}
