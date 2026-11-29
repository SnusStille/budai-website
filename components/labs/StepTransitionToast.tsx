"use client";

/**
 * StepTransitionToast — brief celebratory micro-toast that appears when the
 * user advances to a new step. Slides in from top, holds 1.8s, fades out.
 *
 * Plays a subtle check-icon animation and shows the next step's label so
 * the user understands they're progressing through the 12-step journey.
 */
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";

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
  fromStep: number;
  toStep: number;
  lang: "sv" | "en";
}

export default function StepTransitionToast({ fromStep, toStep, lang }: Props) {
  const isSv = lang === "sv";
  const steps = isSv ? STEPS_SV : STEPS_EN;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (toStep > fromStep && toStep >= 2 && toStep <= 12) {
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 2200);
      return () => clearTimeout(t);
    }
  }, [fromStep, toStep]);

  // Don't show for step 1 or jumps beyond +1
  if (toStep - fromStep > 2) return null;

  const nextLabel = steps[toStep - 1];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="stt-wrap"
          role="status"
          aria-live="polite"
        >
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 400, damping: 15 }}
            className="stt-check"
          >
            <Check size={11} strokeWidth={3} />
          </motion.span>
          <span className="stt-text">
            {isSv ? (
              <>
                <span className="stt-label">Steg {toStep}</span>
                <span className="stt-sep"><ArrowRight size={10} /></span>
                <span className="stt-name">{nextLabel}</span>
              </>
            ) : (
              <>
                <span className="stt-label">Step {toStep}</span>
                <span className="stt-sep"><ArrowRight size={10} /></span>
                <span className="stt-name">{nextLabel}</span>
              </>
            )}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
