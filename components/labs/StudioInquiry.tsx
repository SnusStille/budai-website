"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import { CONTACT_MAILTO } from "@/lib/contact";

const capabilities = {
  en: ["Websites", "3D experiences", "AI products", "Platforms", "Apps", "Custom software", "Interactive concepts"],
  sv: ["Webbplatser", "3D-upplevelser", "AI-produkter", "Plattformar", "Appar", "Skräddarsjuk mjukvara", "Interaktiva koncept"],
};

export default function StudioInquiry({ onStartBrief }: { onStartBrief: () => void }) {
  const { lang } = useLang();
  const sv = lang === "sv";

  return (
    <section id="studio-contact" className="labs-studio-contact" aria-labelledby="studio-contact-title">
      <div className="labs-studio-contact-inner">
        <div className="labs-studio-contact-copy">
          <span className="labs-studio-kicker"><i aria-hidden="true" />{sv ? "Nästa steg" : "Next step"}</span>
          <h2 id="studio-contact-title">
            {sv ? "Har du något i tankarna?" : "Have something in mind?"}
            <em>{sv ? "Låt oss bygga något meningsfullt." : "Let’s build something meaningful."}</em>
          </h2>
          <p>
            {sv
              ? "Skicka några rader om projektet, målet eller problemet. Oliver återkommer personligen — utan förpliktelser."
              : "Send a few lines about the project, the goal or the problem. Oliver will get back to you personally — no obligation."}
          </p>
          <div className="labs-studio-contact-actions">
            <a href={CONTACT_MAILTO} className="labs-studio-primary">
              {sv ? "Mejla Oliver" : "Email Oliver"} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <button type="button" onClick={onStartBrief} className="labs-studio-secondary">
              {sv ? "Få hjälp med briefen" : "Get help with a brief"} <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <a className="labs-studio-contact-email" href={CONTACT_MAILTO}>info@stilledev.se</a>
        </div>
        <div className="labs-studio-capabilities">
          <span>{sv ? "Vad vi bygger" : "What we build"}</span>
          <ul>
            {capabilities[lang].map((item, index) => (
              <li key={item}><span>{String(index + 1).padStart(2, "0")}</span>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
