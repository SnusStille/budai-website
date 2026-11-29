"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Gift, Lock, Sparkles, X, Copy, Check, Send, Tag, Zap,
  FileText, Star, Wand2, Rocket, Calendar, Heart, Lightbulb, Share2,
} from "lucide-react";
import Snowfall from "./Snowfall";

type Accent = "cyan" | "purple" | "gold" | "emerald" | "rose" | "amber";
type DoorType = "offer" | "free" | "exclusive" | "digital" | "interactive" | "bonus";

interface DoorPublic {
  day: number;
  locked: boolean;
  opened: boolean;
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

import type { LucideIcon } from "lucide-react";
const TYPE_ICONS: Record<DoorType, LucideIcon> = {
  offer: Tag,
  free: Gift,
  exclusive: Star,
  digital: FileText,
  interactive: Wand2,
  bonus: Sparkles,
};

function trackEvent(action: string, day?: number, meta: Record<string, unknown> = {}) {
  fetch("/api/christmas/calendar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, day, meta }),
    keepalive: true,
  }).catch(() => {});
}

function daysUntilDec1(): { d: number; h: number; m: number; s: number } {
  const now = new Date();
  const target = new Date(2026, 11, 1, 0, 0, 0); // Dec 1, 00:00 local
  let ms = target.getTime() - now.getTime();
  if (ms < 0) ms = 0;
  const s = Math.floor(ms / 1000) % 60;
  const m = Math.floor(ms / 60000) % 60;
  const h = Math.floor(ms / 3600000) % 24;
  const d = Math.floor(ms / 86400000);
  return { d, h, m, s };
}

