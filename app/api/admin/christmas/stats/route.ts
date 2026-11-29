import { NextRequest, NextResponse } from "next/server";
import { serviceClient, isAdmin } from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sb = serviceClient();
  if (!sb) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const [
    leadsRes, eventsRes, redemptionsRes,
    doorsRes,
  ] = await Promise.all([
    sb.from("christmas_leads").select("day,marketing_consent,created_at", { count: "exact" }),
    sb.from("christmas_events").select("event_type,day,created_at", { count: "exact" }),
    sb.from("christmas_coupon_redemptions").select("day,created_at", { count: "exact" }),
    sb.from("christmas_doors").select("day,coupon_code,coupon_uses,coupon_max_uses,status"),
  ]);

  // Aggregate events by type and day
  const events = eventsRes.data || [];
  const byType: Record<string, number> = {};
  const byDay: Record<number, { views: number; cta: number; copies: number; leads: number; redemptions: number }> = {};
  for (let d = 1; d <= 24; d++) byDay[d] = { views: 0, cta: 0, copies: 0, leads: 0, redemptions: 0 };
  for (const e of events as any[]) {
    byType[e.event_type] = (byType[e.event_type] || 0) + 1;
    if (e.day && byDay[e.day]) {
      if (e.event_type === "door_view") byDay[e.day].views++;
      if (e.event_type === "door_cta_click" || e.event_type === "coupon_reveal") byDay[e.day].cta++;
      if (e.event_type === "coupon_copy") byDay[e.day].copies++;
    }
  }
  const leads = leadsRes.data || [];
  for (const l of leads as any[]) {
    if (l.day && byDay[l.day]) byDay[l.day].leads++;
  }
  const reds = redemptionsRes.data || [];
  for (const r of reds as any[]) {
    if (r.day && byDay[r.day]) byDay[r.day].redemptions++;
  }

  return NextResponse.json({
    totals: {
      leads: leadsRes.count || leads.length,
      events: eventsRes.count || events.length,
      redemptions: redemptionsRes.count || reds.length,
      marketingOptIn: (leads as any[]).filter(l => l.marketing_consent).length,
    },
    byType,
    byDay,
    doors: doorsRes.data || [],
  });
}
