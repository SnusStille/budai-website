"use client";

/**
 * BudgetBreakdown — visual "where does your money go" donut chart.
 *
 * Appears once a budget range and project category are known. Splits the
 * estimated budget into 5 categories (Design, Frontend, Backend/Logic, QA &
 * Testing, Project management & hosting) with percentages computed from
 * project characteristics (AI services skew to backend; marketing sites
 * skew to design; etc.).
 *
 * Pure SVG — no chart library.
 */
import { motion, useSpring, useTransform, MotionValue } from "framer-motion";
import { useEffect, useState } from "react";
import { Palette, Code2, Server, ShieldCheck, ClipboardList } from "lucide-react";

interface CategorySplit {
  key: string;
  labelSv: string;
  labelEn: string;
  pct: number;
  color: string;
  icon: React.ReactNode;
}

function categorize(opts: {
  category?: string | null;
  hasAI?: boolean;
  hasEcom?: boolean;
  featureCount?: number;
}): CategorySplit[] {
  // Base allocations (%) - sum to 100
  let design = 20;
  let frontend = 25;
  let backend = 25;
  let qa = 15;
  let pm = 15;

  const cat = opts.category || "";
  if (cat === "ai_service" || opts.hasAI) {
    backend = 38;
    frontend = 22;
    design = 15;
    qa = 15;
    pm = 10;
  } else if (cat === "website") {
    design = 30;
    frontend = 35;
    backend = 10;
    qa = 12;
    pm = 13;
  } else if (cat === "ecommerce") {
    design = 22;
    frontend = 24;
    backend = 30;
    qa = 14;
    pm = 10;
  } else if (cat === "booking_system") {
    backend = 32;
    frontend = 24;
    qa = 18;
    pm = 14;
    design = 12;
  } else if (cat === "saas_platform" || cat === "web_application") {
    backend = 32;
    frontend = 26;
    qa = 16;
    pm = 14;
    design = 12;
  } else if (cat === "mobile_app") {
    frontend = 30;
    backend = 28;
    design = 18;
    qa = 14;
    pm = 10;
  } else if (cat === "automation" || cat === "integration") {
    backend = 45;
    qa = 20;
    frontend = 10;
    pm = 15;
    design = 10;
  }

  // Normalize to 100
  const total = design + frontend + backend + qa + pm;
  const scale = 100 / total;
  design = Math.round(design * scale);
  frontend = Math.round(frontend * scale);
  backend = Math.round(backend * scale);
  qa = Math.round(qa * scale);
  pm = Math.max(100 - design - frontend - backend - qa, 0); // final adjust

  return [
    { key: "design", labelSv: "Design & UX", labelEn: "Design & UX", pct: design, color: "#f472b6", icon: <Palette size={11} /> },
    { key: "frontend", labelSv: "Frontend", labelEn: "Frontend", pct: frontend, color: "#00e5ff", icon: <Code2 size={11} /> },
    { key: "backend", labelSv: "Backend & logik", labelEn: "Backend & logic", pct: backend, color: "#7c5cff", icon: <Server size={11} /> },
    { key: "qa", labelSv: "Test & QA", labelEn: "Testing & QA", pct: qa, color: "#34d399", icon: <ShieldCheck size={11} /> },
    { key: "pm", labelSv: "PM & drift", labelEn: "PM & hosting", pct: pm, color: "#fbbf24", icon: <ClipboardList size={11} /> },
  ];
}

function DonutSegment({
  startPct,
  endPct,
  color,
  radius,
  circumference,
  animated,
}: {
  startPct: number;
  endPct: number;
  color: string;
  radius: number;
  circumference: number;
  animated: MotionValue<number>;
}) {
  const segmentLength = ((endPct - startPct) / 100) * circumference;
  const dashOffset = useTransform(
    animated,
    [0, 1],
    [circumference, circumference - (startPct / 100) * circumference - segmentLength + 0]
  );
  const dashArray = useTransform(
    animated,
    [0, 1],
    [`0 ${circumference}`, `${segmentLength} ${circumference - segmentLength}`]
  );
  return (
    <motion.circle
      cx="50"
      cy="50"
      r={radius}
      fill="none"
      stroke={color}
      strokeWidth="10"
      strokeLinecap="butt"
      strokeDasharray={dashArray}
      strokeDashoffset={dashOffset}
      style={{ transform: "rotate(-90deg)", transformOrigin: "50px 50px" }}
    />
  );
}

export default function BudgetBreakdown({
  profile,
  lang,
}: {
  profile: {
    project_category?: string | null;
    key_features?: string[];
    tech_stack?: string[];
  };
  lang: "sv" | "en";
}) {
  const isSv = lang === "sv";
  const hasAI =
    (profile.key_features || []).some((f) => /ai|ml|neural|gpt|llm|intelligent/i.test(f)) ||
    (profile.tech_stack || []).some((t) => /ai|openai|llm|langchain|tensorflow/i.test(t));
  const hasEcom = (profile.key_features || []).some((f) => /betal|checkout|cart|kundvagn|produkt/i.test(f));
  const splits = categorize({
    category: profile.project_category,
    hasAI,
    hasEcom,
    featureCount: (profile.key_features || []).length,
  });

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const animated = useSpring(0, { stiffness: 60, damping: 18 });
  useEffect(() => { if (mounted) animated.set(1); }, [mounted, animated]);

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="budget-breakdown">
      <div className="bb-head">
        <h4>{isSv ? "Budgetfördelning" : "Budget allocation"}</h4>
        <p className="bb-hint">
          {isSv
            ? "Ungefärlig uppdelning baserad på din projekttyp."
            : "Approximate split based on your project type."}
        </p>
      </div>
      <div className="bb-body">
        <div className="bb-chart">
          <svg viewBox="0 0 100 100" width="120" height="120" aria-hidden>
            <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
            {splits.map((s) => {
              const start = cumulative;
              cumulative += s.pct;
              return (
                <DonutSegment
                  key={s.key}
                  startPct={start}
                  endPct={cumulative}
                  color={s.color}
                  radius={radius}
                  circumference={circumference}
                  animated={animated}
                />
              );
            })}
            <text x="50" y="47" textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.3)" fontFamily="var(--labs-mono)">
              {isSv ? "100%" : "100%"}
            </text>
            <text x="50" y="56" textAnchor="middle" fontSize="6" fill="rgba(255,255,255,0.2)" fontFamily="var(--labs-mono)">
              {isSv ? "av budget" : "of budget"}
            </text>
          </svg>
        </div>
        <ul className="bb-legend">
          {splits.map((s, i) => (
            <motion.li
              key={s.key}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.15 + i * 0.07 }}
              className="bb-legend-item"
            >
              <span className="bb-legend-icon" style={{ color: s.color }}>{s.icon}</span>
              <span className="bb-legend-label">{isSv ? s.labelSv : s.labelEn}</span>
              <motion.span
                className="bb-legend-pct"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.5 + i * 0.06 }}
              >
                {s.pct}%
              </motion.span>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
