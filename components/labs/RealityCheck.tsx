"use client";

/**
 * RealityCheck — surfaces BudAI's technical/budget/timeline feasibility
 * assessment as a prominent-but-elegant callout card. Appears when the AI
 * flags a concern (budget unrealistic, timeline tight, major risks) and stays
 * visible until resolved.
 */
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Clock, Wallet, ShieldAlert } from "lucide-react";

interface BudgetAssessment {
  assessment?: string; // realistic / tight / unrealistic
  estimated_range?: { min?: number; max?: number; currency?: string };
  reasoning?: string;
}
interface TimelineAssessment {
  assessment?: string;
  estimated_weeks?: { min?: number; max?: number };
  reasoning?: string;
}
interface Profile {
  budget_assessment?: BudgetAssessment | null;
  timeline_assessment?: TimelineAssessment | null;
  technical_risks?: string[];
  business_risks?: string[];
  red_flags?: string[];
}

function currencyFmt(n?: number, c?: string): string {
  if (!n) return "";
  const sym = c === "SEK" ? "" : c === "EUR" ? "€" : c === "USD" ? "$" : "";
  if (n >= 100000) return `${sym}${Math.round(n / 1000)}k${c === "SEK" ? " kr" : ""}`;
  return `${sym}${Math.round(n).toLocaleString()}${c === "SEK" ? " kr" : ""}`;
}

function assessmentColor(a?: string): { dot: string; text: string; bg: string } {
  switch (a) {
    case "realistic": return { dot: "#34d399", text: "#6ee7b7", bg: "rgba(52,211,153,0.06)" };
    case "tight":      return { dot: "#fbbf24", text: "#fde68a", bg: "rgba(251,191,36,0.06)" };
    case "unrealistic":return { dot: "#f87171", text: "#fca5a5", bg: "rgba(248,113,113,0.06)" };
    default:          return { dot: "rgba(255,255,255,0.3)", text: "rgba(255,255,255,0.5)", bg: "rgba(255,255,255,0.02)" };
  }
}

function assessmentLabelSv(a?: string): string {
  switch (a) {
    case "realistic": return "Realistisk";
    case "tight": return "Ansträngd";
    case "unrealistic": return "Orealistisk";
    default: return "Ej bedömd";
  }
}
function assessmentLabelEn(a?: string): string {
  switch (a) {
    case "realistic": return "Realistic";
    case "tight": return "Tight";
    case "unrealistic": return "Unrealistic";
    default: return "Not assessed";
  }
}

export default function RealityCheck({
  data,
  lang,
}: {
  data: Profile;
  lang: "sv" | "en";
}) {
  const budget = data.budget_assessment;
  const timeline = data.timeline_assessment;
  const techRisks = (data.technical_risks || []).slice(0, 2);
  const bizRisks = (data.business_risks || []).slice(0, 2);

  // Only show when we have at least one substantive signal
  const hasSignal =
    (budget?.assessment && budget.assessment !== "unknown") ||
    (timeline?.assessment && timeline.assessment !== "unknown") ||
    techRisks.length > 0 || bizRisks.length > 0;

  if (!hasSignal) return null;

  const isSv = lang === "sv";
  const budgetColor = assessmentColor(budget?.assessment);
  const timelineColor = assessmentColor(timeline?.assessment);
  const hasWarnings =
    budget?.assessment === "unrealistic" || budget?.assessment === "tight" ||
    timeline?.assessment === "unrealistic" || timeline?.assessment === "tight" ||
    techRisks.length > 0 || bizRisks.length > 0;

  const headerIcon = hasWarnings ? <AlertTriangle size={13} /> : <CheckCircle2 size={13} />;
  const headerLabel = hasWarnings
    ? (isSv ? "Verklighetskontroll" : "Reality check")
    : (isSv ? "Genomförbarhetsbedömning" : "Feasibility assessment");

  const budgetRange = budget?.estimated_range
    ? `${currencyFmt(budget.estimated_range.min, budget.estimated_range.currency)}–${currencyFmt(budget.estimated_range.max, budget.estimated_range.currency)}`
    : null;
  const timelineRange = timeline?.estimated_weeks
    ? `${timeline.estimated_weeks.min}–${timeline.estimated_weeks.max} v`
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.36, 1] }}
      className="reality-check"
      style={{ borderColor: hasWarnings ? "rgba(251,191,36,0.18)" : "rgba(52,211,153,0.18)" }}
    >
      <div className="reality-check-header" style={{ color: hasWarnings ? "#fde68a" : "#6ee7b7" }}>
        {headerIcon}
        <span>{headerLabel}</span>
      </div>

      <div className="reality-check-grid">
        {/* Budget */}
        {budget?.assessment && budget.assessment !== "unknown" && (
          <div className="reality-check-cell" style={{ background: budgetColor.bg }}>
            <div className="reality-check-cell-head">
              <Wallet size={11} aria-hidden style={{ color: budgetColor.text }} />
              <span className="reality-check-cell-label">{isSv ? "Budget" : "Budget"}</span>
              <span className="reality-check-cell-pill" style={{ color: budgetColor.text, borderColor: budgetColor.dot + "44" }}>
                <span className="reality-check-cell-dot" style={{ background: budgetColor.dot }} />
                {isSv ? assessmentLabelSv(budget.assessment) : assessmentLabelEn(budget.assessment)}
              </span>
            </div>
            {budgetRange && (
              <div className="reality-check-cell-value">{budgetRange}</div>
            )}
            {budget.reasoning && (
              <p className="reality-check-cell-desc">{budget.reasoning}</p>
            )}
          </div>
        )}

        {/* Timeline */}
        {timeline?.assessment && timeline.assessment !== "unknown" && (
          <div className="reality-check-cell" style={{ background: timelineColor.bg }}>
            <div className="reality-check-cell-head">
              <Clock size={11} aria-hidden style={{ color: timelineColor.text }} />
              <span className="reality-check-cell-label">{isSv ? "Tidsplan" : "Timeline"}</span>
              <span className="reality-check-cell-pill" style={{ color: timelineColor.text, borderColor: timelineColor.dot + "44" }}>
                <span className="reality-check-cell-dot" style={{ background: timelineColor.dot }} />
                {isSv ? assessmentLabelSv(timeline.assessment) : assessmentLabelEn(timeline.assessment)}
              </span>
            </div>
            {timelineRange && (
              <div className="reality-check-cell-value">{timelineRange}</div>
            )}
            {timeline.reasoning && (
              <p className="reality-check-cell-desc">{timeline.reasoning}</p>
            )}
          </div>
        )}
      </div>

      {/* Risks list */}
      {(techRisks.length > 0 || bizRisks.length > 0) && (
        <ul className="reality-check-risks">
          {techRisks.map((r, i) => (
            <li key={`t-${i}`} className="reality-check-risk">
              <ShieldAlert size={10} aria-hidden />
              <span>{r}</span>
            </li>
          ))}
          {bizRisks.map((r, i) => (
            <li key={`b-${i}`} className="reality-check-risk">
              <AlertTriangle size={10} aria-hidden />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
