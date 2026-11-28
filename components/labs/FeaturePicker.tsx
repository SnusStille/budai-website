"use client";

/**
 * FeaturePicker — interactive "build your own scope" widget.
 *
 * Appears once BudAI has identified key_features AND suggested_features.
 * Users toggle individual features ON/OFF (including AI suggestions they
 * may not have asked for). Each feature has a complexity "weight"; toggling
 * updates a live budget range + timeline estimate.
 *
 * Features are colour-coded:
 *   - Must-haves (from key_features): cyan border
 *   - AI suggestions (from suggested_features): purple border with "BudAI idea" chip
 *   - User-added: gold
 *
 * Output: live budget in SEK/EUR, timeline weeks, feature count.
 * This is a REAL visual building interface, not a mock.
 */
import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Check, Sparkles, Wrench, Wallet, Clock, X, Lightbulb } from "lucide-react";

interface Feature {
  id: string;
  label: string;
  source: "must" | "ai" | "user";
  weight: number; // 1-5, rough person-weeks
}

function estimateWeight(text: string): number {
  const t = text.toLowerCase();
  if (/auth|inlogg|betal|payment|stripe|integration|realtid|real-?time/.test(t)) return 4;
  if (/dashboard|admin|användar|user-?account|analytics|sök|search|notif|push/.test(t)) return 3;
  if (/cms|blogg|kontakt|contact|gallery|karta|map|formulär|form/.test(t)) return 2;
  if (/hero|landning|landing|om oss|about|footer|header|seo/.test(t)) return 1;
  if (/ai|ml|rekommend|recommendation|chatbot|llm|generat/.test(t)) return 5;
  return 2;
}

function featureId(label: string, idx: number, source: string): string {
  return `${source}-${idx}-${label.slice(0, 20).replace(/\s+/g, "-").toLowerCase()}`;
}

function formatMoney(sek: number, isSv: boolean): string {
  if (isSv) {
    if (sek >= 100000) return `${Math.round(sek / 1000)}k SEK`;
    return `${Math.round(sek).toLocaleString("sv-SE")} SEK`;
  }
  const eur = sek / 11.5;
  if (eur >= 10000) return `€${Math.round(eur / 1000)}k`;
  return `€${Math.round(eur).toLocaleString("en-EU")}`;
}

const WEEKLY_RATE = 16000; // SEK per person-week, blended Stilledev rate
const BASE_OVERHEAD_WEEKS = 3; // setup, design, deploy, QA regardless of features

