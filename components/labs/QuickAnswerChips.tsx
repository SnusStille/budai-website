"use client";

/**
 * QuickAnswerChips — contextual tappable chips that appear when BudAI asks a
 * specific question (budget, timeline, platform preference). The user can tap
 * a chip instead of typing. Shows only when relevant and disappears after
 * being used or when the relevant info is known.
 */
import { motion } from "framer-motion";
import { Wallet, Clock, Layout, Users } from "lucide-react";

type Kind = "budget" | "timeline" | "platform" | "audience";

interface Option {
  labelSv: string;
  labelEn: string;
  promptSv: string;
  promptEn: string;
}

const OPTIONS: Record<Kind, Option[]> = {
  budget: [
    { labelSv: "10–25k kr", labelEn: "€1–2.5k", promptSv: "Min budget ligger runt 10–25 000 kr för en första version.", promptEn: "My budget is around €1,000–2,500 for an initial version." },
    { labelSv: "25–50k kr", labelEn: "€2.5–5k", promptSv: "Jag har budget runt 25–50 000 kr.", promptEn: "My budget is around €2,500–5,000." },
    { labelSv: "50–100k kr", labelEn: "€5–10k", promptSv: "Budgeten är 50–100 000 kr.", promptEn: "The budget is €5,000–10,000." },
    { labelSv: "100k+ kr", labelEn: "€10k+", promptSv: "Jag har en budget på över 100 000 kr och vill ha något riktigt bra.", promptEn: "I have a budget over €10,000 and want something really solid." },
    { labelSv: "Osäker", labelEn: "Not sure", promptSv: "Jag är inte säker på budget än — vad är rimligt?", promptEn: "I'm not sure about budget yet — what's realistic?" },
  ],
  timeline: [
    { labelSv: "1–2 månader", labelEn: "1–2 months", promptSv: "Jag vill gärna lansera inom 1–2 månader.", promptEn: "I'd like to launch within 1–2 months." },
    { labelSv: "2–4 månader", labelEn: "2–4 months", promptSv: "Inom 2–4 månader är rimligt.", promptEn: "Within 2–4 months is reasonable." },
    { labelSv: "4–6 månader", labelEn: "4–6 months", promptSv: "Jag har tid, 4–6 månader fungerar.", promptEn: "I have time — 4–6 months works." },
    { labelSv: "Snarast", labelEn: "ASAP", promptSv: "Ju snabbare desto bättre, har bråttom.", promptEn: "The sooner the better, I'm in a rush." },
    { labelSv: "Ingen stress", labelEn: "No rush", promptSv: "Ingen stress, kvalitet går före hastighet.", promptEn: "No rush — quality before speed." },
  ],
  platform: [
    { labelSv: "Webbplats först", labelEn: "Website first", promptSv: "Jag tänker mig en responsiv webbplats först.", promptEn: "I'm thinking responsive website first." },
    { labelSv: "Webbapp", labelEn: "Web app", promptSv: "En webbapp som fungerar i webbläsaren.", promptEn: "A web app that works in the browser." },
    { labelSv: "Mobilapp (iOS/Android)", labelEn: "Mobile app", promptSv: "En native mobilapp för iOS och Android.", promptEn: "A native mobile app for iOS and Android." },
    { labelSv: "Börja med MVP", labelEn: "MVP to start", promptSv: "Börja med en enkel MVP på webben, bygg ut efter hand.", promptEn: "Start with a simple web MVP, expand iteratively." },
  ],
  audience: [
    { labelSv: "Privatkunder B2C", labelEn: "Consumers B2C", promptSv: "Målgruppen är främst privatpersoner (B2C).", promptEn: "The target audience is mainly consumers (B2C)." },
    { labelSv: "Företag B2B", labelEn: "Businesses B2B", promptSv: "Det är främst för andra företag (B2B).", promptEn: "It's mainly for other businesses (B2B)." },
    { labelSv: "Både B2C och B2B", labelEn: "Both B2C + B2B", promptSv: "Både privatpersoner och företag.", promptEn: "Both consumers and businesses." },
    { labelSv: "Intern användning", labelEn: "Internal use", promptSv: "Ett internt verktyg för vårt team.", promptEn: "An internal tool for our team." },
  ],
};

const META_SV: Record<Kind, { label: string; hint: string; icon: typeof Wallet }> = {
  budget: { label: "Budget", hint: "Välj en uppskattning eller skriv eget", icon: Wallet },
  timeline: { label: "Tidsplan", hint: "När vill du lansera?", icon: Clock },
  platform: { label: "Plattform", hint: "Vad tänker du dig?", icon: Layout },
  audience: { label: "Målgrupp", hint: "Vem är det för?", icon: Users },
};
const META_EN: Record<Kind, { label: string; hint: string; icon: typeof Wallet }> = {
  budget: { label: "Budget", hint: "Pick a range or type your own", icon: Wallet },
  timeline: { label: "Timeline", hint: "When do you want to launch?", icon: Clock },
  platform: { label: "Platform", hint: "What are you thinking?", icon: Layout },
  audience: { label: "Audience", hint: "Who's it for?", icon: Users },
};

interface Props {
  kind: Kind;
  lang: "sv" | "en";
  onPick: (text: string) => void;
}

export default function QuickAnswerChips({ kind, lang, onPick }: Props) {
  const opts = OPTIONS[kind];
  const meta = lang === "sv" ? META_SV[kind] : META_EN[kind];
  const Icon = meta.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.36, 1] }}
      className="qa-chips-wrap"
    >
      <div className="qa-chips-head">
        <Icon size={11} aria-hidden />
        <span className="qa-chips-label">{meta.label}</span>
        <span className="qa-chips-hint">— {meta.hint}</span>
      </div>
      <div className="qa-chips-row">
        {opts.map((o, i) => (
          <motion.button
            key={o.labelEn}
            type="button"
            initial={{ opacity: 0, y: 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.25, delay: 0.1 + i * 0.05, ease: [0.16, 1, 0.36, 1] }}
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
            whileTap={{ scale: 0.96 }}
            className="qa-chip"
            onClick={() => onPick(lang === "sv" ? o.promptSv : o.promptEn)}
          >
            {lang === "sv" ? o.labelSv : o.labelEn}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
