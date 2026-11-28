"use client";

/**
 * CostCalculator — a playful interactive ballpark estimator that lives on the
 * welcome screen. Visitors drag sliders for complexity, features, and timeline
 * to see a rough price range BEFORE starting a chat. Provides immediate value
 * for the curious and primes them to have a more informed conversation.
 *
 * All numbers are intentionally rough ("cirka" / "approximately") to set
 * realistic expectations without pretending to quote.
 */
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calculator, Info } from "lucide-react";

interface Props {
  lang: "sv" | "en";
}

const COPY = {
  sv: {
    title: "Uppskatta pris",
    subtitle: "Lek med skjutreglagen för att få en ungefärlig prisbild",
    complexity: "Komplexitet",
    complexityLabels: ["Enkel", "Standard", "Avancerad", "Skräddarsydd"],
    features: "Funktioner",
    featuresLabels: ["1–3", "4–7", "8–12", "12+"],
    urgency: "Tidspress",
    urgencyLabels: ["6+ månader", "3–6 månader", "1–3 månader", "<1 månad"],
    range: "Ungefärlig budget",
    disclaimer: "Detta är en grov uppskattning — en korrekt bedömning kräver samtal om era behov.",
    startChat: "Få en ordentlig bedömning →",
    currency: "kr",
    suffix: "k",
  },
  en: {
    title: "Estimate cost",
    subtitle: "Play with the sliders to get a rough price range",
    complexity: "Complexity",
    complexityLabels: ["Simple", "Standard", "Advanced", "Custom"],
    features: "Features",
    featuresLabels: ["1–3", "4–7", "8–12", "12+"],
    urgency: "Urgency",
    urgencyLabels: ["6+ months", "3–6 months", "1–3 months", "<1 month"],
    range: "Approx. budget",
    disclaimer: "This is a rough estimate — a proper assessment requires a conversation about your needs.",
    startChat: "Get a real assessment →",
    currency: "€",
    suffix: "k",
  },
};

// Price model (kSEK): base × complexity × feature multiplier × urgency
// Tuned to Stilledev's typical pricing bands.
const COMPLEXITY_MULT = [0.6, 1, 1.7, 2.8];
const FEATURES_MULT = [0.7, 1, 1.5, 2.3];
const URGENCY_MULT = [0.9, 1, 1.25, 1.7];
const BASE = 45; // kSEK baseline
const EUR_RATE = 0.09; // ~1 EUR ≈ 11 SEK (approximate)

export default function CostCalculator({ lang }: Props) {
  const t = COPY[lang];
  const [complexity, setComplexity] = useState(1);
  const [features, setFeatures] = useState(1);
  const [urgency, setUrgency] = useState(1);
  const [open, setOpen] = useState(false);

  const { min, max } = useMemo(() => {
    const mid = BASE * COMPLEXITY_MULT[complexity] * FEATURES_MULT[features] * URGENCY_MULT[urgency];
    // Show a ±30% range for honesty
    const lo = Math.round(mid * 0.7);
    const hi = Math.round(mid * 1.3);
    if (lang === "en") {
      return {
        min: Math.round(lo * EUR_RATE),
        max: Math.round(hi * EUR_RATE),
      };
    }
    return { min: lo, max: hi };
  }, [complexity, features, urgency, lang]);

  return (
    <div className="cost-calc-wrap">
      <button
        type="button"
        className="cost-calc-toggle"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
      >
        <Calculator size={14} aria-hidden />
        <span>{t.title}</span>
        <span className="cost-calc-toggle-preview">{t.currency}{min}{t.suffix}–{max}{t.suffix}</span>
      </button>

      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.36, 1] }}
          className="cost-calc-body"
        >
          <p className="cost-calc-subtitle">{t.subtitle}</p>

          <Slider
            label={t.complexity}
            value={complexity}
            onChange={setComplexity}
            labels={t.complexityLabels}
          />
          <Slider
            label={t.features}
            value={features}
            onChange={setFeatures}
            labels={t.featuresLabels}
          />
          <Slider
            label={t.urgency}
            value={urgency}
            onChange={setUrgency}
            labels={t.urgencyLabels}
          />

          <div className="cost-calc-result">
            <span className="cost-calc-result-label">{t.range}</span>
            <motion.span
              key={`${min}-${max}`}
              initial={{ opacity: 0.5, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="cost-calc-result-value"
            >
              {t.currency}{min}{t.suffix} – {t.currency}{max}{t.suffix}
            </motion.span>
          </div>

          <div className="cost-calc-disclaimer">
            <Info size={11} aria-hidden />
            <span>{t.disclaimer}</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function Slider({
  label, value, onChange, labels,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  labels: string[];
}) {
  return (
    <div className="cost-calc-slider">
      <div className="cost-calc-slider-head">
        <span className="cost-calc-slider-label">{label}</span>
        <span className="cost-calc-slider-value">{labels[value]}</span>
      </div>
      <input
        type="range"
        min={0}
        max={labels.length - 1}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="cost-calc-range"
      />
      <div className="cost-calc-slider-ticks">
        {labels.map((l, i) => (
          <button
            key={i}
            type="button"
            className={`cost-calc-tick ${i === value ? "active" : ""}`}
            onClick={() => onChange(i)}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
