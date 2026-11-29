/**
 * Admin API — Christmas calendar doors.
 * GET  -> list all 24 doors
 * PATCH -> update a single door (any editable field)
 * POST  -> bulk-seed all doors from DOOR_SEEDS (useful for initializing)
 */
import { NextRequest, NextResponse } from "next/server";
import { serviceClient, isAdmin } from "@/lib/adminAuth";
import { DOOR_SEEDS } from "@/lib/christmas/doors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UPDATABLE_FIELDS = [
  "status","door_type","title_sv","title_en","subtitle_sv","subtitle_en",
  "body_sv","body_en","eyebrow_sv","eyebrow_en","coupon_code","coupon_max_uses",
  "coupon_valid_until","require_email","cta_label_sv","cta_label_en","cta_href",
  "accent","unlock_date",
] as const;

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sb = serviceClient();
  if (!sb) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const { data, error } = await sb.from("christmas_doors").select("*").order("day", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ doors: data });
}

export async function PATCH(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sb = serviceClient();
  if (!sb) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "bad json" }, { status: 400 }); }
  const day = Number(body.day);
  if (!day || day < 1 || day > 24) return NextResponse.json({ error: "invalid day" }, { status: 400 });
  const updates: Record<string, unknown> = {};
  for (const f of UPDATABLE_FIELDS) {
    if (body[f] !== undefined) updates[f] = body[f];
  }
  if (updates.status === "published") {
    const { data: existing } = await sb.from("christmas_doors").select("published_at").eq("day", day).maybeSingle();
    if (existing && !existing.published_at) updates.published_at = new Date().toISOString();
  }
  if (Object.keys(updates).length === 0) return NextResponse.json({ error: "no fields" }, { status: 400 });
  const { data, error } = await sb.from("christmas_doors").update(updates).eq("day", day).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ door: data });
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sb = serviceClient();
  if (!sb) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const rows = DOOR_SEEDS.map(s => ({
    day: s.day,
    door_type: s.doorType,
    accent: s.accent,
    title_sv: s.titleSv,
    title_en: s.titleEn,
    subtitle_sv: s.subtitleSv,
    subtitle_en: s.subtitleEn,
    body_sv: s.bodySv,
    body_en: s.bodyEn,
    eyebrow_sv: s.eyebrowSv,
    eyebrow_en: s.eyebrowEn,
    coupon_code: s.couponCode || null,
    coupon_max_uses: s.couponMaxUses || null,
    require_email: s.requireEmail,
    cta_label_sv: s.ctaLabelSv,
    cta_label_en: s.ctaLabelEn,
    unlock_date: new Date(2026, 11, s.day).toISOString().slice(0, 10),
    coupon_valid_until: s.couponValidDays ? new Date(2026, 11, s.day + s.couponValidDays).toISOString() : null,
    status: "draft",
  }));
  const { error } = await sb.from("christmas_doors").upsert(rows, { onConflict: "day" });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, seeded: rows.length });
}
