/**
 * GET /api/christmas/calendar — public calendar state
 * POST /api/christmas/calendar — events, leads, coupon redemptions
 */
import { NextResponse } from "next/server";
import { serviceClient } from "@/lib/supabase/service";
import { getClientIp, hashIp, todayDay } from "@/lib/christmas/api";
import { DOOR_SEEDS } from "@/lib/christmas/doors";
import type { SupabaseClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

// Simple in-memory rate-limit buckets (per ip-hash, per cold-start window)
const ipBuckets = new Map<string, { count: number; reset: number }>();
function rateLimit(ipHash: string | null, max: number, windowMs: number): boolean {
  if (!ipHash) return true;
  const now = Date.now();
  const bucket = ipBuckets.get(ipHash);
  if (!bucket || bucket.reset < now) {
    ipBuckets.set(ipHash, { count: 1, reset: now + windowMs });
    return true;
  }
  if (bucket.count >= max) return false;
  bucket.count += 1;
  return true;
}

function validEmail(e: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254;
}

function getClient(): SupabaseClient | null {
  return serviceClient();
}

export async function GET(req: Request) {
  let today = todayDay();
  const ipHash = hashIp(getClientIp(req.headers));
  const url = new URL(req.url);
  const lang = url.searchParams.get("lang") === "en" ? "en" : "sv";
  // Preview param: ?preview=24 forces all doors open (for review/design previews)
  // Only works on non-production or with admin header (we'll leave it dev-only for safety).
  if (process.env.NODE_ENV !== "production") {
    const pv = url.searchParams.get("preview");
    if (pv) {
      const n = parseInt(pv, 10);
      if (!isNaN(n) && n >= 0 && n <= 24) today = n;
    }
  }

  const supabase = getClient();
  if (!supabase) {
    // No Supabase configured — return seed data in a preview-friendly state.
    // When preview=N we show first N doors as "opened" with their seed content,
    // the rest locked. Without preview, all doors show locked teaser state.
    const preview = url.searchParams.get("preview");
    const previewDay = (process.env.NODE_ENV !== "production" && preview)
      ? Math.max(0, Math.min(24, parseInt(preview, 10) || 0))
      : 0;
    return NextResponse.json({
      today: previewDay || today,
      doors: DOOR_SEEDS.map(s => {
        const isOpen = previewDay >= s.day;
        if (!isOpen) return { day: s.day, locked: true, opened: false, isPast: false, accent: s.accent };
        return {
          day: s.day, locked: false, opened: true, isPast: previewDay > s.day,
          doorType: s.doorType, accent: s.accent,
          eyebrow: lang === "sv" ? s.eyebrowSv : s.eyebrowEn,
          title:   lang === "sv" ? s.titleSv   : s.titleEn,
          subtitle:lang === "sv" ? s.subtitleSv: s.subtitleEn,
          body:    lang === "sv" ? s.bodySv    : s.bodyEn,
          ctaLabel:lang === "sv" ? s.ctaLabelSv: s.ctaLabelEn,
          ctaHref: s.ctaHref,
          couponCode: s.couponCode || null,
          couponUsesLeft: s.couponMaxUses || null,
          couponExpired: false,
          requireEmail: s.requireEmail,
        };
      }),
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const { data: dbDoors, error } = await supabase
    .from("christmas_doors")
    .select("day,status,door_type,accent,title_sv,title_en,subtitle_sv,subtitle_en,eyebrow_sv,eyebrow_en,body_sv,body_en,cta_label_sv,cta_label_en,coupon_code,coupon_max_uses,coupon_uses,coupon_valid_until,require_email,cta_href,unlock_date")
    .order("day", { ascending: true });

  if (error || !dbDoors) {
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }

  const out = dbDoors.map((d: any) => {
    const seed = DOOR_SEEDS.find(s => s.day === d.day);
    const isUnlocked = today >= d.day && d.status === "published";
    if (!isUnlocked) {
      return {
        day: d.day,
        locked: true,
        opened: false,
        isPast: today > d.day && d.status === "published", // was published and past (shouldn't normally happen)
        accent: d.accent || seed?.accent || "gold",
        unlockDate: d.unlock_date,
      };
    }
    let couponUsesLeft: number | null = null;
    if (d.coupon_code && d.coupon_max_uses != null) {
      couponUsesLeft = Math.max(0, d.coupon_max_uses - (d.coupon_uses || 0));
    }
    const couponExpired = d.coupon_valid_until ? new Date(d.coupon_valid_until).getTime() < Date.now() : false;
    return {
      day: d.day,
      locked: false,
      opened: true,
      doorType: d.door_type,
      accent: d.accent || seed?.accent || "gold",
      eyebrow: lang === "sv" ? (d.eyebrow_sv || seed?.eyebrowSv || "") : (d.eyebrow_en || seed?.eyebrowEn || ""),
      title: lang === "sv" ? (d.title_sv || seed?.titleSv || "") : (d.title_en || seed?.titleEn || ""),
      subtitle: lang === "sv" ? (d.subtitle_sv || seed?.subtitleSv || "") : (d.subtitle_en || seed?.subtitleEn || ""),
      body: lang === "sv" ? (d.body_sv || seed?.bodySv || "") : (d.body_en || seed?.bodyEn || ""),
      ctaLabel: lang === "sv" ? (d.cta_label_sv || seed?.ctaLabelSv || "") : (d.cta_label_en || seed?.ctaLabelEn || ""),
      ctaHref: d.cta_href || seed?.ctaHref,
      couponCode: !couponExpired ? (d.coupon_code || seed?.couponCode) : null,
      couponUsesLeft: !couponExpired ? couponUsesLeft : 0,
      couponExpired,
      requireEmail: d.require_email || seed?.requireEmail || "email",
    };
  });

  return NextResponse.json({ today, doors: out }, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}

export async function POST(req: Request) {
  const ipHash = hashIp(getClientIp(req.headers));
  if (!rateLimit(ipHash, 30, 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let payload: any;
  try { payload = await req.json(); } catch { return NextResponse.json({ error: "bad_json" }, { status: 400 }); }

  const { action, day } = payload || {};
  if (!action || typeof action !== "string") {
    return NextResponse.json({ error: "missing_action" }, { status: 400 });
  }

  const supabase = getClient();
  if (!supabase) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  if (["door_view","door_cta_click","coupon_copy","coupon_reveal","share_click","calendar_view"].includes(action)) {
    const dayNum = typeof day === "number" && day >= 1 && day <= 24 ? day : null;
    await supabase.from("christmas_events").insert({
      event_type: action,
      day: dayNum,
      meta: payload.meta || {},
      ip_hash: ipHash,
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "lead") {
    if (!rateLimit(ipHash, 5, 300_000)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }
    const dayNum = typeof day === "number" && day >= 1 && day <= 24 ? day : null;
    if (!dayNum) return NextResponse.json({ error: "invalid_day" }, { status: 400 });
    const name = String(payload.name || "").trim().slice(0, 120);
    const email = String(payload.email || "").trim().toLowerCase().slice(0, 254);
    const company = String(payload.company || "").trim().slice(0, 120) || null;
    const message = String(payload.message || "").trim().slice(0, 2000) || null;
    const marketingConsent = !!payload.marketingConsent;
    if (!name || name.length < 2) return NextResponse.json({ error: "name_required" }, { status: 400 });
    if (!validEmail(email)) return NextResponse.json({ error: "invalid_email" }, { status: 400 });

    const { data: doorRow } = await supabase
      .from("christmas_doors").select("status,day").eq("day", dayNum).maybeSingle();
    if (!doorRow || doorRow.status !== "published") {
      return NextResponse.json({ error: "door_not_open" }, { status: 403 });
    }

    const { data: existing } = await supabase
      .from("christmas_leads")
      .select("id").eq("day", dayNum).eq("email", email)
      .gte("created_at", new Date(Date.now() - 86400_000).toISOString())
      .maybeSingle();
    if (existing) return NextResponse.json({ ok: true, duplicate: true });

    const ua = req.headers.get("user-agent");
    await supabase.from("christmas_leads").insert({
      day: dayNum, name, email, company, message,
      marketing_consent: marketingConsent,
      ip_hash: ipHash,
      user_agent: ua ? ua.slice(0, 300) : null,
    });

    if (payload.redeemCoupon) {
      try { await supabase.rpc("increment_christmas_coupon_uses", { door_num: dayNum }); } catch { /* ignore */ }
    }

    return NextResponse.json({ ok: true });
  }

  if (action === "redeem_coupon") {
    const dayNum = typeof day === "number" && day >= 1 && day <= 24 ? day : null;
    if (!dayNum) return NextResponse.json({ error: "invalid_day" }, { status: 400 });
    const email = String(payload.email || "").trim().toLowerCase().slice(0, 254) || null;
    await supabase.from("christmas_coupon_redemptions").insert({
      day: dayNum,
      coupon_code: String(payload.couponCode || "").slice(0, 64),
      email: email && validEmail(email) ? email : null,
      ip_hash: ipHash,
    });
    try { await supabase.rpc("increment_christmas_coupon_uses", { door_num: dayNum }); } catch { /* ignore */ }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "unknown_action" }, { status: 400 });
}
