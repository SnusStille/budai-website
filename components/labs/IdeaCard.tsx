"use client";

/**
 * IdeaCard — a polished, shareable "project card" that appears at blueprint_ready
 * stage. Designed to look like something you'd screenshot and send to a
 * colleague or founder-friend. Shows title, vision, key features, budget,
 * timeline and recommended MVP in a clean, visual layout.
 */
import { motion } from "framer-motion";
import { Sparkles, Target, Wallet, Calendar, Layers } from "lucide-react";

interface Profile {
  project_title?: string | null;
  executive_summary?: string | null;
  vision?: string | null;
  recommended_mvp?: string | null;
  key_features?: string[];
  budget?: string | null;
  timeline?: string | null;
  project_category?: string | null;
}

const CATEGORY_LABELS_SV: Record<string, string> = {
  website: "Webbplats", web_application: "Webbapplikation", mobile_app: "Mobilapp",
  ai_service: "AI-tjänst", automation: "Automation", ecommerce: "E-handel",
  booking_system: "Bokningssystem", saas_platform: "SaaS", game_development: "Spel",
  roblox: "Roblox", fivem: "FiveM", integration: "Integration", consulting: "Konsult",
};
const CATEGORY_LABELS_EN: Record<string, string> = {
  website: "Website", web_application: "Web application", mobile_app: "Mobile app",
  ai_service: "AI service", automation: "Automation", ecommerce: "E-commerce",
  booking_system: "Booking system", saas_platform: "SaaS", game_development: "Game",
  roblox: "Roblox", fivem: "FiveM", integration: "Integration", consulting: "Consulting",
};

export default function IdeaCard({
  profile,
  lang,
}: {
  profile: Profile;
  lang: "sv" | "en";
}) {
  const isSv = lang === "en" ? false : true;
  const title = profile.project_title || (isSv ? "Er projektidé" : "Your project idea");
  const summary = profile.executive_summary || profile.vision;
  const features = (profile.key_features || []).slice(0, 5);
  const catLabel = profile.project_category
    ? (isSv ? CATEGORY_LABELS_SV : CATEGORY_LABELS_EN)[profile.project_category] || profile.project_category
    : null;

  if (!summary && features.length === 0 && !profile.recommended_mvp) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.36, 1] }}
      className="idea-card"
    >
      <div className="idea-card-accent" aria-hidden>
        <div className="idea-card-accent-inner" />
      </div>

      <div className="idea-card-inner">
        <div className="idea-card-head">
          <div className="idea-card-mark">
            <Sparkles size={14} aria-hidden />
          </div>
          <div>
            <div className="idea-card-eyebrow">
              {isSv ? "Projektblad" : "Project brief"}
              {catLabel && <span className="idea-card-cat">{catLabel}</span>}
            </div>
            <h3 className="idea-card-title">{title}</h3>
          </div>
        </div>

        {summary && (
          <div className="idea-card-section">
            <p className="idea-card-summary">{summary}</p>
          </div>
        )}

        <div className="idea-card-meta-grid">
          {profile.budget && (
            <div className="idea-card-meta">
              <Wallet size={12} aria-hidden />
              <div>
                <span className="idea-card-meta-label">{isSv ? "Budget" : "Budget"}</span>
                <span className="idea-card-meta-value">{profile.budget}</span>
              </div>
            </div>
          )}
          {profile.timeline && (
            <div className="idea-card-meta">
              <Calendar size={12} aria-hidden />
              <div>
                <span className="idea-card-meta-label">{isSv ? "Tidsplan" : "Timeline"}</span>
                <span className="idea-card-meta-value">{profile.timeline}</span>
              </div>
            </div>
          )}
        </div>

        {features.length > 0 && (
          <div className="idea-card-section">
            <div className="idea-card-section-head">
              <Layers size={11} aria-hidden />
              <span>{isSv ? "Nyckelfunktioner" : "Key features"}</span>
            </div>
            <ul className="idea-card-features">
              {features.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
        )}

        {profile.recommended_mvp && (
          <div className="idea-card-mvp">
            <Target size={12} aria-hidden />
            <div>
              <span className="idea-card-mvp-label">{isSv ? "Rekommenderad MVP" : "Recommended MVP"}</span>
              <p>{profile.recommended_mvp}</p>
            </div>
          </div>
        )}

        <div className="idea-card-footer">
          <span className="idea-card-brand">Stilledev Labs</span>
          <span className="idea-card-stamp">{isSv ? "Koncept · BudAI" : "Concept · BudAI"}</span>
        </div>
      </div>
    </motion.div>
  );
}
