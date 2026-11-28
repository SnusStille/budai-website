"use client";

/**
 * CareTiers — shows three ongoing-service packages (recurring revenue idea)
 * after a project reaches blueprint_ready. This presents retainer/maintenance
 * options in the same chat flow so customers can see the full relationship:
 * not just build → launch, but launch → grow → maintain.
 *
 * Three tiers:
 *   - Essentials (light hosting & support)
 *   - Growth (continuous iteration, A/B testing, analytics reviews)
 *   - Partner (CTO-level ongoing partnership)
 */
import { motion } from "framer-motion";
import { Check, Zap, Shield, Rocket, ArrowRight } from "lucide-react";
import Link from "next/link";

interface Tier {
  id: string;
  nameSv: string;
  nameEn: string;
  priceSv: string;
  priceEn: string;
  taglineSv: string;
  taglineEn: string;
  featuresSv: string[];
  featuresEn: string[];
  accent: string;
  icon: React.ReactNode;
  featured?: boolean;
}

const TIERS: Tier[] = [
  {
    id: "essentials",
    nameSv: "Essentials",
    nameEn: "Essentials",
    priceSv: "2 490 SEK/mån",
    priceEn: "€249 / month",
    taglineSv: "Trygg drift och mindre uppdateringar",
    taglineEn: "Reliable hosting and small updates",
    featuresSv: [
      "Drift, övervakning & backups",
      "Support via mail inom 24h",
      "Mindre ändringar upp till 2h/mån",
      "Säkerhetsuppdateringar",
      "Månadsvis rapport",
    ],
    featuresEn: [
      "Hosting, monitoring & backups",
      "Email support within 24h",
      "Small changes up to 2h/mo",
      "Security updates",
      "Monthly report",
    ],
    accent: "#00e5ff",
    icon: <Shield size={14} aria-hidden />,
  },
  {
    id: "growth",
    nameSv: "Growth",
    nameEn: "Growth",
    priceSv: "7 900 SEK/mån",
    priceEn: "€790 / month",
    taglineSv: "Kontinuerlig förbättring och experiment",
    taglineEn: "Continuous improvement & experiments",
    featuresSv: [
      "Allt i Essentials",
      "8h utveckling per månad",
      "A/B-tester & konverteringsoptimering",
      "Analytics-genomgång varje vecka",
      "Prioriterad support",
      "Kvartalsvis strategigenomgång",
    ],
    featuresEn: [
      "Everything in Essentials",
      "8h development per month",
      "A/B testing & conversion optimization",
      "Weekly analytics review",
      "Priority support",
      "Quarterly strategy review",
    ],
    accent: "#7c5cff",
    icon: <Zap size={14} aria-hidden />,
    featured: true,
  },
  {
    id: "partner",
    nameSv: "Partner",
    nameEn: "Partner",
    priceSv: "Från 19 000 SEK/mån",
    priceEn: "From €1,900 / month",
    taglineSv: "Din tekniska medgrundare",
    taglineEn: "Your technical co-founder",
    featuresSv: [
      "Allt i Growth",
      "20h+ utveckling per månad",
      "CTO-rådgivning & roadmap",
      "Onboarding av nya teammedlemmar",
      "Direkt Slack/Whatsapp-kanal",
      "Proaktiv benchmarking & omvärldsbevakning",
    ],
    featuresEn: [
      "Everything in Growth",
      "20h+ development per month",
      "CTO advisory & roadmap planning",
      "New team member onboarding",
      "Direct Slack/Whatsapp channel",
      "Proactive benchmarking & market watch",
    ],
    accent: "#fbbf24",
    icon: <Rocket size={14} aria-hidden />,
  },
];

export default function CareTiers({ lang }: { lang: "sv" | "en" }) {
  const isSv = lang === "sv";
  const contactPath = isSv ? "/sv/contact" : "/contact";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.36, 1] }}
      className="care-tiers"
    >
      <div className="care-head">
        <h4>{isSv ? "Efter lansering — BudAI Care" : "After launch — BudAI Care"}</h4>
        <p>
          {isSv
            ? "Ett lyckat projekt slutar inte vid lansering. Välj hur du vill att vi fortsätter stötta dig."
            : "A successful project doesn't end at launch. Choose how you want us to keep supporting you."}
        </p>
      </div>

      <div className="care-grid">
        {TIERS.map((tier, i) => (
          <motion.div
            key={tier.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 + i * 0.1, ease: [0.16, 1, 0.36, 1] }}
            className={`care-card ${tier.featured ? "care-featured" : ""}`}
            style={{ ["--accent" as string]: tier.accent }}
          >
            {tier.featured && (
              <div className="care-popular">
                <Zap size={9} aria-hidden />
                {isSv ? "Populärast" : "Most popular"}
              </div>
            )}
            <div className="care-card-head">
              <span className="care-icon">{tier.icon}</span>
              <div>
                <h5>{isSv ? tier.nameSv : tier.nameEn}</h5>
                <p className="care-tagline">{isSv ? tier.taglineSv : tier.taglineEn}</p>
              </div>
            </div>
            <div className="care-price">{isSv ? tier.priceSv : tier.priceEn}</div>
            <ul className="care-features">
              {(isSv ? tier.featuresSv : tier.featuresEn).map((f) => (
                <li key={f}><Check size={11} aria-hidden /> {f}</li>
              ))}
            </ul>
            <Link
              href={`${contactPath}?plan=${tier.id}`}
              className={`care-cta ${tier.featured ? "care-cta-featured" : ""}`}
            >
              {isSv ? "Diskutera detta" : "Discuss this"}
              <ArrowRight size={12} aria-hidden />
            </Link>
          </motion.div>
        ))}
      </div>

      <p className="care-footnote">
        {isSv
          ? "Alla paket är månadsvisa och kan sägas upp med 30 dagars uppsägningstid. Inga bindningstider."
          : "All plans are month-to-month with 30-day notice. No lock-in periods."}
      </p>
    </motion.div>
  );
}