export default function ChristmasCalendar({ lang }: { lang: "sv" | "en" }) {
  const [doors, setDoors] = useState<DoorPublic[] | null>(null);
  const [today, setToday] = useState(0);
  const [openDay, setOpenDay] = useState<number | null>(null);

  // Body dark-bg class (applied while this component is mounted)
  useEffect(() => {
    document.body.classList.add("xmas-page");
    return () => { document.body.classList.remove("xmas-page"); document.body.style.overflow = ""; };
  }, []);
  const [leadState, setLeadState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [leadErr, setLeadErr] = useState<string>("");
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "", marketing: false });
  const [copied, setCopied] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(daysUntilDec1());

  useEffect(() => {
    fetch("/api/christmas/calendar?lang=" + lang, { cache: "no-store" })
      .then(r => r.json())
      .then(data => {
        setDoors(data.doors);
        setToday(data.today);
        trackEvent("calendar_view");
      })
      .catch(() => {});
  }, [lang]);

  useEffect(() => {
    if (today > 0) return;
    const id = setInterval(() => setCountdown(daysUntilDec1()), 1000);
    return () => clearInterval(id);
  }, [today]);

  const openedCount = useMemo(() => doors?.filter(d => d.opened).length || 0, [doors]);
  const activeDoor = openDay != null ? doors?.find(d => d.day === openDay) : null;

  const openDoor = useCallback((day: number) => {
    const d = doors?.find(x => x.day === day);
    if (!d || d.locked) return;
    setOpenDay(day);
    trackEvent("door_view", day);
    setLeadState("idle");
    setLeadErr("");
    setForm(f => ({ ...f, name: "", email: "", company: "", message: "" }));
    document.body.style.overflow = "hidden";
  }, [doors]);

  const closeModal = useCallback(() => {
    setOpenDay(null);
    document.body.style.overflow = "";
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeModal(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeModal]);

  const copyCoupon = useCallback((day: number, code: string) => {
    try { navigator.clipboard.writeText(code); } catch {
      const ta = document.createElement("textarea");
      ta.value = code; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch {}
      document.body.removeChild(ta);
    }
    setCopied(day);
    setTimeout(() => setCopied(c => c === day ? null : c), 2000);
    trackEvent("coupon_copy", day, { code });
    trackEvent("redeem_coupon", day, { couponCode: code });
  }, []);

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoor) return;
    setLeadState("sending");
    setLeadErr("");
    try {
      const res = await fetch("/api/christmas/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "lead",
          day: activeDoor.day,
          name: form.name,
          email: form.email,
          company: form.company || null,
          message: form.message || null,
          marketingConsent: form.marketing,
          redeemCoupon: !!activeDoor.couponCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLeadState("error");
        setLeadErr(data.error || "unknown");
        return;
      }
      setLeadState("sent");
      trackEvent("lead_submit", activeDoor.day);
      if (activeDoor.couponCode) {
        trackEvent("coupon_reveal", activeDoor.day, { code: activeDoor.couponCode });
      }
    } catch {
      setLeadState("error");
      setLeadErr("network");
    }
  };

  const modalColorVar = (accent?: Accent): React.CSSProperties => {
    const map: Record<Accent, { color: string; border: string; bg: string; grad: string }> = {
      cyan:    { color: "#00e5ff", border: "rgba(0,229,255,0.25)", bg: "rgba(0,229,255,0.08)", grad: "linear-gradient(90deg,#00e5ff,#7c5cff)" },
      purple:  { color: "#a78bfa", border: "rgba(124,92,255,0.25)", bg: "rgba(124,92,255,0.08)", grad: "linear-gradient(90deg,#7c5cff,#f472b6)" },
      gold:    { color: "var(--xmas-gold)", border: "rgba(226,178,90,0.25)", bg: "rgba(226,178,90,0.08)", grad: "linear-gradient(90deg,#e2b25a,#fff4d6)" },
      emerald: { color: "#34d399", border: "rgba(52,211,153,0.25)", bg: "rgba(52,211,153,0.08)", grad: "linear-gradient(90deg,#34d399,#60a5fa)" },
      rose:    { color: "#f472b6", border: "rgba(244,114,182,0.25)", bg: "rgba(244,114,182,0.08)", grad: "linear-gradient(90deg,#f472b6,#c8464f)" },
      amber:   { color: "#fbbf24", border: "rgba(251,191,36,0.25)", bg: "rgba(251,191,36,0.08)", grad: "linear-gradient(90deg,#fbbf24,#f87171)" },
    };
    const c = map[accent || "gold"];
    return {
      ["--modal-color" as any]: c.color,
      ["--modal-border-accent" as any]: c.border,
      ["--modal-bg-accent" as any]: c.bg,
      ["--modal-gradient" as any]: c.grad,
      ["--modal-border" as any]: c.border,
    } as React.CSSProperties;
  };

  const TypeIcon = activeDoor?.doorType ? (TYPE_ICONS[activeDoor.doorType] || Gift) : Gift;

  return (
    <>
      <Snowfall />

      <header className="xmas-header">
        <div className="xmas-header-inner">
          <a href={lang === "sv" ? "/sv" : "/"} className="xmas-header-brand" aria-label="Stilledev">
            <span style={{ fontWeight: 700, letterSpacing: "-0.01em" }}>STILLEDEV</span>
            <span className="xmas-christmas-tag">Christmas 2026</span>
          </a>
          <div className="xmas-header-actions">
            <a href={lang === "sv" ? "/sv/labs" : "/labs"} className="xmas-nav-link">
              {lang === "sv" ? "Labs" : "Labs"}
            </a>
            <a href={lang === "sv" ? "/sv/contact" : "/contact"} className="xmas-nav-link">
              {lang === "sv" ? "Kontakt" : "Contact"}
            </a>
            <a href={lang === "sv" ? "/christmas" : "/sv/julkalender"} className="xmas-nav-link">
              {lang === "sv" ? "🇬🇧 EN" : "🇸🇪 SV"}
            </a>
          </div>
        </div>
      </header>

      <main className="xmas-main">
        <section className="xmas-hero">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.36, 1] }}
          >
            <span className="xmas-hero-eyebrow">
              <Sparkles size={12} />
              24 Days of Opportunity · 1–24 December
            </span>
            <h1 className="xmas-hero-title">
              {lang === "sv" ? (<>En julkalender<br/>från <em>Stilledev</em>.</>) : (<>A Christmas calendar<br/>from <em>Stilledev</em>.</>)}
            </h1>
            <p className="xmas-hero-sub">
              {lang === "sv"
                ? "24 luckor. 24 möjligheter. Varje decemberdag släpper vi ett nytt erbjudande, en överraskning eller ett verktyg — från gratis konsultationer och rabatter till mallar och digitala gåvor. Ingen registrering krävs."
                : "24 doors. 24 opportunities. Every day in December we release a new offer, surprise or tool — from free consultations and discounts to templates and digital gifts. No account required."}
            </p>

            {today === 0 && (
              <div className="xmas-teaser" style={{ padding: 0, marginBottom: 0 }}>
                <p style={{ margin: "0 0 4px", color: "rgba(255,255,255,0.6)", fontSize: "13px" }}>
                  {lang === "sv" ? "Öppnar 1 december." : "Opens December 1."}
                </p>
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
              </div>
            )}

            {today > 0 && doors && (
              <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                <div className="xmas-hero-count">
                  <Calendar size={14} />
                  <span>
                    {lang === "sv" ? (
                      <>Dag <strong>{today}</strong> av 24 · <strong>{openedCount}</strong> luckor öppnade</>
                    ) : (
                      <>Day <strong>{today}</strong> of 24 · <strong>{openedCount}</strong> doors opened</>
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  className="xmas-hero-count"
                  onClick={() => {
                    trackEvent("share_click");
                    const url = window.location.href;
                    const shareText = lang === "sv"
                      ? "Stilledev Julkalender 2026 — 24 Days of Opportunity"
                      : "Stilledev Christmas Calendar 2026 — 24 Days of Opportunity";
                    if (navigator.share) {
                      navigator.share({ title: shareText, url }).catch(() => {});
                    } else {
                      navigator.clipboard?.writeText(url);
                    }
                  }}
                  style={{ cursor: "pointer", border: "1px solid rgba(226,178,90,0.2)", background: "rgba(226,178,90,0.05)" }}
                >
                  <Share2 size={14} style={{ color: "var(--xmas-gold)" }} />
                  <span>{lang === "sv" ? "Dela kalender" : "Share calendar"}</span>
                </button>
              </div>
            )}
          </motion.div>
        </section>

        {doors && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.36, 1] }}
            className="xmas-grid"
          >
            {doors.map((d, i) => {
              const Icon = d.doorType ? (TYPE_ICONS[d.doorType] || Gift) : Gift;
              return (
                <motion.button
                  key={d.day}
                  type="button"
                  initial={{ opacity: 0, y: 14, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.25 + i * 0.025, ease: [0.16, 1, 0.36, 1] }}
                  className={`xmas-door ${d.locked ? "locked" : ""} ${d.opened ? "opened" : ""} accent-${d.accent || "cyan"}`}
                  onClick={() => openDoor(d.day)}
                  disabled={d.locked}
                  aria-label={d.locked
                    ? (lang === "sv" ? `Lucka ${d.day} — låst` : `Door ${d.day} — locked`)
                    : d.title || (lang === "sv" ? `Lucka ${d.day}` : `Door ${d.day}`)}
                >
                  <span className="xmas-door-icon">
                    {d.locked ? <Lock size={18} /> : d.opened ? <Icon size={18} /> : <Gift size={18} />}
                  </span>
                  <span className="xmas-door-num">{d.day}</span>
                  <span className="xmas-door-label">
                    {d.locked ? (lang === "sv" ? "Låst" : "Locked") : (d.opened ? (d.eyebrow?.split("·")[1]?.trim() || "") : "")}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        )}

        <footer className="xmas-footer">
          <p style={{ margin: "0 0 6px" }}>
            <strong style={{ color: "rgba(255,255,255,0.6)" }}>24 DAYS. 24 OPPORTUNITIES. ONE STILLEDEV.</strong>
          </p>
          <p style={{ margin: 0 }}>
            © {new Date().getFullYear()} Stilledev · Oliver Stille · Sweden ·
            {" "}<a href={lang === "sv" ? "/sv" : "/"}>{lang === "sv" ? "Till stilledev.se" : "To stilledev.se"}</a>
            {" · "}<a href={lang === "sv" ? "/sv/labs" : "/labs"}>{lang === "sv" ? "Stilledev Labs" : "Stilledev Labs"}</a>
            {" · "}<a href="/legal/privacy">{lang === "sv" ? "Integritet" : "Privacy"}</a>
          </p>
        </footer>
      </main>

      <AnimatePresence>
        {activeDoor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="xmas-modal-backdrop"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.36, 1] }}
              className="xmas-modal"
              style={modalColorVar(activeDoor.accent)}
              onClick={e => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={activeDoor.title || `Door ${activeDoor.day}`}
            >
              <button type="button" className="xmas-modal-close" onClick={closeModal} aria-label={lang === "sv" ? "Stäng" : "Close"}>
                <X size={16} />
              </button>

              <div className="xmas-modal-inner">
                <span className="xmas-modal-eyebrow">
                  <TypeIcon size={11} />
                  {activeDoor.eyebrow}
                </span>
                <h2 className="xmas-modal-title">{activeDoor.title}</h2>
                <p className="xmas-modal-subtitle">{activeDoor.subtitle}</p>
                <div className="xmas-modal-body">{activeDoor.body}</div>

                {activeDoor.couponCode && !activeDoor.couponExpired && (
                  <div className="xmas-coupon">
                    <div>
                      <div className="xmas-coupon-code">{activeDoor.couponCode}</div>
                      {activeDoor.couponUsesLeft != null && (
                        <div className="xmas-coupon-uses">
                          {activeDoor.couponUsesLeft > 0
                            ? (lang === "sv" ? `${activeDoor.couponUsesLeft} platser kvar` : `${activeDoor.couponUsesLeft} spots left`)
                            : (lang === "sv" ? "Slut" : "Gone")}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="xmas-coupon-copy"
                      onClick={() => copyCoupon(activeDoor.day, activeDoor.couponCode!)}
                    >
                      {copied === activeDoor.day ? <Check size={12} /> : <Copy size={12} />}
                      {copied === activeDoor.day ? (lang === "sv" ? "Kopierad" : "Copied") : (lang === "sv" ? "Kopiera kod" : "Copy code")}
                    </button>
                  </div>
                )}

                {activeDoor.requireEmail !== "none" ? (
                  leadState === "sent" ? (
                    <div className="xmas-success">
                      <div className="xmas-success-check"><Check size={22} /></div>
                      <h3>{lang === "sv" ? "Tack!" : "Thank you!"}</h3>
                      <p>
                        {lang === "sv"
                          ? "Din förfrågan är skickad. Oliver hör av sig personligen inom 1 arbetsdag."
                          : "Your request has been sent. Oliver will get back to you personally within 1 working day."}
                      </p>
                      {activeDoor.couponCode && (
                        <p style={{ marginTop: 10, fontSize: 12, color: "var(--xmas-gold)" }}>
                          {lang === "sv" ? "Ange rabattkoden ovan när du kontaktar oss." : "Use the coupon code above when contacting us."}
                        </p>
                      )}
                    </div>
                  ) : (
                    <form className="xmas-form" onSubmit={submitLead}>
                      <div className="xmas-field">
                        <label>{lang === "sv" ? "Namn *" : "Name *"}</label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                          placeholder={lang === "sv" ? "För- och efternamn" : "First and last name"}
                          maxLength={120}
                        />
                      </div>
                      <div className="xmas-field">
                        <label>{lang === "sv" ? "E-post *" : "Email *"}</label>
                        <input
                          type="email"
                          required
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
                        <label>{lang === "sv" ? "Meddelande (valfritt)" : "Message (optional)"}</label>
                        <textarea
                          value={form.message}
                          onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                          placeholder={lang === "sv" ? "Något du vill tillägga?" : "Anything you'd like to add?"}
                          maxLength={2000}
                        />
                      </div>
                      <label className="xmas-consent">
                        <input
                          type="checkbox"
                          checked={form.marketing}
                          onChange={e => setForm(f => ({ ...f, marketing: e.target.checked }))}
                        />
                        <span>
                          {lang === "sv"
                            ? "Jag godkänner att Stilledev lagrar mina uppgifter för att hantera denna förfrågan. Jag kan få framtida julerbjudanden om jag samtycker (valfritt)."
                            : "I agree that Stilledev may store my details to handle this request. Opt in to receive future Christmas offers (optional)."}
                        </span>
                      </label>
                      {leadState === "error" && (
                        <p style={{ color: "#f87171", fontSize: 12, margin: 0 }}>
                          {leadErr === "invalid_email" ? (lang === "sv" ? "Kontrollera e-postadressen." : "Please check your email.") :
                           leadErr === "name_required" ? (lang === "sv" ? "Ange ditt namn." : "Please enter your name.") :
                           leadErr === "rate_limited" ? (lang === "sv" ? "För många försök. Vänta lite." : "Too many attempts. Wait a moment.") :
                           (lang === "sv" ? "Något gick fel. Försök igen." : "Something went wrong. Please try again.")}
                        </p>
                      )}
                      <button type="submit" className="xmas-submit-btn" disabled={leadState === "sending"}>
                        {leadState === "sending" ? (
                          <>{lang === "sv" ? "Skickar…" : "Sending…"}</>
                        ) : (
                          <>
                            {activeDoor.ctaLabel || (lang === "sv" ? "Skicka förfrågan" : "Send request")}
                            <Send size={14} />
                          </>
                        )}
                      </button>
                    </form>
                  )
                ) : (
                  <button type="button" className="xmas-submit-btn" onClick={closeModal}>
                    {lang === "sv" ? "Utforska fler luckor" : "Explore more doors"}
                    <Rocket size={14} />
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
