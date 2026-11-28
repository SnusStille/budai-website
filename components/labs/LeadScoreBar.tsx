"use client";

/**
 * LeadScoreBar — a live "project readiness" meter that fills as the
 * conversation progresses. When the score crosses 65% we surface a
 * "Book a free consultation" CTA that links to /contact (localized).
 *
 * Scoring signals (each contributes up to ~10-15 points):
 *   - project title + vision present
 *   - 2+ key features described
 *   - budget range given
 *   - timeline given
 *   - tech stack or category identified
 *   - stage >= assessment
 *   - blueprint ready
 *   - risks identified (mature thinking)
 */
import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Sparkles, Zap } from "lucide-react";
import Link from "next/link";

interface Profile {
  project_title?: string | null;
  vision?: string | null;
  executive_summary?: string | null;
  key_features?: string[];
  budget?: string | null;
  budget_info?: { range?: { min?: number; max?: number } | null } | null;
  timeline?: string | null;
  tech_stack?: string[];
  project_category?: string | null;
  project_stage?: string | null;
  blueprint_ready?: boolean;
  business_risks?: string[];
  technical_risks?: string[];
  recommended_mvp?: string | null;
}

function scoreFor(profile: Profile, messageCount: number): number {
  let score = 0;
  const signals: { hit: boolean; pts: number }[] = [
    { hit: !!(profile.project_title && profile.project_title.length > 2), pts: 10 },
    { hit: !!(profile.vision && profile.vision.length > 10) || !!(profile.executive_summary && profile.executive_summary.length > 10), pts: 12 },
    { hit: (profile.key_features || []).length >= 2, pts: 10 },
    { hit: (profile.key_features || []).length >= 4, pts: 5 },
    { hit: !!profile.budget || !!(profile.budget_info && (profile.budget_info.range?.min || profile.budget_info.range?.max)), pts: 12 },
    { hit: !!profile.timeline, pts: 10 },
    { hit: (profile.tech_stack || []).length >= 1 || !!profile.project_category, pts: 8 },
    { hit: (profile.business_risks || []).length >= 1 || (profile.technical_risks || []).length >= 1, pts: 8 },
    { hit: !!profile.recommended_mvp, pts: 10 },
    { hit: profile.project_stage === "assessment" || profile.project_stage === "blueprint_ready", pts: 8 },
    { hit: profile.blueprint_ready === true, pts: 7 },
  ];
  for (const s of signals) if (s.hit) score += s.pts;
  // Message count bonus — conversation depth matters
  if (messageCount >= 6) score += 5;
  return Math.min(100, score);
}

function scoreLabel(score: number, isSv: boolean): { label: string; color: string } {
  if (score < 35) return { label: isSv ? "Tidig utforskning" : "Early exploration", color: "rgba(255,255,255,0.4)" };
  if (score < 55) return { label: isSv ? "Tar form" : "Taking shape", color: "#00e5ff" };
  if (score < 75) return { label: isSv ? "Starkt koncept" : "Strong concept", color: "#7c5cff" };
  if (score < 90) return { label: isSv ? "Klar att diskutera" : "Ready to discuss", color: "#34d399" };
  return { label: isSv ? "Fullt definierat" : "Fully defined", color: "#fbbf24" };
}

export default function LeadScoreBar({
  profile,
  messageCount,
  lang,
}: {
  profile: Profile;
  messageCount: number;
  lang: "sv" | "en";
}) {
  const isSv = lang === "sv";
  const score = scoreFor(profile, messageCount);
  const [displayScore, setDisplayScore] = useState(0);
  const spring = useSpring(0, { stiffness: 50, damping: 20 });
  const rounded = useTransform(spring, (v) => Math.round(v));

  useEffect(() => {
    spring.set(score);
    const unsub = rounded.on("change", (v) => setDisplayScore(Math.round(v)));
    return () => unsub();
  }, [score, spring, rounded]);

  const showCTA = score >= 65;
  const label = scoreLabel(score, isSv);

  // Don't show until there's something meaningful (avoid flashing on first message)
  if (score < 20 && messageCount < 3) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.36, 1] }}
      className={`lead-score-bar ${showCTA ? "lead-score-active" : ""}`}
    >
      <div className="lsb-head">
        <div className="lsb-meter-wrap">
          <div className="lsb-track">
            <motion.div
              className="lsb-fill"
              initial={{ width: 0 }}
              animate={{ width: `${score}%` }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.36, 1] }}
              style={{
                background: `linear-gradient(90deg, ${label.color}, ${label.color}aa)`,
                boxShadow: showCTA ? `0 0 18px ${label.color}60` : "none",
              }}
            />
            <div className="lsb-ticks" aria-hidden>
              {[25, 50, 75].map((t) => (
                <span key={t} className="lsb-tick" style={{ left: `${t}%` }} />
              ))}
            </div>
          </div>
          <div className="lsb-readout">
            <span className="lsb-num">{displayScore}<span className="lsb-pct">%</span></span>
            <span className="lsb-label" style={{ color: label.color }}>
              {showCTA ? <Zap size={10} aria-hidden style={{ display: "inline", verticalAlign: "-1px", marginRight: 3 }} /> : null}
              {label.label}
            </span>
          </div>
        </div>
      </div>

      {showCTA && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="lsb-cta"
        >
          <div className="lsb-cta-text">
            <CheckCircle2 size={14} aria-hidden style={{ color: "#34d399", flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>{isSv ? "Ditt projekt är välbeskrivet nog att prata om." : "Your project is well-described enough to talk through."}</strong>
              <span>{isSv ? "Boka en kostnadsfri 20-minuters genomgång — ingen säljpitch, bara konkreta nästa steg." : "Book a free 20-minute walkthrough — no sales pitch, just concrete next steps."}</span>
            </div>
          </div>
          <Link
            href={isSv ? "/sv/contact" : "/contact"}
            className="lsb-cta-btn"
            onClick={() => {
              // Store profile snapshot in localStorage so contact page can reference it
              try {
                localStorage.setItem("labs:pendingProject", JSON.stringify({
                  title: profile.project_title,
                  summary: profile.executive_summary || profile.vision,
                  score,
                  at: new Date().toISOString(),
                }));
              } catch { /* ignore */ }
            }}
          >
            {isSv ? "Boka konsultation" : "Book consultation"}
            <ArrowRight size={13} aria-hidden />
          </Link>
        </motion.div>
      )}

      {!showCTA && score >= 40 && messageCount >= 2 && (
        <div className="lsb-hint">
          <Sparkles size={10} aria-hidden style={{ opacity: 0.6 }} />
          <span>
            {isSv
              ? "Fortsätt gärna beskriva målgrupp, budget eller tekniska begränsningar — ju tydligare desto bättre rekommendationer."
              : "Keep describing your audience, budget or technical constraints — clearer input = better recommendations."}
          </span>
        </div>
      )}
    </motion.div>
  );
}
