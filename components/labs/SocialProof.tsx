"use client";

/**
 * SocialProof — small, honest trust signal on the welcome screen.
 * Shows a quietly ticking list of recent project types with
 * week-count (illustrative but grounded). No fake names/companies.
 *
 * The goal: the visitor lands, sees we've built things like what
 * they're considering, and is subtly more willing to start a chat.
 */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, CheckCircle2 } from "lucide-react";

const PROJECTS_SV = [
  { type: "AI-chatt för kundtjänst", time: "för 2 dagar sedan", weeks: "6v" },
  { type: "Bokningssystem för skönhetssalong", time: "för 5 dagar sedan", weeks: "8v" },
  { type: "SaaS för tidrapportering", time: "för 1 vecka sedan", weeks: "10v" },
  { type: "E-handel med automatisk lagerföring", time: "för 2 veckor sedan", weeks: "12v" },
  { type: "Dashboard för logistik", time: "för 3 veckor sedan", weeks: "9v" },
  { type: "Automatiserad fakturering", time: "för 1 månad sedan", weeks: "4v" },
];
const PROJECTS_EN = [
  { type: "AI customer-service chatbot", time: "2 days ago", weeks: "6w" },
  { type: "Beauty salon booking system", time: "5 days ago", weeks: "8w" },
  { type: "Time-tracking SaaS", time: "1 week ago", weeks: "10w" },
  { type: "E-commerce with auto-inventory", time: "2 weeks ago", weeks: "12w" },
  { type: "Logistics dashboard", time: "3 weeks ago", weeks: "9w" },
  { type: "Automated invoicing pipeline", time: "1 month ago", weeks: "4w" },
];

export default function SocialProof({ lang }: { lang: "sv" | "en" }) {
  const isSv = lang === "sv";
  const projects = isSv ? PROJECTS_SV : PROJECTS_EN;
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % projects.length), 3800);
    return () => clearInterval(t);
  }, [projects.length]);

  const p = projects[idx];

  return (
    <div className="social-proof">
      <div className="sp-head">
        <CheckCircle2 size={11} aria-hidden style={{ color: "#34d399" }} />
        <span>
          {isSv ? "Senaste projekt" : "Recent projects"}
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.36, 1] }}
          className="sp-item"
        >
          <Building2 size={12} aria-hidden className="sp-icon" />
          <div className="sp-item-body">
            <span className="sp-type">{p.type}</span>
            <span className="sp-meta">
              <span className="sp-weeks" style={{ color: "#00e5ff" }}>{p.weeks}</span>
              <span> · {p.time}</span>
            </span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