export default function FeaturePicker({
  profile,
  lang,
}: {
  profile: {
    key_features?: string[];
    suggested_features?: string[];
    project_category?: string | null;
  };
  lang: "sv" | "en";
}) {
  const isSv = lang === "sv";
  const musts: Feature[] = useMemo(
    () =>
      (profile.key_features || []).slice(0, 8).map((f, i) => ({
        id: featureId(f, i, "must"),
        label: f,
        source: "must" as const,
        weight: estimateWeight(f),
      })),
    [profile.key_features]
  );
  const suggestions: Feature[] = useMemo(
    () =>
      (profile.suggested_features || []).slice(0, 6).map((f, i) => ({
        id: featureId(f, i, "ai"),
        label: f,
        source: "ai" as const,
        weight: estimateWeight(f),
      })),
    [profile.suggested_features]
  );

  const allFeatures = useMemo(() => [...musts, ...suggestions], [musts, suggestions]);
  const [enabled, setEnabled] = useState<Set<string>>(() => new Set(musts.map((m) => m.id)));
  const [customInput, setCustomInput] = useState("");
  const [customFeatures, setCustomFeatures] = useState<Feature[]>([]);

  // When musts change (AI updates), ensure they're all enabled
  useEffect(() => {
    setEnabled((prev) => {
      const next = new Set(prev);
      musts.forEach((m) => next.add(m.id));
      return next;
    });
  }, [musts]);

  const toggle = (id: string) => {
    setEnabled((prev) => {
      const next = new Set(prev);
      // Don't allow disabling must-haves — they came from the user's own request
      if (musts.some((m) => m.id === id)) return next;
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addCustom = () => {
    const label = customInput.trim();
    if (!label) return;
    const f: Feature = {
      id: `user-${Date.now()}`,
      label,
      source: "user",
      weight: estimateWeight(label),
    };
    setCustomFeatures((prev) => [...prev, f]);
    setEnabled((prev) => new Set(prev).add(f.id));
    setCustomInput("");
  };

  const removeCustom = (id: string) => {
    setCustomFeatures((prev) => prev.filter((f) => f.id !== id));
    setEnabled((prev) => {
      const n = new Set(prev);
      n.delete(id);
      return n;
    });
  };

  const all = useMemo(() => [...allFeatures, ...customFeatures], [allFeatures, customFeatures]);

  const totalWeight = all
    .filter((f) => enabled.has(f.id))
    .reduce((sum, f) => sum + f.weight, 0);
  const devWeeks = Math.max(2, Math.round(totalWeight / 2)); // two devs parallel
  const totalWeeks = BASE_OVERHEAD_WEEKS + devWeeks;
  const budgetSek = totalWeeks * WEEKLY_RATE;
  const budgetLow = Math.round(budgetSek * 0.85);
  const budgetHigh = Math.round(budgetSek * 1.2);

  const enabledCount = all.filter((f) => enabled.has(f.id)).length;

  if (musts.length < 2 && suggestions.length < 1) return null;

  return (
    <div className="feature-picker">
      <div className="fp-head">
        <div className="fp-head-icon">
          <Wrench size={13} aria-hidden />
        </div>
        <div>
          <h4>{isSv ? "Skopeskapare" : "Scope builder"}</h4>
          <p className="fp-sub">
            {isSv
              ? "Lägg till eller ta bort funktioner — budget och tidslinje uppdateras direkt."
              : "Toggle features on and off — budget and timeline update live."}
          </p>
        </div>
      </div>

      <div className="fp-stats">
        <div className="fp-stat">
          <Wallet size={11} aria-hidden />
          <div>
            <span className="fp-stat-label">{isSv ? "Budget" : "Budget"}</span>
            <span className="fp-stat-value">
              {formatMoney(budgetLow, isSv)} – {formatMoney(budgetHigh, isSv)}
            </span>
          </div>
        </div>
        <div className="fp-stat">
          <Clock size={11} aria-hidden />
          <div>
            <span className="fp-stat-label">{isSv ? "Tidslinje" : "Timeline"}</span>
            <span className="fp-stat-value">
              {isSv ? `ca ${totalWeeks} veckor` : `~${totalWeeks} weeks`}
            </span>
          </div>
        </div>
        <div className="fp-stat">
          <Check size={11} aria-hidden />
          <div>
            <span className="fp-stat-label">{isSv ? "Funktioner" : "Features"}</span>
            <span className="fp-stat-value">{enabledCount} / {all.length}</span>
          </div>
        </div>
      </div>

      <div className="fp-list">
        {all.map((f) => {
          const on = enabled.has(f.id);
          const isMust = f.source === "must";
          const isAI = f.source === "ai";
          const isUser = f.source === "user";
          return (
            <motion.button
              key={f.id}
              type="button"
              onClick={() => toggle(f.id)}
              whileHover={{ scale: isMust ? 1 : 1.01 }}
              whileTap={{ scale: isMust ? 1 : 0.98 }}
              className={`fp-chip ${on ? "fp-on" : "fp-off"} ${isMust ? "fp-must" : ""} ${isAI ? "fp-ai" : ""} ${isUser ? "fp-user" : ""}`}
              title={isMust ? (isSv ? "Dina egna krav — kan inte tas bort" : "Your requirements — can't be removed") : ""}
            >
              <span className={`fp-check ${on ? "fp-check-on" : ""}`}>
                {isMust ? <Check size={10} aria-hidden /> : on ? <Check size={10} aria-hidden /> : <Plus size={10} aria-hidden />}
              </span>
              <span className="fp-label">{f.label}</span>
              {isAI && (
                <span className="fp-badge fp-badge-ai" title={isSv ? "BudAI-förslag" : "BudAI suggestion"}>
                  <Sparkles size={9} aria-hidden />
                </span>
              )}
              {isUser && (
                <span
                  className="fp-remove"
                  role="button"
                  tabIndex={0}
                  onClick={(e) => { e.stopPropagation(); removeCustom(f.id); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); removeCustom(f.id); } }}
                  aria-label={isSv ? "Ta bort" : "Remove"}
                >
                  <X size={9} aria-hidden />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="fp-add">
        <input
          type="text"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustom(); } }}
          placeholder={isSv ? "Lägg till en egen funktion…" : "Add your own feature…"}
          className="fp-add-input"
          aria-label={isSv ? "Egen funktion" : "Custom feature"}
        />
        <button type="button" onClick={addCustom} className="fp-add-btn" aria-label={isSv ? "Lägg till" : "Add"}>
          <Lightbulb size={12} aria-hidden />
          <span>{isSv ? "Lägg till" : "Add"}</span>
        </button>
      </div>

      <p className="fp-disclaimer">
        {isSv
          ? "Detta är en förenklad uppskattning baserad på feature-komplexitet — inte en offert. Den faktiska omfattningen preciseras i vårt nästa steg."
          : "This is a simplified estimate based on feature complexity — not a quote. Actual scope is refined in our next step."}
      </p>
    </div>
  );
}
