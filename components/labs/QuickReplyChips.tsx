"use client";

/**
 * QuickReplyChips — click-first reply options for key questions.
 * Appears contextually based on current_step so the user can tap/click
 * instead of typing for common multiple-choice answers (budget, timeline, etc).
 *
 * Budget ranges and timeline options are realistic for Stilledev's market.
 * Clicking a chip sends it as a user message.
 */
import { motion } from "framer-motion";

interface Option {
  labelSv: string;
  labelEn: string;
  value: string;
}

interface Props {
  currentStep: number;
  lang: "sv" | "en";
  onSelect: (text: string) => void;
  messageCount: number;
  budgetKnown?: boolean;
  timelineKnown?: boolean;
}

// Options per step
const STEP_OPTIONS: Record<number, { sv: string; en: string; options: Option[] }> = {
  3: {
    sv: "Vem är din primära användare?",
    en: "Who's your primary user?",
    options: [
      { labelSv: "Småföretagare (B2B)", labelEn: "Small businesses (B2B)", value: "audience_smb" },
      { labelSv: "Privatpersoner (B2C)", labelEn: "Consumers (B2C)", value: "audience_consumers" },
      { labelSv: "Både företag och privat", labelEn: "Both business and consumer", value: "audience_both" },
      { labelSv: "Internt / eget bruk", labelEn: "Internal / own use", value: "audience_internal" },
    ],
  },
  8: {
    sv: "Vilken budget tänker du dig?",
    en: "What budget range fits?",
    options: [
      { labelSv: "Under 25 000 kr", labelEn: "Under €2,500", value: "budget_under_25k" },
      { labelSv: "25 000 – 75 000 kr", labelEn: "€2,500 – €7,500", value: "budget_25_75k" },
      { labelSv: "75 000 – 150 000 kr", labelEn: "€7,500 – €15,000", value: "budget_75_150k" },
      { labelSv: "Över 150 000 kr", labelEn: "Over €15,000", value: "budget_over_150k" },
      { labelSv: "Osäker / vill diskutera", labelEn: "Unsure / want to discuss", value: "budget_unsure" },
    ],
  },
  9: {
    sv: "När vill du lansera?",
    en: "When do you want to launch?",
    options: [
      { labelSv: "Så snart som möjligt", labelEn: "As soon as possible", value: "timeline_asap" },
      { labelSv: "Inom 1–2 månader", labelEn: "Within 1–2 months", value: "timeline_1_2mo" },
      { labelSv: "Inom 3–6 månader", labelEn: "In 3–6 months", value: "timeline_3_6mo" },
      { labelSv: "6+ månader, ingen brådska", labelEn: "6+ months, no rush", value: "timeline_6mo_plus" },
      { labelSv: "Har en fast deadline", labelEn: "Have a hard deadline", value: "timeline_fixed" },
    ],
  },
  10: {
    sv: "Är du den som fattar beslutet?",
    en: "Are you the decision-maker?",
    options: [
      { labelSv: "Ja, jag bestämmer", labelEn: "Yes, I decide", value: "dm_yes" },
      { labelSv: "Jag har en partner/medgrundare", labelEn: "I have a co-founder/partner", value: "dm_partner" },
      { labelSv: "Jag behöver godkännande", labelEn: "I need approval from someone", value: "dm_approval" },
      { labelSv: "Jag utforskar bara åt någon annan", labelEn: "I'm exploring for someone else", value: "dm_exploring" },
    ],
  },
};

const NATURAL_SV: Record<string, string> = {
  audience_smb: "Primärt småföretagare (B2B).",
  audience_consumers: "Privatpersoner (B2C).",
  audience_both: "Både företag och privatpersoner.",
  audience_internal: "Det är internt, för eget bruk.",
  budget_under_25k: "Min budget är under 25 000 kr.",
  budget_25_75k: "Jag tänker mig en budget runt 25-75 000 kr.",
  budget_75_150k: "Budgetmässigt tänker jag 75-150 000 kr.",
  budget_over_150k: "Jag har en budget på över 150 000 kr.",
  budget_unsure: "Jag är inte säker på budgeten än — vill gärna höra vad du tycker är rimligt.",
  timeline_asap: "Jag vill gärna komma igång så snart som möjligt.",
  timeline_1_2mo: "Jag siktar på att lansera inom 1-2 månader.",
  timeline_3_6mo: "Inom 3-6 månader är planen.",
  timeline_6mo_plus: "Ingen brådska — 6 månader eller mer fungerar.",
  timeline_fixed: "Jag har en specifik deadline att förhålla mig till.",
  dm_yes: "Ja, jag är den som fattar beslutet.",
  dm_partner: "Jag har en medgrundare/partner som också är med och bestämmer.",
  dm_approval: "Jag behöver godkännande från någon annan innan vi går vidare.",
  dm_exploring: "Jag utforskar bara möjligheterna åt någon annan just nu.",
};

const NATURAL_EN: Record<string, string> = {
  audience_smb: "My primary users are small businesses (B2B).",
  audience_consumers: "I'm targeting consumers (B2C).",
  audience_both: "Both businesses and consumers.",
  audience_internal: "It's for internal / our own use.",
  budget_under_25k: "My budget is under €2,500.",
  budget_25_75k: "I'm thinking around €2,500–€7,500.",
  budget_75_150k: "Budget-wise I'm looking at €7,500–€15,000.",
  budget_over_150k: "My budget is over €15,000.",
  budget_unsure: "I'm not sure about the budget yet — I'd like your take on what's realistic.",
  timeline_asap: "I'd like to move as soon as possible.",
  timeline_1_2mo: "I'm aiming to launch within 1-2 months.",
  timeline_3_6mo: "Within 3-6 months is the plan.",
  timeline_6mo_plus: "No rush — 6 months or more works.",
  timeline_fixed: "I have a specific hard deadline.",
  dm_yes: "Yes, I'm the decision maker.",
  dm_partner: "I have a co-founder/partner involved in decisions.",
  dm_approval: "I'll need approval from someone else before moving forward.",
  dm_exploring: "I'm just exploring options for someone else right now.",
};

export default function QuickReplyChips({ currentStep, lang, onSelect, messageCount, budgetKnown, timelineKnown }: Props) {
  const isSv = lang === "sv";

  // Don't show if step already answered
  if (currentStep === 8 && budgetKnown) return null;
  if (currentStep === 9 && timelineKnown) return null;

  // Only show chips for steps 3, 8, 9, 10 (natural multiple-choice questions)
  const stepData = STEP_OPTIONS[currentStep];
  if (!stepData) return null;

  // Wait until at least one assistant message has been sent on this step
  if (messageCount < 2) return null;

  const label = isSv ? stepData.sv : stepData.en;
  const naturalMap = isSv ? NATURAL_SV : NATURAL_EN;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.5 }}
      className="qr-chips-wrap"
    >
      <span className="qr-chips-label">{label}</span>
      <div className="qr-chips-row">
        {stepData.options.map((opt, i) => (
          <motion.button
            key={opt.value}
            type="button"
            initial={{ opacity: 0, y: 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.25, delay: 0.6 + i * 0.05, ease: [0.16, 1, 0.36, 1] }}
            className="qr-chip"
            onClick={() => {
              const natural = naturalMap[opt.value] || opt.labelEn;
              onSelect(natural);
            }}
          >
            {isSv ? opt.labelSv : opt.labelEn}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
