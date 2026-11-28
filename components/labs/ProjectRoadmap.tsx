"use client";

/**
 * ProjectRoadmap — visual phased timeline that turns the AI's phase plan
 * into an attractive Gantt-style bar chart. Each phase is a bar whose width
 * reflects estimated weeks, with features visible on hover/expand.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, ChevronDown, Rocket, Wrench, Sparkles as SparklesIcon } from "lucide-react";

interface Phase {
  phase?: "mvp" | "v2" | "v3" | string;
  name?: string;
  description?: string | null;
  features?: string[];
  estimated_weeks?: { min?: number | null; max?: number | null } | null;
  estimated_complexity?: string;
}

const PHASE_META_SV: Record<string, { label: string; icon: typeof Rocket; color: string; desc: string }> = {
  mvp: { label: "MVP", icon: Rocket, color: "#00e5ff", desc: "Lanseringsklar version" },
  v2:  { label: "V2", icon: Wrench, color: "#7c5cff", desc: "Efter lansering" },
  v3:  { label: "V3", icon: SparklesIcon, color: "#fbbf24", desc: "Full potential" },
};
const PHASE_META_EN: Record<string, { label: string; icon: typeof Rocket; color: string; desc: string }> = {
  mvp: { label: "MVP", icon: Rocket, color: "#00e5ff", desc: "Launch-ready version" },
  v2:  { label: "V2", icon: Wrench, color: "#7c5cff", desc: "Post-launch" },
  v3:  { label: "V3", icon: SparklesIcon, color: "#fbbf24", desc: "Full potential" },
};

const COMPLEXITY_COLORS: Record<string, string> = {
  low: "#34d399",
  medium: "#fbbf24",
  high: "#fb923c",
  very_high: "#f87171",
};

function formatRange(min?: number | null, max?: number | null): string {
  if (min && max) return `${min}–${max} v`;
  if (min) return `${min}+ v`;
  if (max) return `~${max} v`;
  return "";
}

export default function ProjectRoadmap({
  phases,
  lang,
}: {
  phases: Phase[];
  lang: "sv" | "en";
}) {
  const [expanded, setExpanded] = useState<number | null>(0);
  const meta = lang === "sv" ? PHASE_META_SV : PHASE_META_EN;

  if (!phases || phases.length === 0) return null;

  // Calculate total timeline for relative bar widths
  const maxWeeks = Math.max(
    1,
    ...phases.map(p => Math.max(p.estimated_weeks?.max || 0, p.estimated_weeks?.min || 0, 4))
  );

  const totalWeeks = phases.reduce(
    (sum, p) => sum + Math.max(p.estimated_weeks?.min || 4, p.estimated_weeks?.max || 4),
    0
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.36, 1] }}
      className="roadmap-card"
    >
      <div className="roadmap-header">
        <Calendar size={13} aria-hidden />
        <span>{lang === "sv" ? "Fasplan" : "Phased roadmap"}</span>
        <span className="roadmap-total">{totalWeeks} {lang === "sv" ? "veckor totalt" : "weeks total"}</span>
      </div>

      <div className="roadmap-bars">
        {phases.map((p, i) => {
          const info = meta[p.phase || "mvp"] || meta.mvp;
          const Icon = info.icon;
          const w = Math.max(p.estimated_weeks?.min || 4, p.estimated_weeks?.max || 4);
          const widthPct = Math.min(100, (w / maxWeeks) * 100);
          const isExpanded = expanded === i;
          const isLast = i === phases.length - 1;
          const complexityColor = COMPLEXITY_COLORS[p.estimated_complexity || ""] || "rgba(255,255,255,0.2)";
          const features = p.features || [];

          return (
            <div key={i} className="roadmap-phase">
              <button
                type="button"
                className="roadmap-phase-head"
                onClick={() => setExpanded(isExpanded ? null : i)}
                aria-expanded={isExpanded}
              >
                <div className="roadmap-phase-marker" style={{ background: info.color + "22", borderColor: info.color + "44", color: info.color }}>
                  <Icon size={12} aria-hidden />
                </div>
                <div className="roadmap-phase-info">
                  <div className="roadmap-phase-title-row">
                    <span className="roadmap-phase-name">{info.label}{p.name && p.name !== "MVP" && p.name !== "Version 2" && p.name !== "Version 3" ? ` — ${p.name}` : ""}</span>
                    {p.estimated_complexity && (
                      <span className="roadmap-complexity" style={{ color: complexityColor, borderColor: complexityColor + "44" }}>
                        {p.estimated_complexity}
                      </span>
                    )}
                  </div>
                  {p.description && <div className="roadmap-phase-desc">{p.description}</div>}
                </div>
                <div className="roadmap-phase-meta">
                  <span className="roadmap-weeks">{formatRange(p.estimated_weeks?.min, p.estimated_weeks?.max)}</span>
                  <ChevronDown
                    size={14}
                    className="roadmap-chevron"
                    style={{ transform: isExpanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}
                    aria-hidden
                  />
                </div>
              </button>

              <div className="roadmap-bar-wrap">
                <motion.div
                  className="roadmap-bar"
                  initial={{ width: 0 }}
                  animate={{ width: `${widthPct}%` }}
                  transition={{ duration: 0.8, delay: 0.2 + i * 0.15, ease: [0.16, 1, 0.36, 1] }}
                  style={{
                    background: `linear-gradient(90deg, ${info.color}, ${info.color}99)`,
                    boxShadow: `0 0 12px ${info.color}40`,
                  }}
                />
                {!isLast && <div className="roadmap-bar-connector" aria-hidden />}
              </div>

              <AnimatePresence>
                {isExpanded && features.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.36, 1] }}
                    className="roadmap-features-wrap"
                  >
                    <ul className="roadmap-features">
                      {features.slice(0, 6).map((f, j) => (
                        <motion.li
                          key={j}
                          initial={{ opacity: 0, x: -4 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.08 + j * 0.05 }}
                        >
                          <span className="roadmap-feature-dot" style={{ background: info.color }} />
                          {f}
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
