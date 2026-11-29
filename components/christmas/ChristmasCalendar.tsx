"use client";

import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Gift, Lock, Sparkles, X, Copy, Check, Send, Tag,
  FileText, Star, Wand2, Calendar, Share2, ArrowRight, AlertCircle,
} from "lucide-react";
import Snowfall from "./Snowfall";
import ConfettiBurst from "./ConfettiBurst";

type Accent = "gold" | "emerald" | "berry" | "ice" | "candle" | "purple";
type DoorType = "offer" | "free" | "exclusive" | "digital" | "interactive" | "bonus";

interface DoorPublic {
  day: number;
  locked: boolean;
  opened: boolean;
  isPast?: boolean;
  accent?: Accent;
  unlockDate?: string;
  doorType?: DoorType;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  body?: string;
  ctaLabel?: string;
  ctaHref?: string;
  couponCode?: string | null;
  couponUsesLeft?: number | null;
  couponExpired?: boolean;
  requireEmail?: "none" | "email";
}

const TYPE_LABELS_SV: Record<DoorType, string> = {
  offer: "Erbjudande", free: "Gratis", exclusive: "Exklusivt",
  digital: "Digital gåva", interactive: "Interaktiv", bonus: "Överraskning",
};
const TYPE_LABELS_EN: Record<DoorType, string> = {
  offer: "Offer", free: "Free", exclusive: "Exclusive",
  digital: "Digital gift", interactive: "Interactive", bonus: "Surprise",
};

// Custom SVG ornament per door type — simple elegant icons (inline SVG so we can color with currentColor)
function DoorOrnament({ type, size = 22 }: { type?: DoorType; size?: number }) {
  const s = size;
  switch (type) {
    case "offer":       return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;
    case "free":        return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>;
    case "exclusive":   return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
    case "digital":     return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
    case "interactive": return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8 19 13"/><path d="M15 9h0"/><path d="M17.8 6.2 19 5"/><path d="m3 21 9-9"/><path d="M12.2 6.2 11 5"/></svg>;
    case "bonus":       return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l2.09 6.26L20.5 9l-5 4.87L17 21l-5-3-5 3 1.5-7.13L3.5 9l6.41-.74L12 2z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>;
    default:            return <Sparkles size={s} />;
  }
}

// Wax seal glyph per door type
function SealGlyph({ type }: { type?: DoorType }) {
  switch (type) {
    case "offer":       return <>&#x2727;</>;   // ✧
    case "free":        return <>&#x2736;</>;   // ✶
    case "exclusive":   return <>&#x2605;</>;   // ★
    case "digital":     return <>&#x2726;</>;   // ✦
    case "interactive": return <>&#x2734;</>;   // ✴
    case "bonus":       return <>&#x2735;</>;   // ✵
    default:            return <>{(type ? type[0] : "?").toUpperCase()}</>;
  }
}

function trackEvent(action: string, day?: number, meta: Record<string, unknown> = {}) {
  fetch("/api/christmas/calendar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, day, meta }),
    keepalive: true,
  }).catch(() => {});
}

function stockholmNow() {
  // Europe/Stockholm = UTC+1 in December
  const now = new Date();
  return new Date(now.getTime() + (60 + now.getTimezoneOffset()) * 60000);
}

function todayDay(): number {
  const d = stockholmNow();
  if (d.getFullYear() < 2026 || (d.getFullYear() === 2026 && d.getMonth() < 11)) return 0;
  if (d.getFullYear() > 2026 || (d.getMonth() > 11 && d.getFullYear() === 2026)) return 24;
  if (d.getMonth() !== 11) return 24;
  return Math.min(24, Math.max(0, d.getDate()));
}

function daysUntilDec1() {
  const now = stockholmNow();
  const target = new Date(2026, 11, 1, 0, 0, 0);
  let ms = target.getTime() - now.getTime();
  if (ms < 0) ms = 0;
  const s = Math.floor(ms / 1000) % 60;
  const m = Math.floor(ms / 60000) % 60;
  const h = Math.floor(ms / 3600000) % 24;
  const d = Math.floor(ms / 86400000);
  return { d, h, m, s };
}

