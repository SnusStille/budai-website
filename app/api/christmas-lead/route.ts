import { NextResponse } from "next/server";
import { serviceClient } from "@/lib/supabase/service";
import { createHash } from "crypto";

export const runtime = "nodejs";

function hashIp(ip: string | null): string | null {
  if (!ip) return null;
  return createHash("sha256").update(`${ip}-xmas2026`).digest("hex").slice(0, 32);
}
function getIp(h: Headers) {
  const xff = h.get("x-forwarded-for");
  return xff ? xff.split(",")[0].trim() : h.get("x-real-ip");
}
function validEmail(e: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254; }

// Basic in-memory rate limit
const buckets = new Map<string, { n: number; t: number }>();
function rateLimit(key: string | null, max: number, window: number): boolean {
  if (!key) return true;
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.t < now) { buckets.set(key, { n: 1, t: now + window }); return true; }
  if (b.n >= max) return false;
  b.n++; return true;
}

export async function POST(req: Request) {
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "bad" }, { status: 400 }); }

  const h = req.headers;
  const ipHash = hashIp(getIp(h));
  if (!rateLimit(ipHash, 5, 300000)) return NextResponse.json({ error: "rate" }, { status: 429 });

  const day = Number(body.day);
  if (!day || day < 1 || day > 24) return NextResponse.json({ error: "day" }, { status: 400 });
  const name = String(body.name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().toLowerCase().slice(0, 254);
  const marketingConsent = !!body.marketingConsent;
  if (name.length < 2) return NextResponse.json({ error: "name" }, { status: 400 });
  if (!validEmail(email)) return NextResponse.json({ error: "email" }, { status: 400 });

  const sb = serviceClient();
  if (!sb) {
    // If Supabase not configured, just accept silently (still shows success UI)
    return NextResponse.json({ ok: true, note: "no-db" });
  }

  // Only allow leads for days that have passed (server-side)
  const now = new Date();
  const stockholm = new Date(now.getTime() + (60 + now.getTimezoneOffset()) * 60000);
  const isDecember2026 = stockholm.getFullYear() === 2026 && stockholm.getMonth() === 11;
  const isPreview = process.env.NODE_ENV !== "production";
  if (!isPreview && (!isDecember2026 || stockholm.getDate() < day)) {
    return NextResponse.json({ error: "not-open" }, { status: 403 });
  }

  // Dedup
  const { data: existing } = await sb.from("christmas_leads")
    .select("id").eq("day", day).eq("email", email)
    .gte("created_at", new Date(Date.now() - 86400_000).toISOString())
    .maybeSingle();
  if (existing) return NextResponse.json({ ok: true, duplicate: true });

  const ua = h.get("user-agent");
  try {
    await sb.from("christmas_leads").insert({
      day, name, email, company: null, message: null,
      marketing_consent: marketingConsent,
      ip_hash: ipHash,
      user_agent: ua ? ua.slice(0, 300) : null,
    });
  } catch {}

  if (body.coupon) {
    try { await sb.rpc("increment_christmas_coupon_uses", { door_num: day }); } catch {}
  }

  return NextResponse.json({ ok: true });
}
