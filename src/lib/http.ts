import { NextResponse } from "next/server";

export function apiError(message: string, status = 400, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status });
}

export function cleanText(value: unknown, max = 500): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function cleanMultiline(value: unknown, max = 2000): string {
  return String(value ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export function isPhone(value: string): boolean {
  const digits = value.replace(/[^\d]/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

/** Reject cross-site form posts when an Origin header is present. */
export function guardOrigin(req: Request): NextResponse | null {
  const origin = req.headers.get("origin");
  if (!origin) return null;
  try {
    const host = req.headers.get("host");
    if (!host) return null;
    const originHost = new URL(origin).host;
    if (originHost !== host && !originHost.endsWith(".localhost")) {
      return apiError("This request came from an unexpected source.", 403);
    }
  } catch {
    return apiError("Invalid request origin.", 403);
  }
  return null;
}
