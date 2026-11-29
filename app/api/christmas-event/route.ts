import { NextResponse } from "next/server";
import { serviceClient } from "@/lib/supabase/service";
import { createHash } from "crypto";

export const runtime = "nodejs";

function hashIp(ip: string | null) {
  if (!ip) return null;
  return createHash("sha256").update(`${ip}-xmas2026`).digest("hex").slice(0, 32);
}
function getIp(h: Headers) {
  const xff = h.get("x-forwarded-for");
  return xff ? xff.split(",")[0].trim() : h.get("x-real-ip");
}

const ALLOWED = new Set(["door_view","coupon_copy","lead","share_click","calendar_view"]);

export async function POST(req: Request) {
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: true }); }
  const event = String(body.event || "");
  if (!ALLOWED.has(event)) return NextResponse.json({ ok: true });
  const day = typeof body.day === "number" && body.day >= 1 && body.day <= 24 ? body.day : null;

  const sb = serviceClient();
  if (!sb) return NextResponse.json({ ok: true });
  const ipHash = hashIp(getIp(req.headers));
  try { await sb.from("christmas_events").insert({ event_type: event, day, ip_hash: ipHash }); } catch {}
  return NextResponse.json({ ok: true });
}
