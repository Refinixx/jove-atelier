import { getDb } from "./db";
import { SITE } from "./brand";
import type { JoveSettings } from "./types";

export const DEFAULT_SETTINGS: JoveSettings = {
  announcement: "Port Harcourt delivery from ₦3,500 · Nationwide from ₦7,500 · Same-day cut-off 12 noon WAT",
  announcementHref: "/shop",
  orderAlertEmail: process.env.ORDER_ALERT_EMAIL || SITE.email,
  lowStockThreshold: 6,
  monthlyGoal: 500000,
  emailNotifications: true,
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeSettings(saved: unknown): JoveSettings {
  if (!isObject(saved)) return { ...DEFAULT_SETTINGS };
  const out: JoveSettings = { ...DEFAULT_SETTINGS };
  if (typeof saved.announcement === "string") out.announcement = saved.announcement.slice(0, 240);
  if (typeof saved.announcementHref === "string") out.announcementHref = saved.announcementHref.slice(0, 200) || "/shop";
  if (typeof saved.orderAlertEmail === "string") out.orderAlertEmail = saved.orderAlertEmail.slice(0, 160);
  if (typeof saved.lowStockThreshold === "number" && Number.isFinite(saved.lowStockThreshold)) {
    out.lowStockThreshold = Math.max(1, Math.min(100, Math.round(saved.lowStockThreshold)));
  }
  if (typeof saved.monthlyGoal === "number" && Number.isFinite(saved.monthlyGoal)) {
    out.monthlyGoal = Math.max(0, Math.round(saved.monthlyGoal));
  }
  if (typeof saved.emailNotifications === "boolean") out.emailNotifications = saved.emailNotifications;
  return out;
}

export function getStoreSettings(): JoveSettings {
  try {
    const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get("store") as { value: string } | undefined;
    if (!row) return { ...DEFAULT_SETTINGS };
    return mergeSettings(JSON.parse(row.value));
  } catch (error) {
    console.error("[settings:get]", error);
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveStoreSettings(next: Partial<JoveSettings>): JoveSettings {
  const current = getStoreSettings();
  const merged = mergeSettings({ ...current, ...next });
  getDb()
    .prepare("INSERT INTO settings (key, value) VALUES ('store', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .run(JSON.stringify(merged));
  return merged;
}
