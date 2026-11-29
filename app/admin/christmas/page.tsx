"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save, RefreshCw, Inbox, BarChart3, Gift, Edit3, Check, Lock, Unlock } from "lucide-react";

type Status = "draft" | "published" | "disabled";
type DoorType = "offer" | "free" | "exclusive" | "digital" | "interactive" | "bonus";
type Accent = "gold" | "emerald" | "berry" | "ice" | "candle" | "purple";

interface AdminDoor {
  day: number;
  status: Status;
  door_type: DoorType;
  accent: Accent;
  title_sv: string; title_en: string;
  subtitle_sv: string; subtitle_en: string;
  body_sv: string; body_en: string;
  eyebrow_sv: string; eyebrow_en: string;
  coupon_code: string | null;
  coupon_max_uses: number | null;
  coupon_uses: number;
  coupon_valid_until: string | null;
  require_email: "none" | "email";
  cta_label_sv: string; cta_label_en: string;
  cta_href: string | null;
  unlock_date: string;
  published_at: string | null;
}

const card = "rounded-2xl border border-white/10 bg-white/[0.02] p-5";
const input = "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-amber-400/40 focus:outline-none";
const btn = "inline-flex items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2 text-sm text-white/85 transition hover:bg-white/5 disabled:opacity-50";
const btnPrimary = "inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-600 px-4 py-2 text-sm font-semibold text-black disabled:opacity-50";

