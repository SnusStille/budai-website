"use client";

/**
 * ROICalculator — interactive return-on-investment estimator.
 *
 * Appears on the welcome screen next to CostCalculator. Lets curious
 * visitors estimate how quickly a digital investment pays itself back:
 *   1. Hours saved per week (slider)
 *   2. Hourly cost of the people doing the work (slider, SEK)
 *   3. One-time implementation cost (slider, matches cost-calc band)
 *
 * Output: weeks to payback, annual savings, 3-year ROI multiple.
 * Honest disclaimer that real ROI depends on adoption, maintenance etc.
 */
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { TrendingUp, Clock, Users, Wallet, ChevronDown, ChevronUp } from "lucide-react";

const fmt = (n: number, isSv: boolean) => {
  if (n >= 1_000_000) return (isSv ? "" : "") + (n / 1_000_000).toFixed(1) + (isSv ? " MSEK" : "M€");
  if (n >= 10_000) return Math.round(n / 1000) + (isSv ? " kSEK" : "k€");
  return Math.round(n).toLocaleString(isSv ? "sv-SE" : "en-SE") + (isSv ? " SEK" : "€");
};

export default function ROICalculator({ lang }: { lang: "sv" | "en" }) {
  const isSv = lang === "sv";
  const [open, setOpen] = useState(false);
  const [hoursPerWeek, setHoursPerWeek] = useState(8);
  const [hourlyCost, setHourlyCost] = useState(550);
  const [implementationCost, setImplementationCost] = useState(120000);

  const weeklySavingSek = hoursPerWeek * hourlyCost;
  const annualSavingSek = weeklySavingSek * 48; // 48 working weeks
  const weeksToPayback = implementationCost / weeklySavingSek;
  const threeYearGainSek = annualSavingSek * 3 - implementationCost;
  const roiMultiple = annualSavingSek > 0 ? implementationCost / annualSavingSek : 99;
  const paybackMonths = weeksToPayback / 4.33;

  const tick = (setter: (v: number) => void, current: number, step: number, min: number, max: number) => {
    setter(Math.max(min, Math.min(max, current + step)));
  };

  const paybackLabel =
    paybackMonths < 3 ? { color: "#34d399", tone: isSv ? "Mycket snabb" : "Very fast" }
    : paybackMonths < 6 ? { color: "#00e5ff", tone: isSv ? "Snabb" : "Fast" }
    : paybackMonths < 12 ? { color: "#7c5cff", tone: isSv ? "Normal" : "Reasonable" }
    : paybackMonths < 24 ? { color: "#fbbf24", tone: isSv ? "Långsammare" : "Slower" }
    : { color: "#f87171", tone: isSv ? "Ifrågasätt" : "Question" };

  return (
    <div className={`roi-calc ${open ? "roi-open" : ""}`}>
      <button
        type="button"
        className="roi-head"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="roi-head-icon"><TrendingUp size={13} aria-hidden /></span>
        <span className="roi-head-text">
          <strong>{isSv ? "ROI-kalkyl" : "ROI calculator"}</strong>
          <em>
            {isSv
              ? `När har investeringen tjänat sig själv? ~${Math.round(paybackMonths)} mån`
              : `When does the investment pay back? ~${Math.round(paybackMonths)} mo`}
          </em>
        </span>
        {open ? <ChevronUp size={14} aria-hidden /> : <ChevronDown size={14} aria-hidden />}
      </button>

      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.3 }}
          className="roi-body"
        >
          <p className="roi-intro">
            {isSv
              ? "Räkna ut när automatisering eller ett nytt system betalar sig själv i sparad tid."
              : "Estimate when automation or a new system pays itself back in saved time."}
          </p>

          <div className="roi-slider-group">
            <div className="roi-slider-row">
              <label>
                <Clock size={11} aria-hidden />
                {isSv ? "Timmar sparade / vecka" : "Hours saved / week"}
              </label>
              <span className="roi-val">{hoursPerWeek}h</span>
            </div>
            <input
              type="range" min={1} max={40} step={1} value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(Number(e.target.value))}
              className="roi-range"
            />
            <div className="roi-ticks">
              {[1, 5, 10, 20, 40].map((t) => (
                <button type="button" key={t} className="roi-tick" onClick={() => setHoursPerWeek(t)}>{t}h</button>
              ))}
            </div>
          </div>

          <div className="roi-slider-group">
            <div className="roi-slider-row">
              <label>
                <Users size={11} aria-hidden />
                {isSv ? "Timkostnad personal" : "Hourly staff cost"}
              </label>
              <span className="roi-val">{hourlyCost} {isSv ? "SEK/h" : "SEK/h"}</span>
            </div>
            <input
              type="range" min={250} max={1500} step={50} value={hourlyCost}
              onChange={(e) => setHourlyCost(Number(e.target.value))}
              className="roi-range"
            />
            <div className="roi-ticks">
              {[250, 500, 800, 1200, 1500].map((t) => (
                <button type="button" key={t} className="roi-tick" onClick={() => setHourlyCost(t)}>{t}</button>
              ))}
            </div>
          </div>

          <div className="roi-slider-group">
            <div className="roi-slider-row">
              <label>
                <Wallet size={11} aria-hidden />
                {isSv ? "Investeringskostnad" : "Implementation cost"}
              </label>
              <span className="roi-val">{fmt(implementationCost, true)}</span>
            </div>
            <input
              type="range" min={30000} max={800000} step={10000} value={implementationCost}
              onChange={(e) => setImplementationCost(Number(e.target.value))}
              className="roi-range"
            />
            <div className="roi-ticks">
              {[30, 80, 150, 400, 800].map((t) => (
                <button type="button" key={t} className="roi-tick" onClick={() => setImplementationCost(t * 1000)}>{t}k</button>
              ))}
            </div>
          </div>

          <div className="roi-results">
            <div className="roi-result-card" style={{ borderColor: `${paybackLabel.color}33` }}>
              <span className="roi-result-label" style={{ color: paybackLabel.color }}>{paybackLabel.tone}</span>
              <span className="roi-result-value" style={{ color: paybackLabel.color }}>
                {paybackMonths < 1 ? `< ${isSv ? "1 mån" : "1 mo"}` : `${Math.round(paybackMonths)} ${isSv ? "mån" : "mo"}`}
              </span>
              <span className="roi-result-hint">{isSv ? "Återbetalningstid" : "Payback period"}</span>
            </div>
            <div className="roi-result-card">
              <span className="roi-result-label">{isSv ? "Årlig besparing" : "Annual savings"}</span>
              <span className="roi-result-value">{fmt(annualSavingSek, isSv)}</span>
              <span className="roi-result-hint">{fmt(weeklySavingSek, isSv)}/vecka</span>
            </div>
            <div className="roi-result-card">
              <span className="roi-result-label">{isSv ? "3-årig vinst" : "3-year gain"}</span>
              <span className="roi-result-value" style={{ color: "#34d399" }}>{fmt(threeYearGainSek, isSv)}</span>
              <span className="roi-result-hint">{isSv ? "Efter investering" : "After investment"}</span>
            </div>
          </div>

          <p className="roi-disclaimer">
            {isSv
              ? "Förenklad kalkyl — verklig ROI beror på införande, användning och underhåll. Använd som riktmärke."
              : "Simplified model — real ROI depends on adoption, usage and maintenance. Use as a starting point."}
          </p>
        </motion.div>
      )}
    </div>
  );
}
