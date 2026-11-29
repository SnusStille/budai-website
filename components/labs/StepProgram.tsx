"use client";

/**
 * StepProgram — a minimal 12-dot progress indicator for the 12-step journey.
 * Shows current step, completed steps, and the label for the active step.
 * Always visible once chat starts, to give the user a sense of progression
 * without being noisy.
 *
 * Steps (from prompt Rule 29):
 *   1  Idén
 *   2  Problemet
 *   3  Målgrupp
 *   4  Varför nu
 *   5  Konkurrens
 *   6  Funktioner
 *   7  Teknik
 *   8  Budget
 *   9  Tidslinje
 *  10  Beslut
 *  11  Risker
 *  12  Rekommendation
 */
import { motion } from "framer-motion";

const STEPS_SV = [
  "Idén", "Problemet", "Målgrupp", "Varför nu", "Konkurrens",
  "Funktioner", "Teknik", "Budget", "Tidslinje", "Beslut",
  "Risker", "Rekommendation",
];
const STEPS_EN = [
  "Idea", "Problem", "Audience", "Why now", "Competition",
  "Features", "Tech", "Budget", "Timeline", "Decision",
  "Risks", "Recommendation",
];

interface Props {
  currentStep: number;
  lang: "sv" | "en";
}

export default function StepProgram({ currentStep, lang }: Props) {
  const isSv = lang === "sv";
  const steps = isSv ? STEPS_SV : STEPS_EN;
  const step = Math.max(1, Math.min(12, Math.round(currentStep) || 1));
  const activeLabel = steps[step - 1];
  const pct = ((step - 1) / 11) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="step-program"
    >
      <div className="sp-track">
        <motion.div
          className="sp-fill"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.36, 1] }}
        />
        <div className="sp-dots">
          {steps.map((_, i) => {
            const n = i + 1;
            const done = n < step;
            const active = n === step;
            return (
              <span
                key={n}
                className={`sp-dot ${done ? "sp-done" : ""} ${active ? "sp-active" : ""}`}
                title={`${n}. ${steps[i]}`}
              />
            );
          })}
        </div>
      </div>
      <div className="sp-label">
        <span className="sp-num">{step}/12</span>
        <span className="sp-name">{activeLabel}</span>
      </div>
    </motion.div>
  );
}
