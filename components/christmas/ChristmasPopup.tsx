"use client";

/**
 * ChristmasPopup — small floating gift icon in the bottom-right corner.
 * Click to open the advent calendar modal. Shows "NEW" badge on first visit
 * (session-based), has a tiny dot that pulses when today is an unopened door.
 *
 * Designed to blend with Stilledev's existing glass/cyan/purple dark aesthetic,
 * adding only a subtle gold accent — not a separate page, just a floating modal.
 */
import { useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, X, Lock, Sparkles, Copy, Check, Send, ArrowRight, Calendar } from "lucide-react";
import "./christmas-popup.css";

// ── Date / Stockholm time ──────────────────────────────────────────────
function stockholmNow() {
  const now = new Date();
  return new Date(now.getTime() + (60 + now.getTimezoneOffset()) * 60000);
}
function currentDay(): number {
  const d = stockholmNow();
  if (d.getFullYear() !== 2026 || d.getMonth() !== 11) return 0; // only Dec 2026
  return Math.min(24, Math.max(0, d.getDate()));
}
const DOOR_COUNT = 24;

// ── Door content (compact, brand-matching) ────────────────────────────
interface DoorContent {
  day: number;
  eyebrowSv: string; eyebrowEn: string;
  titleSv: string; titleEn: string;
  bodySv: string; bodyEn: string;
  ctaSv: string; ctaEn: string;
  accent: "cyan" | "purple" | "emerald" | "gold" | "rose";
  coupon?: string;
  requireEmail?: boolean;
}

