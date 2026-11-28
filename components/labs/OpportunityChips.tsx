"use client";

/**
 * Opportunity Chips — shows BudAI's own suggestions (features the customer
 * didn't ask for but that create real value) as a discrete row of lightbulb
 * chips between messages. Clicking adds the idea to the input for discussion.
 */
import { motion } from "framer-motion";
import { Lightbulb, Plus, Zap } from "lucide-react";

interface Props {
  opportunities: string[];
  suggestedFeatures: string[];
  redFlags: string[];
  lang: "sv" | "en";
  onPick: (text: string) => void;
}

export default function OpportunityChips({
  opportunities,
  suggestedFeatures,
  redFlags,
  lang,
  onPick,
}: Props) {
  const hasContent = opportunities.length > 0 || suggestedFeatures.length > 0;
  if (!hasContent) return null;

  const label = lang === "sv" ? "Har du tänkt på" : "Have you considered";
  const redLabel = lang === "sv" ? "Att tänka på" : "Things to consider";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.36, 1] }}
      className="opp-chips-wrap"
    >
      {suggestedFeatures.length > 0 && (
        <div className="opp-section">
          <div className="opp-section-head">
            <Lightbulb size={12} aria-hidden />
            <span>{label}</span>
          </div>
          <div className="opp-chips-row">
            {suggestedFeatures.slice(0, 3).map((f, i) => (
              <motion.button
                key={f}
                type="button"
                initial={{ opacity: 0, y: 4, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.1 + i * 0.08, ease: [0.16, 1, 0.36, 1] }}
                className="opp-chip"
                onClick={() => onPick(lang === "sv" ? `Berätta mer om "${f}"` : `Tell me more about "${f}"`)}
                title={lang === "sv" ? "Fråga BudAI om denna möjlighet" : "Ask BudAI about this"}
              >
                <Plus size={10} aria-hidden />
                <span>{f}</span>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {redFlags.length > 0 && (
        <div className="opp-section opp-section-red">
          <div className="opp-section-head">
            <Zap size={12} aria-hidden />
            <span>{redLabel}</span>
          </div>
          <div className="opp-chips-row">
            {redFlags.slice(0, 2).map((f, i) => (
              <motion.button
                key={f}
                type="button"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 + i * 0.08 }}
                className="opp-chip opp-chip-red"
                onClick={() => onPick(lang === "sv" ? `Kan du förklara varför "${f}" är ett problem?` : `Can you explain why "${f}" is a concern?`)}
              >
                <span>{f}</span>
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
