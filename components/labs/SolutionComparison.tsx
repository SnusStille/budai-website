"use client";

/**
 * SolutionComparison — renders 2-3 alternative approaches as side-by-side cards
 * with pros/cons, cost, timeline, and a "recommended" badge. Helps customers
 * actually choose between real options rather than just hearing prose.
 */
import { motion } from "framer-motion";
import { Check, X, Star, Clock, Wallet } from "lucide-react";

interface Option {
  name?: string;
  tagline?: string;
  approach?: string;
  pros?: string[];
  cons?: string[];
  budget_range?: { min?: number | null; max?: number | null; currency?: string } | null;
  timeline_weeks?: { min?: number | null; max?: number | null } | null;
  best_for?: string;
  is_recommended?: boolean;
}

function fmtMoney(min?: number | null, max?: number | null, currency?: string): string {
  const sym = currency === "EUR" ? "€" : currency === "USD" ? "$" : "";
  const suffix = currency === "SEK" || !currency ? " kr" : "";
  const kFmt = (n: number) => {
    if (n >= 100000) return `${sym}${Math.round(n/1000)}k${suffix}`;
    return `${sym}${Math.round(n).toLocaleString()}${suffix}`;
  };
  if (min && max) return `${kFmt(min)}–${kFmt(max)}`;
  if (min) return `${kFmt(min)}+`;
  if (max) return `upp till ${kFmt(max)}`;
  return "";
}

function fmtWeeks(min?: number | null, max?: number | null): string {
  if (min && max) return `${min}–${max} v`;
  if (min) return `${min}+ v`;
  if (max) return `~${max} v`;
  return "";
}

export default function SolutionComparison({
  options,
  lang,
}: {
  options: Option[];
  lang: "sv" | "en";
}) {
  if (!options || options.length < 2) return null;
  const isSv = lang === "sv";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.36, 1] }}
      className="sol-compare"
    >
      <div className="sol-compare-head">
        <Star size={13} aria-hidden />
        <span>{isSv ? "Möjliga lösningar" : "Possible approaches"}</span>
      </div>

      <div className="sol-compare-grid" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
        {options.map((opt, i) => {
          const pros = (opt.pros || []).slice(0, 4);
          const cons = (opt.cons || []).slice(0, 4);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.15 + i * 0.1, ease: [0.16, 1, 0.36, 1] }}
              className={`sol-card ${opt.is_recommended ? "sol-card-recommended" : ""}`}
            >
              {opt.is_recommended && (
                <div className="sol-recommended-badge">
                  <Star size={10} aria-hidden />
                  <span>{isSv ? "Rekommenderas" : "Recommended"}</span>
                </div>
              )}
              <div className="sol-card-head">
                <h4 className="sol-card-title">{opt.name || `Option ${i+1}`}</h4>
                {opt.tagline && <p className="sol-card-tagline">{opt.tagline}</p>}
              </div>

              {(opt.budget_range?.min || opt.budget_range?.max || opt.timeline_weeks?.min || opt.timeline_weeks?.max) && (
                <div className="sol-card-stats">
                  {(opt.budget_range?.min || opt.budget_range?.max) && (
                    <div className="sol-stat">
                      <Wallet size={10} aria-hidden />
                      <span>{fmtMoney(opt.budget_range?.min, opt.budget_range?.max, opt.budget_range?.currency)}</span>
                    </div>
                  )}
                  {(opt.timeline_weeks?.min || opt.timeline_weeks?.max) && (
                    <div className="sol-stat">
                      <Clock size={10} aria-hidden />
                      <span>{fmtWeeks(opt.timeline_weeks?.min, opt.timeline_weeks?.max)}</span>
                    </div>
                  )}
                </div>
              )}

              {opt.approach && <p className="sol-card-approach">{opt.approach}</p>}

              {pros.length > 0 && (
                <ul className="sol-list sol-list-pros">
                  {pros.map((p, j) => (
                    <li key={`p-${j}`}><Check size={11} aria-hidden /> {p}</li>
                  ))}
                </ul>
              )}
              {cons.length > 0 && (
                <ul className="sol-list sol-list-cons">
                  {cons.map((c, j) => (
                    <li key={`c-${j}`}><X size={11} aria-hidden /> {c}</li>
                  ))}
                </ul>
              )}

              {opt.best_for && (
                <div className="sol-best-for">
                  <strong>{isSv ? "Passar bäst: " : "Best for: "}</strong>{opt.best_for}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