const SESSION_KEY = "xmas_seen_intro";

export default function ChristmasCalendar({ lang }: { lang: "sv" | "en" }) {
  const [doors, setDoors] = useState<DoorPublic[] | null>(null);
  const [today, setToday] = useState(0);
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [leadState, setLeadState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [leadErr, setLeadErr] = useState<string>("");
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "", marketing: false });
  const [copied, setCopied] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(daysUntilDec1());
  const [showIntro, setShowIntro] = useState(false);
  const [confettiDay, setConfettiDay] = useState<number | null>(null);
  const [spotlight, setSpotlight] = useState({ x: -1000, y: -1000, visible: false });

  const doorRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Body class
  useEffect(() => {
    document.body.classList.add("xmas-page");
    return () => { document.body.classList.remove("xmas-page"); document.body.style.overflow = ""; };
  }, []);

  // Cinematic intro on first visit
  useEffect(() => {
    try {
      if (!sessionStorage.getItem(SESSION_KEY)) {
        setShowIntro(true);
        sessionStorage.setItem(SESSION_KEY, "1");
      }
    } catch {}
  }, []);

  // Cursor spotlight
  useEffect(() => {
    let raf = 0;
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setSpotlight({ x: e.clientX, y: e.clientY, visible: true });
      });
    };
    const onLeave = () => setSpotlight(s => ({ ...s, visible: false }));
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Load doors — forwards ?preview=N if present in URL (dev preview)
  useEffect(() => {
    const preview = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("preview") : null;
    const qs = `lang=${lang}${preview ? `&preview=${preview}` : ""}`;
    const load = () => fetch(`/api/christmas/calendar?${qs}`, { cache: "no-store" })
      .then(r => r.json())
      .then(data => {
        setDoors(data.doors);
        setToday(data.today);
        trackEvent("calendar_view");
      })
      .catch(() => {});
    load();
  }, [lang]);

  // Countdown tick
  useEffect(() => {
    if (today > 0) return;
    const id = setInterval(() => setCountdown(daysUntilDec1()), 1000);
    return () => clearInterval(id);
  }, [today]);

  const openedCount = useMemo(() => doors?.filter(d => d.opened && !d.locked).length || 0, [doors]);
  const activeDoor = openDay != null ? doors?.find(d => d.day === openDay) : null;

  const openDoor = useCallback((day: number) => {
    const d = doors?.find(x => x.day === day);
    if (!d || d.locked) return;
    setOpenDay(day);
    setConfettiDay(day);
    trackEvent("door_view", day);
    setLeadState("idle");
    setLeadErr("");
    setForm({ name: "", email: "", company: "", message: "", marketing: false });
    document.body.style.overflow = "hidden";
    setTimeout(() => setConfettiDay(null), 2500);
  }, [doors]);

  const closeModal = useCallback(() => {
    setOpenDay(null);
    document.body.style.overflow = "";
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      if (!openDay && doors) {
        const current = doors.findIndex(d => !d.locked);
        if (e.key === "Enter" && current >= 0) {
          const firstOpen = doors.find(d => d.day === today && !d.locked) || doors.find(d => !d.locked);
          if (firstOpen) openDoor(firstOpen.day);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeModal, doors, openDay, today, openDoor]);

  const copyCoupon = useCallback((day: number, code: string) => {
    try { navigator.clipboard.writeText(code); } catch {
      const ta = document.createElement("textarea");
      ta.value = code; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch {}
      document.body.removeChild(ta);
    }
    setCopied(day);
    setTimeout(() => setCopied(c => c === day ? null : c), 2500);
    trackEvent("coupon_copy", day, { code });
  }, []);

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoor) return;
    setLeadState("sending");
    setLeadErr("");
    try {
      const res = await fetch("/api/christmas/calendar", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "lead", day: activeDoor.day,
          name: form.name, email: form.email,
          company: form.company || null, message: form.message || null,
          marketingConsent: form.marketing,
          redeemCoupon: !!activeDoor.couponCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setLeadState("error"); setLeadErr(data.error || "unknown"); return; }
      setLeadState("sent");
      trackEvent("lead_submit", activeDoor.day);
      if (activeDoor.couponCode) trackEvent("coupon_reveal", activeDoor.day, { code: activeDoor.couponCode });
    } catch {
      setLeadState("error"); setLeadErr("network");
    }
  };

  const share = () => {
    trackEvent("share_click");
    const url = window.location.href;
    const shareText = lang === "sv"
      ? "Stilledev Julkalender 2026 — 24 Days of Opportunity"
      : "Stilledev Christmas Calendar 2026 — 24 Days of Opportunity";
    if (navigator.share) navigator.share({ title: shareText, url }).catch(() => {});
    else navigator.clipboard?.writeText(url);
  };

  // Modal color map
  const themeVars = (accent?: Accent): React.CSSProperties => {
    const themes: Record<Accent, { color: string; border: string; bg: string; grad: string; glow: string }> = {
      gold:    { color: "#f0cf89", border: "rgba(232,194,120,0.25)", bg: "rgba(232,194,120,0.07)",  grad: "linear-gradient(135deg,#fff1cf,#e8c278,#b8892e)", glow: "rgba(232,194,120,0.06)" },
      emerald: { color: "#7dd3a8", border: "rgba(74,155,120,0.25)",  bg: "rgba(74,155,120,0.07)",  grad: "linear-gradient(135deg,#a8e6c7,#4a9b78,#2f6b50)", glow: "rgba(74,155,120,0.06)" },
      berry:   { color: "#e88892", border: "rgba(184,72,85,0.25)",   bg: "rgba(184,72,85,0.07)",   grad: "linear-gradient(135deg,#ffb8bf,#b84855,#8a2e39)", glow: "rgba(184,72,85,0.06)" },
      ice:     { color: "#b8dfff", border: "rgba(168,212,255,0.2)",  bg: "rgba(168,212,255,0.07)", grad: "linear-gradient(135deg,#d9eeff,#a8d4ff,#5ba3d9)", glow: "rgba(168,212,255,0.06)" },
      candle:  { color: "#ffd988", border: "rgba(255,207,112,0.22)", bg: "rgba(255,207,112,0.07)", grad: "linear-gradient(135deg,#fff0c4,#ffcf70,#c79026)", glow: "rgba(255,207,112,0.06)" },
      purple:  { color: "#c8b8ff", border: "rgba(165,144,255,0.2)",  bg: "rgba(165,144,255,0.07)", grad: "linear-gradient(135deg,#e0d4ff,#a590ff,#7665c8)", glow: "rgba(165,144,255,0.06)" },
    };
    const c = themes[accent || "gold"];
    return {
      ["--modal-color" as any]: c.color,
      ["--modal-border-accent" as any]: c.border,
      ["--modal-bg-accent" as any]: c.bg,
      ["--modal-gradient" as any]: c.grad,
      ["--modal-border" as any]: c.border,
      ["--modal-inner-glow" as any]: c.glow,
    } as React.CSSProperties;
  };

  const isTeaser = today === 0;

  return (
    <>
      {/* Background layers */}
      <div className="xmas-bg-layer" aria-hidden>
        <div className="xmas-aurora"/>
        <div className="xmas-vignette"/>
        <div className="xmas-grain"/>
      </div>
      <Snowfall />
      <div
        className="xmas-spotlight"
        style={{ transform: `translate(${spotlight.x}px, ${spotlight.y}px)`, opacity: spotlight.visible ? 1 : 0 }}
        aria-hidden
      />

      {/* Cinematic intro */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            className="xmas-intro"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, delay: 2.4 }}
          >
            <motion.div
              className="xmas-intro-mark"
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            >
              Stilla<span style={{ letterSpacing: "-0.05em" }}>jul</span>
            </motion.div>
            <motion.div
              className="xmas-intro-sub"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              transition={{ duration: 0.8, delay: 1 }}
            >
              24 Days of Opportunity · 2026
            </motion.div>
            <motion.div
              className="xmas-intro-line"
              initial={{ width: 0 }}
              animate={{ width: "180px" }}
              transition={{ duration: 1.2, delay: 1.4, ease: [0.16, 1, 0.3, 1] }}
              onAnimationComplete={() => setTimeout(() => setShowIntro(false), 600)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <header className="xmas-header">
        <div className="xmas-header-inner">
          <a href={lang === "sv" ? "/sv" : "/"} className="xmas-header-brand" aria-label="Stilledev">
            <span>STILLEDEV</span>
            <span className="xmas-brand-mark">Jul</span>
            <span className="xmas-christmas-tag">2026</span>
          </a>
          <div className="xmas-header-actions">
            <a href={lang === "sv" ? "/sv/labs" : "/labs"} className="xmas-nav-link">Labs</a>
            <a href={lang === "sv" ? "/sv/contact" : "/contact"} className="xmas-nav-link">{lang === "sv" ? "Kontakt" : "Contact"}</a>
            <a href={lang === "sv" ? "/christmas" : "/sv/julkalender"} className="xmas-nav-link lang-switch">
              {lang === "sv" ? "ENGLISH" : "SVENSKA"}
            </a>
          </div>
        </div>
      </header>

      <main className="xmas-main">
        <section className="xmas-hero">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="xmas-hero-ornament" aria-hidden>
              <span className="line"/>
              <Sparkles className="star" size={18}/>
              <span className="line right"/>
            </div>

            <div className="xmas-hero-eyebrow">
              {isTeaser
                ? (lang === "sv" ? "KOMMER 1 DECEMBER" : "COMING DECEMBER 1")
                : (lang === "sv" ? "1–24 DECEMBER 2026" : "DECEMBER 1–24, 2026")}
            </div>

            <h1 className="xmas-hero-title">
              <span className="line1">
                {isTeaser
                  ? (lang === "sv" ? "En stilla jul" : "A quiet Christmas")
                  : (lang === "sv" ? "24 dagar" : "24 days")}
              </span>
              <span className="line2">
                {lang === "sv"
                  ? <>av <em>möjligheter</em>.</>
                  : <>of <em>opportunity</em>.</>}
              </span>
            </h1>

            <p className="xmas-hero-subtitle">
              {lang === "sv"
                ? <>En <strong>julkalender</strong> från Stilledev. Varje morgon en ny möjlighet — rabatter, konsultationer, digitala gåvor och små överraskningar, utvalda med omsorg. <strong>Ingen konto krävs.</strong></>
                : <>A Christmas calendar from Stilledev. Every morning a new opportunity — discounts, consultations, digital gifts and small surprises, curated with care. <strong>No account required.</strong></>}
            </p>

            {/* Candle progress bar */}
            {!isTeaser && doors && (
              <>
                <div className="xmas-progress" aria-label={lang === "sv" ? "Framsteg" : "Progress"}>
                  {Array.from({ length: 24 }, (_, i) => i + 1).map(d => (
                    <span
                      key={d}
                      className={`xmas-progress-dot ${d <= openedCount ? "lit" : ""} ${d === today ? "today" : ""}`}
                    />
                  ))}
                </div>
                <div className="xmas-hero-meta">
                  <span className="pill">
                    <Calendar size={12}/>
                    {lang === "sv"
                      ? <>Dag <strong>{today}</strong> av 24</>
                      : <>Day <strong>{today}</strong> of 24</>}
                  </span>
                  <span className="pill gold">
                    <Gift size={12}/>
                    <strong>{openedCount}</strong> {lang === "sv" ? "öppnade" : "opened"}
                  </span>
                  <button type="button" className="pill" onClick={share} style={{ cursor: "pointer" }}>
                    <Share2 size={12}/>
                    {lang === "sv" ? "Dela" : "Share"}
                  </button>
                </div>
              </>
            )}

            {isTeaser && (
              <>
                <div className="xmas-countdown">
                  {[
                    { n: countdown.d, l: lang === "sv" ? "dagar" : "days" },
                    { n: countdown.h, l: lang === "sv" ? "timmar" : "hours" },
                    { n: countdown.m, l: lang === "sv" ? "min" : "min" },
                    { n: countdown.s, l: lang === "sv" ? "sek" : "sec" },
                  ].map(u => (
                    <div key={u.l} className="xmas-countdown-unit">
                      <span className="xmas-countdown-num">{String(u.n).padStart(2, "0")}</span>
                      <span className="xmas-countdown-label">{u.l}</span>
                    </div>
                  ))}
                </div>
                <p className="xmas-teaser-text">
                  {lang === "sv" ? "Vi ses den första december." : "See you on the first of December."}
                </p>
              </>
            )}
          </motion.div>
        </section>

        {doors && !isTeaser && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="xmas-grid"
          >
            {doors.map((d, i) => {
              const isToday = d.day === today && !d.locked;
              return (
                <div key={d.day} className="xmas-door-wrap">
                  {isToday && <span className="xmas-door-today-badge">{lang === "sv" ? "Idag" : "Today"}</span>}
                  <motion.button
                    ref={el => { doorRefs.current[d.day] = el; }}
                    type="button"
                    initial={{ opacity: 0, y: 20, rotateX: 8 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 + i * 0.025, ease: [0.16, 1, 0.3, 1] }}
                    className={`xmas-door ${d.locked ? "locked" : ""} ${d.opened ? "opened" : ""} ${isToday ? "today" : ""} accent-${d.accent || "gold"}`}
                    onClick={() => openDoor(d.day)}
                    disabled={d.locked}
                    aria-label={d.locked
                      ? (lang === "sv" ? `Lucka ${d.day} — låst` : `Door ${d.day} — locked`)
                      : d.title || (lang === "sv" ? `Lucka ${d.day}` : `Door ${d.day}`)}
                    whileHover={!d.locked ? { scale: 1.02 } : undefined}
                    whileTap={!d.locked ? { scale: 0.98 } : undefined}
                  >
                    {/* Ribbon + bow */}
                    {!d.locked && (
                      <>
                        <span className="xmas-door-ribbon" aria-hidden/>
                        <span className="xmas-door-bow" aria-hidden><span className="xmas-door-bow-knot"/></span>
                      </>
                    )}

                    <span className="xmas-door-ornament">
                      {d.locked ? <Lock size={18}/> : d.opened ? <DoorOrnament type={d.doorType} size={18}/> : <Gift size={18}/>}
                    </span>

                    <span className="xmas-door-num">{d.day}</span>

                    <span className="xmas-door-label">
                      {d.locked
                        ? <span className="lock-day">{lang === "sv" ? "Låst" : "Locked"}</span>
                        : d.opened && d.doorType
                          ? (lang === "sv" ? TYPE_LABELS_SV[d.doorType] : TYPE_LABELS_EN[d.doorType])
                          : ""}
                    </span>

                    <span className="xmas-door-seal" aria-hidden>
                      {d.locked
                        ? <Lock size={10}/>
                        : <SealGlyph type={d.doorType}/>}
                    </span>
                  </motion.button>
                </div>
              );
            })}
          </motion.div>
        )}

        <footer className="xmas-footer">
          <div className="xmas-footer-mark">En god jul och ett gott nytt år.</div>
          <p style={{ margin: "0 0 8px", fontFamily: "var(--font-mono)", fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", opacity: 0.5 }}>
            Stilledev · Oliver Stille · Tumba, Sweden
          </p>
          <div className="xmas-footer-links">
            <a href={lang === "sv" ? "/sv" : "/"}>{lang === "sv" ? "Stilledev.se" : "Stilledev.se"}</a>
            <a href={lang === "sv" ? "/sv/labs" : "/labs"}>Labs</a>
            <a href={lang === "sv" ? "/sv/contact" : "/contact"}>{lang === "sv" ? "Kontakt" : "Contact"}</a>
            <a href="/legal/privacy">{lang === "sv" ? "Integritet" : "Privacy"}</a>
          </div>
        </footer>
      </main>

      {/* Confetti burst on door open */}
      <AnimatePresence>
        {confettiDay != null && <ConfettiBurst colors={["#e8c278", "#fff1cf", "#b84855", "#4a9b78", "#a8d4ff", "#ffcf70"]} />}
      </AnimatePresence>

      {/* Door modal */}
      <AnimatePresence>
        {activeDoor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="xmas-modal-backdrop"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95, rotateX: 10 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="xmas-modal"
              style={themeVars(activeDoor.accent)}
              onClick={e => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={activeDoor.title || `Door ${activeDoor.day}`}
            >
              <button type="button" className="xmas-modal-close" onClick={closeModal} aria-label={lang === "sv" ? "Stäng" : "Close"}>
                <X size={16} />
              </button>

              <div className="xmas-modal-inner">
                <div className="xmas-modal-crest">
                  <motion.div
                    className="xmas-modal-crest-seal"
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.2, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
                  >
                    <SealGlyph type={activeDoor.doorType}/>
                  </motion.div>
                </div>

                <motion.span
                  className="xmas-modal-eyebrow"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <DoorOrnament type={activeDoor.doorType} size={11}/>
                  {activeDoor.eyebrow}
                </motion.span>

                <motion.h2
                  className="xmas-modal-title"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  {activeDoor.title?.split(" ").map((w, i, arr) =>
                    i === arr.length - 1 ? <span key={i} className="serif">{w}</span> : <span key={i}>{w} </span>
                  )}
                </motion.h2>

                {activeDoor.subtitle && (
                  <motion.p className="xmas-modal-subtitle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                    {activeDoor.subtitle}
                  </motion.p>
                )}

                {activeDoor.body && (
                  <motion.div className="xmas-modal-body" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
                    {activeDoor.body}
                  </motion.div>
                )}

                {activeDoor.couponCode && !activeDoor.couponExpired && (
                  <motion.div className="xmas-coupon" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                    <div className="xmas-coupon-meta">
                      <div className="xmas-coupon-code">{activeDoor.couponCode}</div>
                      {activeDoor.couponUsesLeft != null && (
                        <div className="xmas-coupon-uses">
                          {activeDoor.couponUsesLeft > 0
                            ? (lang === "sv" ? `${activeDoor.couponUsesLeft} platser kvar` : `${activeDoor.couponUsesLeft} spots left`)
                            : (lang === "sv" ? "Alla använda" : "All claimed")}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className={`xmas-coupon-copy ${copied === activeDoor.day ? "copied" : ""}`}
                      onClick={() => copyCoupon(activeDoor.day, activeDoor.couponCode!)}
                    >
                      {copied === activeDoor.day ? <Check size={13}/> : <Copy size={13}/>}
                      {copied === activeDoor.day
                        ? (lang === "sv" ? "Kopierad!" : "Copied!")
                        : (lang === "sv" ? "Kopiera kod" : "Copy code")}
                    </button>
                  </motion.div>
                )}

                {activeDoor.requireEmail !== "none" ? (
                  leadState === "sent" ? (
                    <motion.div className="xmas-success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}>
                      <div className="xmas-success-check"><Check size={28} strokeWidth={2.5}/></div>
                      <h3>{lang === "sv" ? "Tack." : "Thank you."}</h3>
                      <p>
                        {lang === "sv"
                          ? "Din förfrågan är skickad. Jag hör av mig personligen inom en arbetsdag."
                          : "Your request has been sent. I'll get back to you personally within one working day."}
                      </p>
                      {activeDoor.couponCode && (
                        <p className="em">
                          {lang === "sv" ? "Ange koden ovan när vi hörs — så har jag allt redo." : "Use the code above when we talk — I'll have everything ready."}
                        </p>
                      )}
                    </motion.div>
                  ) : (
                    <form className="xmas-form" onSubmit={submitLead}>
                      <div className="xmas-field">
                        <label>{lang === "sv" ? "Namn *" : "Name *"}</label>
                        <input
                          type="text" required
                          value={form.name}
                          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                          placeholder={lang === "sv" ? "Ditt namn" : "Your name"}
                          maxLength={120}
                          autoFocus
                        />
                      </div>
                      <div className="xmas-field">
                        <label>{lang === "sv" ? "E-post *" : "Email *"}</label>
                        <input
                          type="email" required
                          value={form.email}
                          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                          placeholder={lang === "sv" ? "din@epost.se" : "you@email.com"}
                          maxLength={254}
                        />
                      </div>
                      <div className="xmas-field">
                        <label>{lang === "sv" ? "Företag (valfritt)" : "Company (optional)"}</label>
                        <input
                          type="text"
                          value={form.company}
                          onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                          placeholder={lang === "sv" ? "Ditt företag" : "Your company"}
                          maxLength={120}
                        />
                      </div>
                      <div className="xmas-field">
                        <label>{lang === "sv" ? "Något du vill säga? (valfritt)" : "Anything to add? (optional)"}</label>
                        <textarea
                          value={form.message}
                          onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                          placeholder={lang === "sv" ? "En kort beskrivning av ditt projekt eller din fråga…" : "A short note about your project or question…"}
                          maxLength={2000}
                        />
                      </div>
                      <label className="xmas-consent">
                        <input type="checkbox" required defaultChecked />
                        <span>
                          {lang === "sv"
                            ? <><b>Jag godkänner att Stilledev lagrar mina uppgifter</b> för att hantera denna förfrågan (nödvändigt för att jag ska kunna svara). <a href="/legal/privacy" style={{ color: "var(--gold)" }}>Integritetspolicy</a>.</>
                            : <><b>I agree that Stilledev may store my details</b> to handle this request (required so I can reply). <a href="/legal/privacy" style={{ color: "var(--gold)" }}>Privacy policy</a>.</>}
                        </span>
                      </label>
                      <label className="xmas-consent">
                        <input
                          type="checkbox"
                          checked={form.marketing}
                          onChange={e => setForm(f => ({ ...f, marketing: e.target.checked }))}
                        />
                        <span>
                          {lang === "sv"
                            ? "Jag vill gärna få framtida julerbjudanden och uppdateringar från Stilledev (valfritt, kan avregistreras när som helst)."
                            : "I'd like to receive future Christmas offers and updates from Stilledev (optional, unsubscribe anytime)."}
                        </span>
                      </label>
                      {leadState === "error" && (
                        <p className="xmas-error-msg">
                          <AlertCircle size={13}/>
                          {leadErr === "invalid_email" ? (lang === "sv" ? "Kontrollera din e-postadress." : "Please check your email address.") :
                           leadErr === "name_required" ? (lang === "sv" ? "Vänligen ange ditt namn." : "Please enter your name.") :
                           leadErr === "rate_limited" ? (lang === "sv" ? "För många försök. Vänta en stund." : "Too many attempts. Wait a moment.") :
                           leadErr === "door_not_open" ? (lang === "sv" ? "Denna lucka är inte öppen än." : "This door isn't open yet.") :
                           (lang === "sv" ? "Något gick fel. Försök igen." : "Something went wrong. Please try again.")}
                        </p>
                      )}
                      <button type="submit" className="xmas-submit-btn" disabled={leadState === "sending"}>
                        {leadState === "sending"
                          ? (lang === "sv" ? "Skickar…" : "Sending…")
                          : <>
                              {activeDoor.ctaLabel || (lang === "sv" ? "Skicka förfrågan" : "Send request")}
                              <ArrowRight size={14}/>
                            </>}
                      </button>
                    </form>
                  )
                ) : (
                  <button type="button" className="xmas-submit-btn" onClick={closeModal}>
                    {lang === "sv" ? "Fortsätt utforska" : "Keep exploring"}
                    <ArrowRight size={14}/>
                  </button>
                )}

                <div className="xmas-signature">
                  <div className="xmas-signature-initial">O</div>
                  <div>
                    {lang === "sv"
                      ? "— Oliver Stille, Stilledev"
                      : "— Oliver Stille, Stilledev"}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
