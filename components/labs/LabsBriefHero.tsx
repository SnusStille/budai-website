"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import BudAILogo from "@/components/ui/BudAILogo";

export default function LabsBriefHero() {
  const { lang } = useLang();
  const sv = lang === "sv";

  return (
    <div className="labs-brief-hero">
      <div className="labs-brief-identity">
        <BudAILogo size="xs" animated={false} variant="light" />
        <span>{sv ? "Stilledev Labs" : "Stilledev Labs"}</span>
        <i aria-hidden="true" />
        <span>{sv ? "Projektstudio" : "Project studio"}</span>
      </div>
      <h1>{sv ? "Vad vill du bygga?" : "What do you want to build?"}</h1>
      <p>
        {sv
          ? "Beskriv din idé. Vi hjälper dig att forma rätt lösning, omfattning och nästa steg — innan en rad kod skrivs."
          : "Describe your idea. We will help shape the right solution, scope and next step — before a line of code is written."}
      </p>
      <div className="labs-brief-actions">
        <a href="#labs-composer" className="labs-brief-primary">
          <Sparkles size={15} aria-hidden="true" />{sv ? "Mitt projekt" : "My project"}
        </a>
        <a href="#showcase" className="labs-brief-secondary">
          {sv ? "Se showcase" : "View showcase"}<ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
      <span className="labs-brief-note">{sv ? "Inget konto. Ingen förpliktelse. Bara en tydlig första steg." : "No account. No obligation. Just a clear first step."}</span>
    </div>
  );
}