export default function AdminChristmasPage() {
  const [doors, setDoors] = useState<AdminDoor[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);
  const [tab, setTab] = useState<"doors"|"leads"|"stats">("doors");
  const [editing, setEditing] = useState<number | null>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [d, l, s] = await Promise.all([
        fetch("/api/admin/christmas/doors").then(r => r.json()),
        fetch("/api/admin/christmas/leads").then(r => r.json()),
        fetch("/api/admin/christmas/stats").then(r => r.json()),
      ]);
      setDoors(d.doors || []);
      setLeads(l.leads || []);
      setStats(s);
    } finally { setLoading(false); }
  };

  useEffect(() => { loadAll(); }, []);

  const saveDoor = async (day: number) => {
    const d = doors.find(x => x.day === day); if (!d) return;
    setSaving(day);
    try {
      const res = await fetch("/api/admin/christmas/doors", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(d),
      });
      const data = await res.json();
      if (data.door) {
        setDoors(all => all.map(x => x.day === day ? { ...x, ...data.door } : x));
      }
      setEditing(null);
    } finally { setSaving(null); }
  };

  const seedAll = async () => {
    if (!confirm("This will reset all door copy to the default seed content. Continue?")) return;
    await fetch("/api/admin/christmas/doors", { method: "POST" });
    await loadAll();
  };

  const updateDoor = (day: number, patch: Partial<AdminDoor>) => {
    setDoors(all => all.map(d => d.day === day ? { ...d, ...patch } : d));
  };

  const totalPublished = doors.filter(d => d.status === "published").length;
  const today = new Date();
  const seasonActive = today.getFullYear() === 2026 && today.getMonth() === 11;

  return (
    <div className="min-h-screen bg-[#07090f] text-white p-6" style={{ fontFamily: "system-ui, sans-serif" }}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
          <div>
            <Link href="/admin" className="inline-flex items-center gap-1 text-xs text-white/50 hover:text-white mb-2">
              <ArrowLeft size={12}/> Back to admin
            </Link>
            <h1 className="text-2xl font-bold tracking-tight">🎄 Christmas Calendar 2026</h1>
            <p className="text-sm text-white/50 mt-1">
              24 Days of Opportunity · {totalPublished}/24 doors published ·{" "}
              {seasonActive ? "Season active" : "Preview mode (Dec 1–24)"}
            </p>
          </div>
          <div className="flex gap-2">
            <button className={btn} onClick={loadAll}><RefreshCw size={14}/> Refresh</button>
            <button className={btn} onClick={seedAll}><Gift size={14}/> Reset to seed content</button>
          </div>
        </div>

        <div className="flex gap-2 mb-6 border-b border-white/10">
          {[
            { id:"doors", label:"Doors", icon:Edit3 },
            { id:"leads", label:`Leads (${leads.length})`, icon:Inbox },
            { id:"stats", label:"Stats", icon:BarChart3 },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id as any)}
              className={`px-4 py-2.5 text-sm font-medium transition ${tab===t.id?"text-amber-400 border-b-2 border-amber-400":"text-white/50 hover:text-white/80"}`}>
              <t.icon size={14} className="inline mr-1.5 -mt-0.5"/>{t.label}
            </button>
          ))}
        </div>

        {loading && <p className="text-white/40 text-sm">Loading…</p>}

        {tab === "doors" && !loading && (
          <div className="grid gap-3">
            {doors.map(d => (
              <div key={d.day} className={card}>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-start gap-3 flex-1 min-w-[260px]">
                    <div className={`w-12 h-12 flex items-center justify-center rounded-xl font-bold text-lg shrink-0 ${
                      d.status === "published" ? "bg-amber-400/10 text-amber-400 border border-amber-400/20"
                      : d.status === "disabled" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                      : "bg-white/5 text-white/40 border border-white/10"
                    }`}>
                      {d.day}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <select value={d.status} onChange={e => updateDoor(d.day,{status:e.target.value as Status})}
                          className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs">
                          <option value="draft">Draft</option>
                          <option value="published">Published</option>
                          <option value="disabled">Disabled</option>
                        </select>
                        <select value={d.door_type} onChange={e => updateDoor(d.day,{door_type:e.target.value as DoorType})}
                          className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs">
                          <option value="offer">Offer</option><option value="free">Free</option>
                          <option value="exclusive">Exclusive</option><option value="digital">Digital</option>
                          <option value="interactive">Interactive</option><option value="bonus">Bonus</option>
                        </select>
                        <select value={d.accent} onChange={e => updateDoor(d.day,{accent:e.target.value as Accent})}
                          className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs">
                          <option value="gold">Gold</option><option value="emerald">Emerald</option>
                          <option value="berry">Berry</option><option value="ice">Ice</option>
                          <option value="candle">Candle</option><option value="purple">Purple</option>
                        </select>
                        <span className="text-xs text-white/40 font-mono">{d.unlock_date}</span>
                        {d.status === "published" && <span className="text-xs text-emerald-400 inline-flex items-center gap-1"><Unlock size={10}/> Live</span>}
                        {d.status === "draft" && <span className="text-xs text-white/40 inline-flex items-center gap-1"><Lock size={10}/> Draft</span>}
                      </div>
                      <h3 className="text-base font-semibold mb-0.5">{d.title_en || <em className="text-white/30">No English title</em>}</h3>
                      <p className="text-xs text-white/50 mb-2 line-clamp-1">{d.title_sv || "No Swedish title"}</p>
                      {d.coupon_code && (
                        <span className="inline-flex items-center gap-1 text-xs text-amber-300 font-mono bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded">
                          {d.coupon_code} · {d.coupon_uses}/{d.coupon_max_uses ?? "∞"}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {editing === d.day ? (
                      <>
                        <button className={btn} onClick={() => setEditing(null)}>Cancel</button>
                        <button className={btnPrimary} onClick={() => saveDoor(d.day)} disabled={saving===d.day}>
                          {saving===d.day ? "Saving…" : <><Save size={14}/> Save</>}
                        </button>
                      </>
                    ) : (
                      <button className={btn} onClick={() => setEditing(d.day)}><Edit3 size={14}/> Edit</button>
                    )}
                  </div>
                </div>

                {editing === d.day && (
                  <div className="mt-4 grid md:grid-cols-2 gap-4 pt-4 border-t border-white/5">
                    <div className="space-y-3">
                      <div><label className="text-xs text-white/50 mb-1 block">Eyebrow SV</label>
                        <input className={input} value={d.eyebrow_sv} onChange={e=>updateDoor(d.day,{eyebrow_sv:e.target.value})}/></div>
                      <div><label className="text-xs text-white/50 mb-1 block">Title SV</label>
                        <input className={input} value={d.title_sv} onChange={e=>updateDoor(d.day,{title_sv:e.target.value})}/></div>
                      <div><label className="text-xs text-white/50 mb-1 block">Subtitle SV</label>
                        <input className={input} value={d.subtitle_sv} onChange={e=>updateDoor(d.day,{subtitle_sv:e.target.value})}/></div>
                      <div><label className="text-xs text-white/50 mb-1 block">Body SV</label>
                        <textarea className={input} rows={5} value={d.body_sv} onChange={e=>updateDoor(d.day,{body_sv:e.target.value})}/></div>
                      <div><label className="text-xs text-white/50 mb-1 block">CTA Label SV</label>
                        <input className={input} value={d.cta_label_sv} onChange={e=>updateDoor(d.day,{cta_label_sv:e.target.value})}/></div>
                    </div>
                    <div className="space-y-3">
                      <div><label className="text-xs text-white/50 mb-1 block">Eyebrow EN</label>
                        <input className={input} value={d.eyebrow_en} onChange={e=>updateDoor(d.day,{eyebrow_en:e.target.value})}/></div>
                      <div><label className="text-xs text-white/50 mb-1 block">Title EN</label>
                        <input className={input} value={d.title_en} onChange={e=>updateDoor(d.day,{title_en:e.target.value})}/></div>
                      <div><label className="text-xs text-white/50 mb-1 block">Subtitle EN</label>
                        <input className={input} value={d.subtitle_en} onChange={e=>updateDoor(d.day,{subtitle_en:e.target.value})}/></div>
                      <div><label className="text-xs text-white/50 mb-1 block">Body EN</label>
                        <textarea className={input} rows={5} value={d.body_en} onChange={e=>updateDoor(d.day,{body_en:e.target.value})}/></div>
                      <div><label className="text-xs text-white/50 mb-1 block">CTA Label EN</label>
                        <input className={input} value={d.cta_label_en} onChange={e=>updateDoor(d.day,{cta_label_en:e.target.value})}/></div>
                    </div>
                    <div className="md:col-span-2 grid md:grid-cols-4 gap-3 pt-2 border-t border-white/5">
                      <div><label className="text-xs text-white/50 mb-1 block">Coupon code</label>
                        <input className={input} value={d.coupon_code||""} onChange={e=>updateDoor(d.day,{coupon_code:e.target.value||null})} placeholder="e.g. XMAS15"/></div>
                      <div><label className="text-xs text-white/50 mb-1 block">Max uses</label>
                        <input className={input} type="number" value={d.coupon_max_uses ?? ""} onChange={e=>updateDoor(d.day,{coupon_max_uses:e.target.value?Number(e.target.value):null})} placeholder="unlimited"/></div>
                      <div><label className="text-xs text-white/50 mb-1 block">Valid until</label>
                        <input className={input} type="date" value={d.coupon_valid_until ? d.coupon_valid_until.slice(0,10) : ""} onChange={e=>updateDoor(d.day,{coupon_valid_until:e.target.value?new Date(e.target.value).toISOString():null})}/></div>
                      <div><label className="text-xs text-white/50 mb-1 block">Require email</label>
                        <select className={input} value={d.require_email} onChange={e=>updateDoor(d.day,{require_email:e.target.value as "none"|"email"})}>
                          <option value="email">Yes — email required</option>
                          <option value="none">No — instant access</option>
                        </select></div>
                      <div className="md:col-span-4"><label className="text-xs text-white/50 mb-1 block">CTA Link (optional, external URL)</label>
                        <input className={input} value={d.cta_href||""} onChange={e=>updateDoor(d.day,{cta_href:e.target.value||null})} placeholder="https://..."/></div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "leads" && !loading && (
          <div className={card}>
            {leads.length === 0 ? (
              <p className="text-white/40 text-sm text-center py-8">No leads yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-white/40 text-xs uppercase tracking-wide border-b border-white/5">
                    <th className="py-2 px-2">Day</th>
                    <th className="py-2 px-2">Name</th>
                    <th className="py-2 px-2">Email</th>
                    <th className="py-2 px-2">Company</th>
                    <th className="py-2 px-2">Marketing</th>
                    <th className="py-2 px-2">When</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map(l => (
                    <tr key={l.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                      <td className="py-2 px-2 font-mono text-amber-400">{l.day}</td>
                      <td className="py-2 px-2">{l.name}</td>
                      <td className="py-2 px-2 text-white/70">{l.email}</td>
                      <td className="py-2 px-2 text-white/50">{l.company || "—"}</td>
                      <td className="py-2 px-2">{l.marketing_consent ? <Check size={14} className="text-emerald-400"/> : "—"}</td>
                      <td className="py-2 px-2 text-white/40 text-xs">{new Date(l.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === "stats" && !loading && stats && (
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total leads", value: stats.totals.leads, accent: "text-amber-400" },
              { label: "Marketing opt-in", value: stats.totals.marketingOptIn, accent: "text-emerald-400" },
              { label: "Door views", value: stats.totals.events - stats.totals.redemptions, accent: "text-cyan-400" },
              { label: "Coupon copies", value: stats.totals.redemptions, accent: "text-purple-400" },
            ].map(s => (
              <div key={s.label} className={card}>
                <div className="text-xs text-white/50 uppercase tracking-wide">{s.label}</div>
                <div className={`text-3xl font-bold mt-2 ${s.accent}`}>{s.value}</div>
              </div>
            ))}
            <div className={`${card} md:col-span-4`}>
              <h3 className="text-sm font-semibold mb-4">Per-door performance</h3>
              <div className="space-y-1">
                {Array.from({ length: 24 }, (_, i) => i + 1).map(day => {
                  const bd = stats.byDay?.[day] || { views:0, cta:0, copies:0, leads:0, redemptions:0 };
                  const door = doors.find(d => d.day === day);
                  const max = Math.max(1, ...Object.values(stats.byDay||{}).map((v:any)=>v.views));
                  return (
                    <div key={day} className="flex items-center gap-3 text-xs">
                      <span className="w-6 font-mono text-white/50 shrink-0">{day}</span>
                      <div className="flex-1 h-6 bg-white/5 rounded relative overflow-hidden">
                        <div className="h-full bg-amber-400/20" style={{width: `${(bd.views/max)*100}%`}}/>
                        <div className="absolute inset-0 flex items-center px-2 gap-3 text-white/70">
                          <span>views {bd.views}</span>
                          <span className="text-cyan-400">cta {bd.cta}</span>
                          <span className="text-purple-400">copies {bd.copies}</span>
                          <span className="text-emerald-400">leads {bd.leads}</span>
                        </div>
                      </div>
                      <span className="text-white/40 w-16">{door?.status || "—"}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
