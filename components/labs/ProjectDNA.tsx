"use client";

/**
 * Project DNA — a persistent, compact project identity card that lives at the
 * top of the chat state. Shows project title, stage, and a visual progress/
 * confidence meter. Elegant, minimal, and informative without being noisy.
 */
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface Profile {
  project_title?: string | null;
  vision?: string | null;
  conversation_stage?: string;
  confidence?: {
    overall_score?: number;
  };
  recommended_mvp?: string | null;
  project_category?: string | null;
}

const stageLabelsSv: Record<string, string> = {
  discovery: "Upptäcker idén",
  scoping: "Förstår omfattning",
  assessment: "Bedömer genomförbarhet",
  blueprint_ready: "Skiss klar",
  conclusion_proposed: "Sammanfattar",
  awaiting_confirmation: "Väntar på bekräftelse",
  contact_ready: "Samlar kontaktuppgifter",
  submitted: "Inskickad",
  closed: "Avslutad",
};
const stageLabelsEn: Record<string, string> = {
  discovery: "Discovering the idea",
  scoping: "Understanding scope",
  assessment: "Assessing feasibility",
  blueprint_ready: "Blueprint ready",
  conclusion_proposed: "Preparing summary",
  awaiting_confirmation: "Awaiting confirmation",
  contact_ready: "Collecting contact",
  submitted: "Submitted",
  closed: "Closed",
};

export default function ProjectDNA({
  profile,
  lang,
}: {
  profile: Profile | null;
  lang: "sv" | "en";
}) {
  if (!profile) return null;
  const { project_title, conversation_stage, confidence, recommended_mvp, project_category } = profile;
  const score = Math.round(confidence?.overall_score ?? 0);
  const stage = conversation_stage || "discovery";
  const labels = lang === "sv" ? stageLabelsSv : stageLabelsEn;
  const stageLabel = labels[stage] || labels.discovery;

  // Don't show the card until we have at least some substance
  if (!project_title && score < 25) return null;

  const displayTitle = project_title || (lang === "sv" ? "Ert projekt" : "Your project");

  return (
    <motion.div
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.36, 1] }}
      className="project-dna"
    >
      <div className="project-dna-accent-bar" aria-hidden>
        <div
          className="project-dna-accent-fill"
          style={{ width: `${Math.max(5, Math.min(100, score))}%` }}
        />
      </div>
      <div className="project-dna-inner">
        <div className="project-dna-title-row">
          <div className="project-dna-mark" aria-hidden>
            <Sparkles size={11} />
          </div>
          <h3 className="project-dna-title">{displayTitle}</h3>
          <span className="project-dna-stage-pill">{stageLabel}</span>
        </div>
        {recommended_mvp && (
          <p className="project-dna-mvp">{recommended_mvp}</p>
        )}
        <div className="project-dna-meter" title={lang === "sv" ? `${score}% komplett` : `${score}% complete`}>
          <div className="project-dna-meter-track">
            <motion.div
              className="project-dna-meter-fill"
              initial={{ width: 0 }}
              animate={{ width: `${score}%` }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.36, 1], delay: 0.2 }}
            />
          </div>
          <span className="project-dna-meter-label">
            {score}%
          </span>
        </div>
        {project_category && (
          <span className="project-dna-category">{project_category}</span>
        )}
      </div>
    </motion.div>
  );
}
