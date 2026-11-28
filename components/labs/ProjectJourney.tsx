"use client";

/**
 * Project Journey — animated progress stepper.
 * Shows where the customer is in the consultation:
 * Discovery → Understanding → Scope → Review → Submitted.
 * Completed steps get checkmarks; current step pulses; upcoming steps are dim.
 */
import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Stage =
  | "discovery"
  | "scoping"
  | "assessment"
  | "blueprint_ready"
  | "conclusion_proposed"
  | "awaiting_confirmation"
  | "contact_ready"
  | "submitted"
  | "closed";

const STAGES_SV: { key: Stage; label: string; short: string }[] = [
  { key: "discovery", label: "Förstår idén", short: "Idé" },
  { key: "scoping", label: "Utforskar omfattning", short: "Omfattning" },
  { key: "assessment", label: "Bedömer", short: "Bedömning" },
  { key: "blueprint_ready", label: "Sammanfattar", short: "Brief" },
  { key: "submitted", label: "Skickat", short: "Klart" },
];

const STAGES_EN: { key: Stage; label: string; short: string }[] = [
  { key: "discovery", label: "Understanding", short: "Idea" },
  { key: "scoping", label: "Exploring scope", short: "Scope" },
  { key: "assessment", label: "Assessing", short: "Assessment" },
  { key: "blueprint_ready", label: "Summarizing", short: "Brief" },
  { key: "submitted", label: "Submitted", short: "Done" },
];

function getActiveIndex(stage: Stage): number {
  const mapping: Record<Stage, number> = {
    discovery: 0,
    scoping: 1,
    assessment: 2,
    blueprint_ready: 3,
    conclusion_proposed: 3,
    awaiting_confirmation: 3,
    contact_ready: 4,
    submitted: 4,
    closed: 4,
  };
  return Math.min(mapping[stage] ?? 0, 4);
}

function CheckIcon() {
  return (
    <motion.svg
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.36, 1], delay: 0.15 }}
      width="9"
      height="9"
      viewBox="0 0 10 10"
      fill="none"
      style={{ scale: 1.1 }}
    >
      <path
        d="M2 5l2 2 4-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}

export default function ProjectJourney({
  stage,
  lang,
  visible = true,
}: {
  stage: Stage;
  lang: "sv" | "en";
  visible?: boolean;
}) {
  const stages = lang === "sv" ? STAGES_SV : STAGES_EN;
  const activeIdx = useMemo(() => getActiveIndex(stage), [stage]);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.36, 1] }}
      className="pj-container"
      role="progressbar"
      aria-valuenow={activeIdx + 1}
      aria-valuemin={1}
      aria-valuemax={stages.length}
      aria-label={lang === "sv" ? "Konsultationsframsteg" : "Consultation progress"}
    >
      <div className="pj-track">
        {stages.map((s, i) => {
          const isDone = i < activeIdx;
          const isCurrent = i === activeIdx;
          const isSubmitted = i === stages.length - 1 && stage === "submitted";
          return (
            <div key={s.key} className="pj-step">
              <div
                className={`pj-dot-wrap ${isDone ? "done" : ""} ${isCurrent ? "current" : ""} ${isSubmitted ? "final" : ""}`}
              >
                {/* Background track fill (animated when becoming current/done) */}
                <div className="pj-dot">
                  <AnimatePresence mode="wait">
                    {isDone ? (
                      <motion.span
                        key="check"
                        className="pj-dot-check"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.36, 1] }}
                      >
                        <CheckIcon />
                      </motion.span>
                    ) : isCurrent ? (
                      <motion.span
                        key="pulse"
                        className="pj-dot-inner"
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      />
                    ) : (
                      <span key="empty" className="pj-dot-empty" />
                    )}
                  </AnimatePresence>
                </div>
                {/* Pulse ring on current */}
                {isCurrent && !isSubmitted && <span className="pj-pulse" aria-hidden />}
              </div>
              {i < stages.length - 1 && (
                <div className="pj-line-wrap">
                  <motion.div
                    className="pj-line-fill"
                    initial={false}
                    animate={{
                      scaleX: isDone ? 1 : isCurrent ? 0.5 : 0,
                      opacity: isDone || isCurrent ? 1 : 0.2,
                    }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.36, 1] }}
                    style={{ originX: 0 }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="pj-labels">
        {stages.map((s, i) => (
          <motion.span
            key={s.key}
            className={`pj-label ${i === activeIdx ? "pj-label-current" : ""} ${i < activeIdx ? "pj-label-done" : ""}`}
            initial={false}
            animate={{
              opacity: i === activeIdx ? 1 : i < activeIdx ? 0.6 : 0.35,
            }}
            transition={{ duration: 0.3 }}
          >
            <span className="pj-label-num">{i + 1}</span>
            <span className="pj-label-text">{s.label}</span>
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}
