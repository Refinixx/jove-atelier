import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { apiError, cleanText, guardOrigin, isEmail } from "@/lib/http";
import { getStoreSettings, saveStoreSettings } from "@/lib/settings";
import type { JoveSettings } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  const admin = await getAdmin();
  if (!admin) return apiError("Please sign in to the admin workspace.", 401);
  const blocked = guardOrigin(req);
  if (blocked) return blocked;

  let body: Partial<JoveSettings>;
  try {
    body = (await req.json()) as Partial<JoveSettings>;
  } catch {
    return apiError("Invalid request body.");
  }

  const current = getStoreSettings();
  const next: JoveSettings = { ...current };

  if (body.announcement !== undefined) {
    const text = cleanText(body.announcement, 240);
    if (text.length < 8) return apiError("Announcement text should be at least 8 characters.", 400, { field: "announcement" });
    next.announcement = text;
  }
  if (body.announcementHref !== undefined) {
    const href = cleanText(body.announcementHref, 200) || "/shop";
    if (!href.startsWith("/") && !href.startsWith("https://")) return apiError("Announcement link should start with / or https://.", 400, { field: "announcementHref" });
    next.announcementHref = href;
  }
  if (body.orderAlertEmail !== undefined) {
    const email = cleanText(body.orderAlertEmail, 160).toLowerCase();
    if (!isEmail(email)) return apiError("Enter a valid order alert email address.", 400, { field: "orderAlertEmail" });
    next.orderAlertEmail = email;
  }
  if (body.lowStockThreshold !== undefined) {
    const value = Math.round(Number(body.lowStockThreshold));
    if (!Number.isFinite(value) || value < 1 || value > 1000) return apiError("Low-stock threshold must be between 1 and 1,000.", 400, { field: "lowStockThreshold" });
    next.lowStockThreshold = value;
  }
  if (body.monthlyGoal !== undefined) {
    const value = Math.round(Number(body.monthlyGoal));
    if (!Number.isFinite(value) || value < 0 || value > 1_000_000_000) return apiError("Enter a valid monthly goal in Naira.", 400, { field: "monthlyGoal" });
    next.monthlyGoal = value;
  }
  if (body.emailNotifications !== undefined) next.emailNotifications = Boolean(body.emailNotifications);

  try {
    const settings = saveStoreSettings(next);
    return NextResponse.json({ ok: true, settings });
  } catch (error) {
    console.error("[admin:settings:update]", error);
    return apiError("Could not save settings right now.", 500);
  }
}
