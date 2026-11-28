"use client";

/**
 * PhaseToast — a tiny non-intrusive toast that briefly appears when the
 * conversation journey advances (e.g. from discovery → scoping). Gives the
 * user a sense of progress without interrupting. Auto-dismisses after 2.2s.
 */
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";

const LABELS_SV: Record<string, string> = {
  discovery: "Förstår idén",
  scoping: "Utforskar omfattning",
  assessment: "Gör verklighetskontroll",
  blueprint_ready: "Sammanfattar projektet",
  conclusion_proposed: "Sammanfattar",
  awaiting_confirmation: "Väntar på din bekräftelse",
  contact_ready: "Samlar kontaktuppgifter",
  submitted: "Projektet skickat!",
};
const LABELS_EN: Record<string, string> = {
  discovery: "Understanding your idea",
  scoping: "Exploring scope",
  assessment: "Running reality check",
  blueprint_ready: "Summarizing project",
  conclusion_proposed: "Summarizing",
  awaiting_confirmation: "Awaiting your confirmation",
  contact_ready: "Collecting contact details",
  submitted: "Project submitted!",
};

export default function PhaseToast({
  stage,
  lang,
}: {
  stage: string;
  lang: "sv" | "en";
}) {
  const [visible, setVisible] = useState(false);
  const [currentStage, setCurrentStage] = useState<string>(stage);
  const [lastAnnounced, setLastAnnounced] = useState<string>(stage);

  useEffect(() => {
    if (stage === lastAnnounced) return;
    if (stage === "discovery") { setLastAnnounced(stage); return; } // too early
    setCurrentStage(stage);
    setVisible(true);
    setLastAnnounced(stage);
    const t = window.setTimeout(() => setVisible(false), 2400);
    return () => window.clearTimeout(t);
  }, [stage, lastAnnounced]);

  const labels = lang === "sv" ? LABELS_SV : LABELS_EN;
  const label = labels[currentStage] || "";
  const isFinal = currentStage === "submitted";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={currentStage}
          initial={{ opacity: 0, y: -12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.95 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.36, 1] }}
          className="phase-toast"
          role="status"
          aria-live="polite"
        >
          {isFinal ? (
            <CheckCircle2 size={14} aria-hidden style={{ color: "#34d399" }} />
          ) : (
            <Sparkles size={14} aria-hidden style={{ color: "var(--labs-accent)" }} />
          )}
          <span>{label}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