// Concise version of the 24 offers — copy tuned for popup presentation
const DOORS: DoorContent[] = [
  { day:1,  accent:"gold",    eyebrowSv:"1 DEC",  eyebrowEn:"1 DEC",  titleSv:"15% på nya hemsidor",      titleEn:"15% off new websites",      bodySv:"Boka en ny hemsida i december och få 15% på projektavgiften. Gäller projekt som startar senast 31 jan 2027.",bodyEn:"Book a new website in December and get 15% off. Valid for projects starting by Jan 31, 2027.",ctaSv:"Begär offert",ctaEn:"Request quote",coupon:"JUL15",requireEmail:true },
  { day:2,  accent:"cyan",    eyebrowSv:"2 DEC",  eyebrowEn:"2 DEC",  titleSv:"Gratis webbgranskning",     titleEn:"Free website audit",        bodySv:"Skicka din URL så får du en personlig genomgång med konkreta tips inom 2 arbetsdagar.",bodyEn:"Send your URL and get a personal review with concrete tips within 2 working days.",ctaSv:"Skicka URL",ctaEn:"Send URL",requireEmail:true },
  { day:3,  accent:"purple",  eyebrowSv:"3 DEC",  eyebrowEn:"3 DEC",  titleSv:"Checklista: 27 punkter",   titleEn:"Checklist: 27 points",      bodySv:"Ladda ner vår interna PDF-checklista för högkonverterande sajter. Ingen e-post krävs.",bodyEn:"Download our internal PDF checklist for high-converting sites. No email required.",ctaSv:"Ladda ner",ctaEn:"Download",requireEmail:false },
  { day:4,  accent:"emerald", eyebrowSv:"4 DEC",  eyebrowEn:"4 DEC",  titleSv:"Quiz: Din digitala mognad", titleEn:"Quiz: Your digital maturity",bodySv:"3-minuters quiz — få en personlig rekommendation direkt i webbläsaren.",bodyEn:"3-minute quiz — get a personalised recommendation right in your browser.",ctaSv:"Starta quiz",ctaEn:"Start quiz",requireEmail:false },
  { day:5,  accent:"rose",    eyebrowSv:"5 DEC",  eyebrowEn:"5 DEC",  titleSv:"3 platser: Prioriterad start",titleEn:"3 slots: Priority start",   bodySv:"Hoppa före kön och säkra en projektstart i januari 2027.",bodyEn:"Jump the queue and lock a January 2027 project start.",ctaSv:"Säkra plats",ctaEn:"Claim slot",coupon:"PRIORITY27",requireEmail:true },
  { day:6,  accent:"cyan",    eyebrowSv:"6 DEC",  eyebrowEn:"6 DEC",  titleSv:"Gratis AI-konsultation",    titleEn:"Free AI consultation",      bodySv:"30 minuter genomgång av ditt företags AI-möjligheter.",bodyEn:"30-minute review of your company's AI opportunities.",ctaSv:"Boka möte",ctaEn:"Book meeting",requireEmail:true },
  { day:7,  accent:"purple",  eyebrowSv:"7 DEC",  eyebrowEn:"7 DEC",  titleSv:"50 AI-prompts",            titleEn:"50 AI prompts",             bodySv:"Kopiera-och-klistra prompts för småföretagare (Markdown-fil).",bodyEn:"Copy-paste prompts for small business (Markdown file).",ctaSv:"Ladda ner",ctaEn:"Download",requireEmail:false },
  { day:8,  accent:"gold",    eyebrowSv:"8 DEC",  eyebrowEn:"8 DEC",  titleSv:"AI-chatt från 9 900 kr",   titleEn:"AI chat from €990",         bodySv:"Skräddarsydd AI-chatt tränad på ditt företag, fast pris.",bodyEn:"Custom AI chat trained on your company, fixed price.",ctaSv:"Begär offert",ctaEn:"Request quote",coupon:"AICHAT",requireEmail:true },
  { day:9,  accent:"emerald", eyebrowSv:"9 DEC",  eyebrowEn:"9 DEC",  titleSv:"Bonusfunktion",            titleEn:"Bonus feature",             bodySv:"Alla projekt bokade i december får en extra funktion värd upp till 5 000 kr.",bodyEn:"All projects booked in December get a bonus feature worth up to €500.",ctaSv:"Läs mer",ctaEn:"Learn more",requireEmail:true },
  { day:10, accent:"rose",    eyebrowSv:"10 DEC", eyebrowEn:"10 DEC", titleSv:"Idétävling",               titleEn:"Idea contest",              bodySv:"Skicka din idé — 3 vinnare får en MVP-analys (värde 5 000 kr).",bodyEn:"Submit your idea — 3 winners get an MVP analysis (value €500).",ctaSv:"Skicka idé",ctaEn:"Submit idea",requireEmail:true },
  { day:11, accent:"cyan",    eyebrowSv:"11 DEC", eyebrowEn:"11 DEC", titleSv:"Gratis UX-genomgång",      titleEn:"Free UX review",            bodySv:"5-8 min video med 3 konkreta UX-förbättringar. Max 10 st/dag.",bodyEn:"5-8 min video with 3 concrete UX improvements. Max 10/day.",ctaSv:"Skicka sajt",ctaEn:"Share site",requireEmail:true },
  { day:12, accent:"purple",  eyebrowSv:"12 DEC", eyebrowEn:"12 DEC", titleSv:"Projektbrief-mall",        titleEn:"Project brief template",    bodySv:"Word/PDF-mall att fylla i innan du kontaktar en byrå.",bodyEn:"Word/PDF template to fill in before contacting an agency.",ctaSv:"Ladda ner",ctaEn:"Download",requireEmail:false },
  { day:13, accent:"gold",    eyebrowSv:"13 DEC", eyebrowEn:"13 DEC", titleSv:"20% på automationspaket",  titleEn:"20% off automation",        bodySv:"Boka ett automationsprojekt i december och få 20% på projektavgiften.",bodyEn:"Book an automation project in December and get 20% off.",ctaSv:"Berätta mer",ctaEn:"Tell me more",coupon:"AUTOMATE20",requireEmail:true },
  { day:14, accent:"rose",    eyebrowSv:"14 DEC", eyebrowEn:"14 DEC", titleSv:"Code review (2h, 5 platser)",titleEn:"Code review (2h, 5 slots)",bodySv:"Två timmars dedikerad kodgranskning med skriftlig rapport.",bodyEn:"Two hours of dedicated code review with a written report.",ctaSv:"Boka",ctaEn:"Book",requireEmail:true },
  { day:15, accent:"cyan",    eyebrowSv:"15 DEC", eyebrowEn:"15 DEC", titleSv:"Strategisession 45 min",   titleEn:"Strategy session 45 min",   bodySv:"Vi pratar igenom ditt digitala nästa steg — inga säljpitcher.",bodyEn:"We talk through your digital next step — no sales pitches.",ctaSv:"Boka samtal",ctaEn:"Book call",requireEmail:true },
  { day:16, accent:"emerald", eyebrowSv:"16 DEC", eyebrowEn:"16 DEC", titleSv:"Mini-guide: Sälj mer online",titleEn:"Mini-guide: Sell more online",bodySv:"12-sidig guide om konverteringsoptimering för småföretag (PDF).",bodyEn:"12-page guide to conversion optimization for small businesses (PDF).",ctaSv:"Ladda ner",ctaEn:"Download",requireEmail:false },
  { day:17, accent:"purple",  eyebrowSv:"17 DEC", eyebrowEn:"17 DEC", titleSv:"Teknikvalsguide",          titleEn:"Tech stack guide",          bodySv:"Svara på 6 frågor och få en rekommenderad teknisk stack.",bodyEn:"Answer 6 questions and get a recommended tech stack.",ctaSv:"Starta",ctaEn:"Start",requireEmail:false },
  { day:18, accent:"gold",    eyebrowSv:"18 DEC", eyebrowEn:"18 DEC", titleSv:"Snabbstart 7 dagar",       titleEn:"Fast-track 7 days",         bodySv:"Enkel hemsida för 14 900 kr, levererad på en vecka. 4 platser.",bodyEn:"Simple site for €1,490, delivered in one week. 4 slots.",ctaSv:"Boka",ctaEn:"Book",coupon:"FAST7",requireEmail:true },
  { day:19, accent:"cyan",    eyebrowSv:"19 DEC", eyebrowEn:"19 DEC", titleSv:"Gratis SEO-snapshot",      titleEn:"Free SEO snapshot",          bodySv:"3 snabba SEO-tips för din sajt inom 3 arbetsdagar.",bodyEn:"3 quick SEO tips for your site within 3 working days.",ctaSv:"Skicka",ctaEn:"Send",requireEmail:true },
  { day:20, accent:"emerald", eyebrowSv:"20 DEC", eyebrowEn:"20 DEC", titleSv:"Retainer 3 mån -20%",      titleEn:"Retainer 3 mo -20%",         bodySv:"Löpande support 8h/mån med 20% rabatt. 3 platser.",bodyEn:"Ongoing support 8h/month at 20% discount. 3 slots.",ctaSv:"Fråga",ctaEn:"Enquire",coupon:"RETAIN20",requireEmail:true },
  { day:21, accent:"purple",  eyebrowSv:"21 DEC", eyebrowEn:"21 DEC", titleSv:"Wireframe-kit (Figma)",    titleEn:"Wireframe kit (Figma)",     bodySv:"30+ komponenter för att skissa din nästa sajt.",bodyEn:"30+ components for sketching your next site.",ctaSv:"Öppna",ctaEn:"Open",requireEmail:false },
  { day:22, accent:"rose",    eyebrowSv:"22 DEC", eyebrowEn:"22 DEC", titleSv:"25% på FiveM",             titleEn:"25% off FiveM",              bodySv:"Beställ FiveM-utveckling i december och få 25% på projekt upp till 40h.",bodyEn:"Order FiveM development in December and get 25% off up to 40h.",ctaSv:"Diskutera",ctaEn:"Discuss",coupon:"FIVEXMAS",requireEmail:true },
  { day:23, accent:"cyan",    eyebrowSv:"23 DEC", eyebrowEn:"23 DEC", titleSv:"10 svenska AI-prompts",   titleEn:"10 Swedish AI prompts",     bodySv:"Prompts för julhandel: kampanjtexter, produktbeskrivningar och nyhetsbrev.",bodyEn:"Prompts for holiday commerce: campaigns, products and newsletters.",ctaSv:"Hämta",ctaEn:"Get",requireEmail:false },
  { day:24, accent:"gold",    eyebrowSv:"24 DEC", eyebrowEn:"24 DEC", titleSv:"Julafton: En överraskning", titleEn:"Christmas Eve: A surprise", bodySv:"På julafton avslöjar vi vad Stilledev arbetar med under 2027 — och det generösaste erbjudandet.",bodyEn:"On Christmas Eve we reveal what Stilledev is working on for 2027 — and our most generous offer.",ctaSv:"Återkom 24 dec",ctaEn:"Come back Dec 24",requireEmail:false },
];

