import { createHash, randomBytes, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";
import { hashPassword, verifyPassword } from "./password";
import type { AdminUser } from "./types";

export const ADMIN_SESSION_COOKIE = "jove_admin_session";
const SESSION_DAYS = 7;

export const DEFAULT_ADMIN_EMAIL = "admin@joveatelier.com";
export const DEFAULT_ADMIN_PASSWORD = "JoveAdmin#2026";

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function cookieOptions(expires: Date) {
  const url = process.env.NEXT_PUBLIC_SITE_URL || "";
  const secure = url.startsWith("https://") && !url.includes("localhost") && !url.includes("127.0.0.1");
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    expires,
  };
}

/** Create the first admin account from env (or documented defaults) when none exists. */
export function ensureAdminSeeded(): void {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(*) AS count FROM admin_users").get() as { count: number } | undefined;
  if (Number(row?.count || 0) > 0) return;
  const email = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
  const name = (process.env.ADMIN_NAME || "Jové Studio").trim();
  db.prepare("INSERT INTO admin_users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)").run(
    "adm_" + randomUUID(),
    name,
    email,
    hashPassword(password),
    new Date().toISOString(),
  );
}

export function authenticateAdmin(email: string, password: string): AdminUser | null {
  ensureAdminSeeded();
  const row = getDb()
    .prepare("SELECT id, name, email, password_hash FROM admin_users WHERE email = ?")
    .get(email.trim().toLowerCase()) as { id: string; name: string; email: string; password_hash: string } | undefined;
  if (!row) return null;
  if (!verifyPassword(password, row.password_hash)) return null;
  return { id: row.id, name: row.name, email: row.email };
}

export async function createAdminSession(adminId: string): Promise<void> {
  const db = getDb();
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  db.prepare("DELETE FROM admin_sessions WHERE expires_at < ?").run(new Date().toISOString());
  db.prepare("INSERT INTO admin_sessions (token, admin_id, expires_at, created_at) VALUES (?, ?, ?, ?)").run(
    hashToken(token),
    adminId,
    expires.toISOString(),
    new Date().toISOString(),
  );
  const store = await cookies();
  store.set(ADMIN_SESSION_COOKIE, token, cookieOptions(expires));
}

export async function destroyAdminSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  if (token) {
    try {
      getDb().prepare("DELETE FROM admin_sessions WHERE token = ?").run(hashToken(token));
    } catch {
      // ignore
    }
  }
  store.set(ADMIN_SESSION_COOKIE, "", { ...cookieOptions(new Date(0)), maxAge: 0 });
}

export async function getAdmin(): Promise<AdminUser | null> {
  try {
    const store = await cookies();
    const token = store.get(ADMIN_SESSION_COOKIE)?.value;
    if (!token) return null;
    const row = getDb()
      .prepare(
        "SELECT a.id, a.name, a.email FROM admin_sessions s JOIN admin_users a ON a.id = s.admin_id WHERE s.token = ? AND s.expires_at > ?",
      )
      .get(hashToken(token), new Date().toISOString()) as AdminUser | undefined;
    return row ? { id: row.id, name: row.name, email: row.email } : null;
  } catch {
    return null;
  }
}

export function changeAdminPassword(adminId: string, currentPassword: string, nextPassword: string): { ok: boolean; error?: string } {
  const db = getDb();
  const row = db.prepare("SELECT password_hash FROM admin_users WHERE id = ?").get(adminId) as { password_hash: string } | undefined;
  if (!row) return { ok: false, error: "Admin account not found." };
  if (!verifyPassword(currentPassword, row.password_hash)) return { ok: false, error: "Current password is incorrect." };
  if (nextPassword.length < 8) return { ok: false, error: "New password must be at least 8 characters." };
  db.prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?").run(hashPassword(nextPassword), adminId);
  return { ok: true };
}
