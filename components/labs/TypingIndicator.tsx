"use client";

/**
 * Typing indicator — clean 3-dot bounce + contextual label.
 * The label fades between staged thinking states so the user can tell
 * BudAI is doing real work, not just "thinking…".
 */
import { useState, useEffect } from "react";

const STAGES_FRESH_SV = ["Läser din idé…", "Förstår vad du vill åstadkomma…", "Formulerar en första respons…"];
const STAGES_FRESH_EN = ["Reading your idea…", "Understanding what you're building…", "Drafting a first response…"];

const STAGES_DISCOVERY_SV = ["Funderar…", "Identifierar kärnfrågor…", "Förbereder följdfrågor…"];
const STAGES_DISCOVERY_EN = ["Thinking…", "Identifying key questions…", "Preparing follow-up questions…"];

const STAGES_SCOPING_SV = ["Analyserar omfattning…", "Värderar funktioner…", "Bedömer tekniska beroenden…"];
const STAGES_SCOPING_EN = ["Analyzing scope…", "Evaluating features…", "Assessing technical dependencies…"];

const STAGES_ASSESS_SV = ["Gör verklighetskontroll…", "Beräknar komplexitet…", "Förbereder rekommendation…"];
const STAGES_ASSESS_EN = ["Running reality check…", "Estimating complexity…", "Preparing recommendation…"];

const STAGES_SUMMARY_SV = ["Sammanfattar projektbriefen…", "Organiserar insikter…", "Formulerar rekommendationer…"];
const STAGES_SUMMARY_EN = ["Summarizing project brief…", "Organizing insights…", "Formulating recommendations…"];

function getStages(lang: "sv" | "en", turnCount: number, stage?: string): string[] {
  const sv = lang === "sv";
  if (turnCount <= 1) return sv ? STAGES_FRESH_SV : STAGES_FRESH_EN;
  if (stage === "assessment" || stage === "blueprint_ready") return sv ? STAGES_ASSESS_SV : STAGES_ASSESS_EN;
  if (stage === "conclusion_proposed" || stage === "awaiting_confirmation") return sv ? STAGES_SUMMARY_SV : STAGES_SUMMARY_EN;
  if (stage === "scoping") return sv ? STAGES_SCOPING_SV : STAGES_SCOPING_EN;
  return sv ? STAGES_DISCOVERY_SV : STAGES_DISCOVERY_EN;
}

interface Props {
  lang?: "sv" | "en";
  turnCount?: number;
  stage?: string;
}

export default function TypingIndicator({ lang = "en", turnCount = 0, stage }: Props) {
  const stages = getStages(lang, turnCount, stage);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIdx((s) => (s + 1) % stages.length);
    }, 1800);
    return () => clearInterval(id);
  }, [stages.length]);

  return (
    <span className="ti-wrap" role="status" aria-live="polite" aria-label={stages[idx]}>
      <span className="ti-dots" aria-hidden>
        <span className="ti-dot" />
        <span className="ti-dot" />
        <span className="ti-dot" />
      </span>
      <span className="ti-stage">{stages[idx]}</span>
    </span>
  );
}
