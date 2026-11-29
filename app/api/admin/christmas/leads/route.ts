import { NextRequest, NextResponse } from "next/server";
import { serviceClient, isAdmin } from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sb = serviceClient();
  if (!sb) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const { searchParams } = new URL(req.url);
  const day = searchParams.get("day");
  let q = sb.from("christmas_leads").select("*").order("created_at", { ascending: false }).limit(500);
  if (day) q = q.eq("day", Number(day));
  const { data, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ leads: data });
}
