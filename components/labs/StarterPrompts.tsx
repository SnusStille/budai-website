"use client";

/**
 * StarterPrompts — four elegant example-prompt cards on the welcome screen.
 * Each card has an icon, a headline, and an example opener. Clicking one
 * immediately sends it as the first user message.
 */
import { motion } from "framer-motion";
import {
  ShoppingBag, Calendar, Globe, Rocket, Sparkles,
  type LucideIcon,
} from "lucide-react";

interface Starter {
  icon: LucideIcon;
  eyebrowSv: string;
  eyebrowEn: string;
  titleSv: string;
  titleEn: string;
  promptSv: string;
  promptEn: string;
  accent: string; // css gradient color stops
}

const STARTERS: Starter[] = [
  {
    icon: ShoppingBag,
    eyebrowSv: "E-handel",
    eyebrowEn: "E-commerce",
    titleSv: "Jag vill bygga en nätbutik",
    titleEn: "I want to build an online store",
    promptSv: "Jag har en idé om en nätbutik för specialprodukter. Kan du hjälpa mig förstå vad jag behöver bygga, vad det kan kosta och hur lång tid det tar?",
    promptEn: "I have an idea for an online store for specialty products. Can you help me understand what I need to build, what it might cost, and how long it could take?",
    accent: "from-cyan-400/30 to-blue-500/20",
  },
  {
    icon: Calendar,
    eyebrowSv: "Bokning",
    eyebrowEn: "Booking",
    titleSv: "Ett bokningssystem",
    titleEn: "A booking system",
    promptSv: "Jag behöver ett bokningssystem för min verksamhet där kunder kan boka tider, få påminnelser och betala. Vad bör jag tänka på?",
    promptEn: "I need a booking system for my business where customers can book appointments, get reminders, and pay. What should I consider?",
    accent: "from-violet-400/30 to-fuchsia-500/20",
  },
  {
    icon: Globe,
    eyebrowSv: "Hemsida",
    eyebrowEn: "Website",
    titleSv: "Företagshemsida",
    titleEn: "Company website",
    promptSv: "Vi behöver en ny hemsida för vårt företag med portfolio, tjänster, case studies och kontakt. Hur angriper man det på bästa sätt?",
    promptEn: "We need a new website for our company with a portfolio, services, case studies, and contact. What's the best way to approach this?",
    accent: "from-emerald-400/30 to-teal-500/20",
  },
  {
    icon: Rocket,
    eyebrowSv: "SaaS",
    eyebrowEn: "SaaS",
    titleSv: "En SaaS-tjänst",
    titleEn: "A SaaS product",
    promptSv: "Jag har en idé om en SaaS-tjänst för en specifik bransch. Hjälp mig skärskåda idén, förstå MVP, tekniska val och ungefärlig budget.",
    promptEn: "I have an idea for a SaaS product for a specific industry. Help me scrutinize the idea, understand the MVP, technical choices, and rough budget.",
    accent: "from-amber-400/30 to-orange-500/20",
  },
];

interface Props {
  lang: "sv" | "en";
  onPick: (text: string) => void;
}

export default function StarterPrompts({ lang, onPick }: Props) {
  const isSv = lang === "sv";
  return (
    <div className="starter-prompts-wrap">
      <div className="starter-prompts-header">
        <Sparkles size={13} aria-hidden />
        <span>{isSv ? "Eller testa ett av dessa exempel" : "Or try one of these starters"}</span>
      </div>
      <div className="starter-prompts-grid">
        {STARTERS.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.button
              key={s.titleEn}
              type="button"
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.5,
                delay: 0.35 + i * 0.09,
                ease: [0.16, 1, 0.36, 1],
              }}
              whileHover={{ y: -3, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.98 }}
              className={`starter-prompt-card bg-gradient-to-br ${s.accent}`}
              onClick={() => onPick(isSv ? s.promptSv : s.promptEn)}
            >
              <div className="starter-prompt-icon">
                <Icon size={16} aria-hidden />
              </div>
              <span className="starter-prompt-eyebrow">{isSv ? s.eyebrowSv : s.eyebrowEn}</span>
              <span className="starter-prompt-title">{isSv ? s.titleSv : s.titleEn}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
