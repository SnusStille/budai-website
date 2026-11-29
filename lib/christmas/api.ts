/**
 * Christmas calendar — shared server utilities.
 */
import { createHash } from "crypto";

export function hashIp(ip: string | null | undefined): string | null {
  const salt = process.env.IP_HASH_SALT || "stilledev-christmas-2026";
  if (!ip) return null;
  return createHash("sha256").update(`${ip}-${salt}`).digest("hex").slice(0, 32);
}

export function getClientIp(headers: Headers): string | null {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip");
}

// Stockholm-day check
export function stockholmToday(): Date {
  const now = new Date();
  // Europe/Stockholm is UTC+1 (CET) or UTC+2 (CEST); December is always CET = +1h.
  // Compute it without Intl for SSR determinism:
  const offsetMs = (new Date().getTimezoneOffset() + -60) * 60 * 1000; // target = CET
  const stockholmMs = now.getTime() + offsetMs;
  return new Date(stockholmMs);
}

export function todayDay(): number {
  const d = stockholmToday();
  // Only show calendar Dec 1-31; during other months show teaser (day 0)
  if (d.getFullYear() < 2026 || (d.getFullYear() === 2026 && d.getMonth() < 11)) return 0; // not yet dec
  if (d.getMonth() !== 11 && d.getFullYear() !== 2027) return 24; // after dec 2026: all open (archive)
  return Math.min(24, Math.max(0, d.getDate()));
}

export function isPreviewMode(req: Request): boolean {
  const url = new URL(req.url);
  return url.searchParams.get("preview") === "1" && process.env.NODE_ENV !== "production";
}
