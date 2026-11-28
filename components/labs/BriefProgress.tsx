"use client";

/**
 * BriefProgress — compact ring-chart showing % of project brief completed.
 *
 * Appears pinned next to the stage indicator once chat is active.
 * 12 signals, each ~8-9 points, max 100%. Updates live as profile grows.
 * Shows the NEXT thing BudAI needs to know (the most important missing piece).
 */
import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";

interface Profile {
  project_title?: string | null;
  vision?: string | null;
  executive_summary?: string | null;
  key_features?: string[];
  suggested_features?: string[];
  budget?: string | null;
  budget_info?: { range?: { min?: number; max?: number } | null } | null;
  timeline?: string | null;
  tech_stack?: string[];
  project_category?: string | null;
  target_audience?: string | null;
  business_goals?: string[];
  customer?: { name?: string | null; email?: string | null; company?: string | null } | null;
  recommended_mvp?: string | null;
  business_risks?: string[];
  technical_risks?: string[];
  blueprint_ready?: boolean;
}

function computePct(p: Profile): { pct: number; nextStepSv: string; nextStepEn: string } {
  let score = 0;
  const has = (cond: boolean, pts: number) => { if (cond) score += pts; };

  has(!!p.project_title && p.project_title.length > 2, 9);
  has(!!(p.vision && p.vision.length > 10) || !!(p.executive_summary && p.executive_summary.length > 10), 10);
  has((p.key_features || []).length >= 2, 9);
  has((p.key_features || []).length >= 4, 6);
  has(!!p.target_audience && p.target_audience.length > 3, 8);
  has((p.business_goals || []).length >= 1, 7);
  has(!!p.budget || !!(p.budget_info && (p.budget_info.range?.min || p.budget_info.range?.max)), 10);
  has(!!p.timeline, 9);
  has(!!p.project_category || (p.tech_stack || []).length >= 1, 8);
  has((p.business_risks || []).length >= 1 || (p.technical_risks || []).length >= 1, 8);
  has(!!p.recommended_mvp, 8);
  has(!!(p.customer?.email) || !!(p.customer?.name), 8);

  const pct = Math.min(100, score);

  // Figure out most important missing piece
  let nextSv = "Börja med att beskriva din idé";
  let nextEn = "Start by describing your idea";
  if (!p.project_title || p.project_title.length <= 2) {
    nextSv = "Ge projektet ett namn eller en kort beskrivning";
    nextEn = "Give the project a name or short description";
  } else if ((p.key_features || []).length < 2) {
    nextSv = "Beskriv 2-3 kärnfunktioner";
    nextEn = "Describe 2-3 core features";
  } else if (!p.target_audience || p.target_audience.length <= 3) {
    nextSv = "Vem är produkten till för?";
    nextEn = "Who is the product for?";
  } else if (!p.budget && !(p.budget_info?.range?.min || p.budget_info?.range?.max)) {
    nextSv = "Dela gärna din budget — även en grov uppskattning";
    nextEn = "Share your budget — even a rough estimate helps";
  } else if (!p.timeline) {
    nextSv = "När vill du lansera?";
    nextEn = "When do you want to launch?";
  } else if ((p.business_risks || []).length === 0 && (p.technical_risks || []).length === 0) {
    nextSv = "Finns det risker eller begränsningar vi bör veta om?";
    nextEn = "Any risks or constraints we should know about?";
  } else if (!(p.business_goals || []).length) {
    nextSv = "Vilka affärsmål driver projektet?";
    nextEn = "What business goals drive the project?";
  } else if (!p.recommended_mvp) {
    nextSv = "Vi kan snart föreslå en MVP — håll ut!";
    nextEn = "We'll suggest an MVP soon — keep going!";
  } else if (!p.customer?.email && !p.customer?.name) {
    nextSv = "Dela dina kontaktuppgifter för att boka ett möte";
    nextEn = "Share your contact details to book a meeting";
  } else {
    nextSv = "Perfekt! Vi har tillräckligt för ett detaljerat förslag";
    nextEn = "Perfect! We have enough for a detailed proposal";
  }

  return { pct, nextStepSv: nextSv, nextStepEn: nextEn };
}

export default function BriefProgress({
  profile,
  lang,
}: {
  profile: Profile;
  lang: "sv" | "en";
}) {
  const isSv = lang === "sv";
  const { pct, nextStepSv, nextStepEn } = computePct(profile);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const spring = useSpring(0, { stiffness: 50, damping: 20 });
  const rounded = useTransform(spring, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (mounted) spring.set(pct);
    const unsub = rounded.on("change", (v) => setDisplay(Math.round(v)));
    return () => unsub();
  }, [pct, mounted, spring, rounded]);

  const radius = 18;
  const circ = 2 * Math.PI * radius;
  const color =
    pct < 35 ? "#f87171" :
    pct < 60 ? "#fbbf24" :
    pct < 85 ? "#00e5ff" :
    "#34d399";

  if (pct < 8 && !profile.project_title) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="brief-progress"
      title={isSv ? nextStepSv : nextStepEn}
    >
      <svg viewBox="0 0 44 44" width="36" height="36" aria-hidden>
        <circle cx="22" cy="22" r={radius} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="4" />
        <motion.circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - (pct / 100) * circ }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.36, 1] }}
          style={{ transform: "rotate(-90deg)", transformOrigin: "22px 22px" }}
        />
        <text x="22" y="25" textAnchor="middle" fontSize="10" fontWeight="700" fill={color} fontFamily="var(--labs-mono)">
          {display}
        </text>
      </svg>
      <div className="bp-text">
        <span className="bp-label">{isSv ? "Brief" : "Brief"}</span>
        <span className="bp-next">{isSv ? nextStepSv : nextStepEn}</span>
      </div>
    </motion.div>
  );
}