function useHtmlLang(): "sv" | "en" {
  const [lang, setLang] = useState<"sv" | "en">(() => {
    if (typeof document === "undefined") return "en";
    return document.documentElement.lang === "sv" ? "sv" : "en";
  });
  useEffect(() => {
    const obs = new MutationObserver(() => {
      setLang(document.documentElement.lang === "sv" ? "sv" : "en");
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => obs.disconnect();
  }, []);
  return lang;
}

export default function ChristmasPopup() {
  const pathname = usePathname();
  const lang = useHtmlLang();
  const sv = lang === "sv";
  const [open, setOpen] = useState(false);
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [showPulse, setShowPulse] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", email: "", marketing: false });

  const today = currentDay();
  const n = new Date();
  const year = n.getFullYear();
  const month = n.getMonth();
  // Show from Nov 25 to Dec 31 (teaser before Dec 1, full calendar Dec 1-24, afterglow to Dec 31)
  const season =
    year === 2026 &&
    ((month === 10 && n.getDate() >= 25) || // Nov 25-30 teaser
     (month === 11));                     // Dec 1-31
  const daysUntilDec1 = month === 10 ? 30 - n.getDate() + 1 : month === 11 ? 0 : 999;
  // Only show the popup during the teaser + season window (or in dev for review)
  const visible = season || process.env.NODE_ENV !== "production";
  useEffect(() => {
    if (!visible) return;
    // Pulse on first visit each session
    const seen = sessionStorage.getItem("xmas-popup-seen");
    if (!seen) setShowPulse(true);
  }, [visible]);

  const openPopup = useCallback(() => {
    setOpen(true);
    setShowPulse(false);
    sessionStorage.setItem("xmas-popup-seen", "1");
    document.body.style.overflow = "hidden";
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    setActiveDay(null);
    setSent(null);
    document.body.style.overflow = "";
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const copyCoupon = (day: number, code: string) => {
    try { navigator.clipboard.writeText(code); } catch {
      const t = document.createElement("textarea"); t.value = code; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch {} document.body.removeChild(t);
    }
    setCopied(day);
    setTimeout(() => setCopied(c => c === day ? null : c), 2000);
    track("coupon_copy", day);
  };

  const submitLead = async (e: React.FormEvent, d: DoorContent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch("/api/christmas-lead", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day: d.day,
          name: form.name, email: form.email,
          marketingConsent: form.marketing,
          coupon: d.coupon || null,
        }),
      });
      setSent(d.day);
      track("lead", d.day);
    } finally {
      setSubmitting(false);
    }
  };

  const track = (event: string, day?: number) => {
    fetch("/api/christmas-event", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, day }), keepalive: true,
    }).catch(() => {});
  };

  const activeDoor = activeDay != null ? DOORS.find(d => d.day === activeDay) : null;

  // Seasonal participation belongs to the landing experience, never to chat,
  // reading, checkout or administrative surfaces.
  if (!visible || (pathname !== "/" && pathname !== "/sv")) return null;

  return (
    <>
      {/* Floating trigger */}
      <motion.button
        type="button"
        initial={{ opacity: 0, scale: 0.6, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 2, duration: 0.8, ease: [0.16, 1, 0.36, 1] }}
        whileHover={{ scale: 1.08, rotate: -6 }}
        whileTap={{ scale: 0.94 }}
        onClick={openPopup}
        className="xmas-fab"
        aria-label={sv ? "Öppna julkalender" : "Open Christmas calendar"}
      >
        <Gift size={20} strokeWidth={1.8} />
        {showPulse && <span className="xmas-fab-pulse" aria-hidden />}
        {today > 0 && today <= 24 ? (
          <span className="xmas-fab-badge">{today}</span>
        ) : daysUntilDec1 <= 7 && daysUntilDec1 > 0 ? (
          <span className="xmas-fab-badge xmas-fab-teaser">{daysUntilDec1}d</span>
        ) : null}
      </motion.button>

      {/* Calendar modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="xmas-cal-backdrop"
            onClick={close}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.36, 1] }}
              className="xmas-cal-panel"
              onClick={e => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={sv ? "Julkalender" : "Christmas calendar"}
            >
              <div className="xmas-cal-top">
                <button type="button" className="xmas-cal-close" onClick={close} aria-label={sv ? "Stäng" : "Close"}>
                  <X size={16} />
                </button>
                <div className="xmas-cal-head">
                  <div className="xmas-cal-eyebrow">
                    <Sparkles size={11} />
                    {sv ? "STILLEDEV JULKALENDER · 2026" : "STILLEDEV CHRISTMAS · 2026"}
                  </div>
                  <h2 className="xmas-cal-title">
                    {sv ? <>24 dagar av <em>möjligheter</em>.</> : <>24 days of <em>opportunity</em>.</>}
                  </h2>
                  <p className="xmas-cal-sub">
                    {daysUntilDec1 > 0
                      ? (sv ? <>Öppnar <b>1 december</b> — om <b>{daysUntilDec1} {daysUntilDec1 === 1 ? "dag" : "dagar"}</b>. En lucka per dag med erbjudanden och överraskningar ända till julafton.</> : <>Opens <b>December 1</b> — in <b>{daysUntilDec1} {daysUntilDec1 === 1 ? "day" : "days"}</b>. One door per day with offers and surprises through Christmas Eve.</>)
                      : today > 24
                        ? (sv ? "Alla luckor är öppnade." : "All doors have been opened.")
                        : (sv ? <>Idag är det <b>dag {today}</b>. En ny lucka öppnas varje midnatt.</> : <>Today is <b>day {today}</b>. A new door opens every midnight.</>)}
                  </p>
                </div>

                {/* Progress dots */}
                <div className="xmas-cal-progress">
                  {Array.from({length: DOOR_COUNT}, (_, i) => i+1).map(d => (
                    <span
                      key={d}
                      className={`xmas-cal-dot ${d < today ? "lit" : ""} ${d === today ? "now" : ""}`}
                    />
                  ))}
                </div>
              </div>

              {activeDoor ? (
                <div className="xmas-door-detail">
                  <div className="xmas-dd-eyebrow">
                    <span className={`xmas-dd-accent accent-${activeDoor.accent}`}>
                      {activeDoor[sv ? "eyebrowSv" : "eyebrowEn"]}
                    </span>
                    <button type="button" className="xmas-dd-back" onClick={() => setActiveDay(null)}>
                      ← {sv ? "Alla luckor" : "All doors"}
                    </button>
                  </div>
                  <h3 className="xmas-dd-title">{activeDoor[sv ? "titleSv" : "titleEn"]}</h3>
                  <p className="xmas-dd-body">{activeDoor[sv ? "bodySv" : "bodyEn"]}</p>

                  {activeDoor.coupon && today >= activeDoor.day && (
                    <div className="xmas-dd-coupon">
                      <code className="xmas-dd-code">{activeDoor.coupon}</code>
                      <button type="button" className={`xmas-dd-copy ${copied === activeDoor.day ? "copied" : ""}`} onClick={() => copyCoupon(activeDoor.day, activeDoor.coupon!)}>
                        {copied === activeDoor.day ? <Check size={12}/> : <Copy size={12}/>}
                        {copied === activeDoor.day ? (sv ? "Kopierad" : "Copied") : (sv ? "Kopiera" : "Copy")}
                      </button>
                    </div>
                  )}

                  {activeDoor.requireEmail && today >= activeDoor.day && sent !== activeDoor.day && (
                    <form className="xmas-dd-form" onSubmit={(e) => submitLead(e, activeDoor)}>
                      <input
                        type="text" required placeholder={sv ? "Ditt namn" : "Your name"} maxLength={120}
                        value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
                      />
                      <input
                        type="email" required placeholder={sv ? "din@epost.se" : "you@email.com"} maxLength={254}
                        value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))}
                      />
                      <label className="xmas-dd-consent">
                        <input type="checkbox" checked={form.marketing} onChange={e => setForm(f => ({...f, marketing: e.target.checked}))}/>
                        <span>{sv ? "Jag vill få framtida erbjudanden (valfritt)." : "I want future offers (optional)."}</span>
                      </label>
                      <button type="submit" className="xmas-dd-submit" disabled={submitting}>
                        {submitting ? (sv ? "Skickar…" : "Sending…") : <>
                          {activeDoor[sv ? "ctaSv" : "ctaEn"]}
                          <Send size={13}/>
                        </>}
                      </button>
                      <p className="xmas-dd-privacy">
                        {sv ? "Genom att skicka godkänner du att Stilledev lagrar uppgifterna för att hantera denna förfrågan. " : "By submitting you agree that Stilledev may store your details to handle this request. "}
                        <a href="/legal/privacy" target="_blank" rel="noreferrer">{sv ? "Integritetspolicy" : "Privacy"}</a>.
                      </p>
                    </form>
                  )}
                  {activeDoor.requireEmail && sent === activeDoor.day && (
                    <div className="xmas-dd-sent">
                      <Check size={28} strokeWidth={2.5}/>
                      <h4>{sv ? "Tack!" : "Thank you!"}</h4>
                      <p>{sv ? "Vi hör av oss inom en arbetsdag." : "We'll be in touch within one working day."}</p>
                    </div>
                  )}
                  {!activeDoor.requireEmail && today >= activeDoor.day && (
                    <button type="button" className="xmas-dd-submit" onClick={() => { close(); }}>
                      {sv ? "Utforska fler luckor" : "Explore more doors"}
                      <ArrowRight size={13}/>
                    </button>
                  )}
                  {today < activeDoor.day && (
                    <div className="xmas-dd-locked">
                      <Lock size={18}/>
                      <p>{sv ? `Denna lucka öppnas ${activeDoor.day} december.` : `This door opens December ${activeDoor.day}.`}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="xmas-grid-wrap">
                  <div className="xmas-grid-mini">
                    {DOORS.map((d, i) => {
                      const isOpen = today >= d.day;
                      const isToday = d.day === today;
                      return (
                        <motion.button
                          key={d.day}
                          type="button"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.05 + i * 0.015, duration: 0.3, ease: [0.16,1,0.36,1] }}
                          whileHover={isOpen ? { y: -3, scale: 1.04 } : {}}
                          whileTap={isOpen ? { scale: 0.96 } : {}}
                          className={`xmas-mini-door ${isOpen ? "open" : "locked"} ${isToday ? "today" : ""} accent-${d.accent}`}
                          onClick={() => isOpen && setActiveDay(d.day)}
                          disabled={!isOpen}
                          aria-label={`${d.day} — ${isOpen ? (sv ? d.titleSv : d.titleEn) : (sv ? "Låst" : "Locked")}`}
                        >
                          <span className="xmas-md-num">{d.day}</span>
                          {!isOpen && <Lock size={10} className="xmas-md-lock"/>}
                          {isToday && <span className="xmas-md-today">{sv ? "Idag" : "Today"}</span>}
                        </motion.button>
                      );
                    })}
                  </div>
                  <p className="xmas-cal-footer">
                    <Calendar size={11}/>
                    {sv
                      ? "Ett nytt fönster varje kväll. Oliver bygger det som håller."
                      : "A new window every evening. Oliver builds what holds."}
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
