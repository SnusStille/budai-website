"use client";

/**
 * StarterPrompts — elegant example-prompt cards on the welcome screen.
 * Each card has an icon, a headline, and an example opener. Clicking one
 * immediately sends it as the first user message. Includes a "show more"
 * expander with additional categories.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag, Calendar, Globe, Rocket, Sparkles, Bot, Gamepad2, Cpu,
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
  accent: string;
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
  {
    icon: Bot,
    eyebrowSv: "AI-chatt",
    eyebrowEn: "AI chatbot",
    titleSv: "En AI-chatt eller assistent",
    titleEn: "An AI chatbot or assistant",
    promptSv: "Jag vill integrera en AI-chatt eller assistent i min verksamhet — t.ex för kundsupport eller intern kunskap. Hur fungerar det och vad kostar det?",
    promptEn: "I want to integrate an AI chatbot or assistant in my business — for customer support or internal knowledge. How does it work and what does it cost?",
    accent: "from-pink-400/30 to-rose-500/20",
  },
  {
    icon: Gamepad2,
    eyebrowSv: "Spel / Server",
    eyebrowEn: "Game / Server",
    titleSv: "Spel- eller community-server",
    titleEn: "Game or community server",
    promptSv: "Jag vill bygga en FiveM-, Roblox- eller spelserver/community med egna skript och funktioner. Kan du hjälpa mig planera det?",
    promptEn: "I want to build a FiveM, Roblox, or game/community server with custom scripts and features. Can you help me plan it?",
    accent: "from-red-400/25 to-orange-500/20",
  },
  {
    icon: Cpu,
    eyebrowSv: "Automation",
    eyebrowEn: "Automation",
    titleSv: "Automatisera ett arbetsflöde",
    titleEn: "Automate a workflow",
    promptSv: "Jag har ett manuellt arbetsflöde (rapporter, påminnelser, datahantering) som jag vill automatisera. Hur gör man det smartast?",
    promptEn: "I have a manual workflow (reports, reminders, data handling) I want to automate. What's the smartest approach?",
    accent: "from-sky-400/30 to-indigo-500/20",
  },
];

// Show only 4 at a time; rotate based on session storage so returning
// users see variety. Keep the primary 4 as default.
const DEFAULT_VISIBLE = 4;

interface Props {
  lang: "sv" | "en";
  onPick: (text: string) => void;
}

export default function StarterPrompts({ lang, onPick }: Props) {
  const isSv = lang === "sv";
  // Pick which 4 starters to show — stable per-browser but varied
  const starters = STARTERS.slice(0, DEFAULT_VISIBLE);

  return (
    <div className="starter-prompts-wrap">
      <div className="starter-prompts-header">
        <Sparkles size={13} aria-hidden />
        <span>{isSv ? "Eller testa ett av dessa exempel" : "Or try one of these starters"}</span>
      </div>
      <div className="starter-prompts-grid">
        {starters.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.button
              key={s.titleEn}
              type="button"
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.5,
                delay: 0.35 + i * 0.08,
                ease: [0.16, 1, 0.36, 1],
              }}
              whileHover={{ y: -3, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.98 }}
              onMouseMove={(e) => {
                const el = e.currentTarget;
                const r = el.getBoundingClientRect();
                el.style.setProperty("--mx", `${e.clientX - r.left}px`);
                el.style.setProperty("--my", `${e.clientY - r.top}px`);
              }}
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

      {/* "See more" expander with remaining categories */}
      <MoreStarters
        starters={STARTERS.slice(DEFAULT_VISIBLE)}
        lang={lang}
        onPick={onPick}
      />
    </div>
  );
}

function MoreStarters({
  starters,
  lang,
  onPick,
}: {
  starters: Starter[];
  lang: "sv" | "en";
  onPick: (text: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const isSv = lang === "sv";
  if (starters.length === 0) return null;
  return (
    <div className="more-starters-wrap">
      <button
        type="button"
        className="more-starters-toggle"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
      >
        {open
          ? (isSv ? "− Visa färre" : "− Show fewer")
          : (isSv ? `+ Fler idéer (${starters.length})` : `+ More ideas (${starters.length})`)}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.36, 1] }}
            className="more-starters-grid"
          >
            <div className="starter-prompts-grid">
              {starters.map((s, i) => {
                const Icon = s.icon;
                return (
                  <motion.button
                    key={s.titleEn}
                    type="button"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.06 }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className={`starter-prompt-card bg-gradient-to-br ${s.accent}`}
                    onClick={() => onPick(isSv ? s.promptSv : s.promptEn)}
                  >
                    <div className="starter-prompt-icon">
                      <Icon size={15} aria-hidden />
                    </div>
                    <span className="starter-prompt-eyebrow">{isSv ? s.eyebrowSv : s.eyebrowEn}</span>
                    <span className="starter-prompt-title">{isSv ? s.titleSv : s.titleEn}</span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
