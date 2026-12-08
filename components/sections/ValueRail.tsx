"use client";

import { useState } from "react";
import { ArrowUpRight, BrainCircuit, Languages, Layers3 } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import ScrollReveal from "@/components/ui/ScrollReveal";

export default function ValueRail() {
  const { lang } = useLang();
  const sv = lang === "sv";
  const [active, setActive] = useState(0);
  const items = sv
    ? [
        {
          icon: Layers3,
          title: "En lugn arbetsyta",
          copy: "Chatta, skriv, planera och analysera — utan att hoppa mellan verktyg.",
          detail: "En plats för hela arbetet.",
        },
        {
          icon: Languages,
          title: "Svenska från grunden",
          copy: "Inbyggd svenska och engelska, inte en översättning i efterhand.",
          detail: "Två språk. Samma sammanhang.",
        },
        {
          icon: BrainCircuit,
          title: "Minne med gränser",
          copy: "Se, redigera eller radera det BudAI minns. Du bestämmer vad som blir kvar.",
          detail: "Ditt minne. Dina regler.",
        },
      ]
    : [
        {
          icon: Layers3,
          title: "One calm workspace",
          copy: "Chat, write, plan and analyze — without hopping between tools.",
          detail: "One place for the whole thought.",
        },
        {
          icon: Languages,
          title: "Swedish by design",
          copy: "Native Swedish and English, not a translation layer added later.",
          detail: "Two languages. One context.",
        },
        {
          icon: BrainCircuit,
          title: "Memory with boundaries",
          copy: "See, edit or delete what BudAI remembers. You decide what stays.",
          detail: "Your memory. Your rules.",
        },
      ];

  return (
    <section className="value-rail value-system" aria-label={sv ? "Varför BudAI" : "Why BudAI"}>
      <div className="value-system-inner">
        <ScrollReveal className="value-system-heading">
          <span className="value-system-kicker">{sv ? "DESIGNAD FÖR TYDLIGHET" : "DESIGNED FOR CLARITY"}</span>
          <h2>{sv ? "Mindre brus. Mer arbete." : "Less noise. More work."}</h2>
        </ScrollReveal>

        <div className="value-system-layout">
          <div className="value-system-index">
            {items.map(({ icon: Icon, title, copy }, index) => (
              <ScrollReveal key={title} delay={index * 0.06} className="value-rail-item-wrap">
                <a
                  href="#playground"
                  className={`value-rail-item ${active === index ? "is-active" : ""}`}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  aria-label={`${title} — ${sv ? "Testa i Playground" : "Try it in Playground"}`}
                >
                  <div className="value-rail-item-top">
                    <span>0{index + 1}</span>
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                  <span className="value-rail-link">
                    {sv ? "Testa i Playground" : "Try it in Playground"}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </span>
                </a>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal className="value-system-specimen" delay={0.12} direction="scale">
            <div className="value-specimen-header">
              <span><i aria-hidden="true" />BUDAI / WORKSPACE</span>
              <span>0{active + 1} — 03</span>
            </div>
            <div className="value-specimen-stage" aria-live="polite">
              <div className={`specimen-scene specimen-scene--${active}`} key={active}>
                {active === 0 && (
                  <>
                    <div className="specimen-prompt"><span>{sv ? "NY TT" : "NEW THREAD"}</span><strong>{sv ? "Gör veckans plan tydlig." : "Make this week feel clear."}</strong><i /></div>
                    <div className="specimen-response"><b>B</b><p>{sv ? "Här är en lugn plan med tre prioriteringar och utrymme för det viktiga." : "Here is a calm plan with three priorities and room for what matters."}</p></div>
                    <div className="specimen-tools"><span>{sv ? "SKRIV" : "WRITE"}</span><span>{sv ? "PLANERA" : "PLAN"}</span><span>{sv ? "ANALYSERA" : "ANALYZE"}</span></div>
                  </>
                )}
                {active === 1 && (
                  <>
                    <div className="specimen-language-pair"><span>SV</span><i /><span>EN</span></div>
                    <p className="specimen-language-copy">{sv ? "Samma tanke, på ditt språk." : "The same thought, in your language."}</p>
                    <div className="specimen-language-lines"><i /><i /><i /></div>
                    <div className="specimen-language-note">{sv ? "Språket byts. Sammanhanget finns kvar." : "The language changes. The context stays."}</div>
                  </>
                )}
                {active === 2 && (
                  <>
                    <div className="specimen-memory-head"><BrainCircuit size={17} aria-hidden="true" /><span>{sv ? "MINNE DU STYR" : "MEMORY YOU CONTROL"}</span></div>
                    <div className="specimen-memory-row"><span>{sv ? "Arbetsstil" : "Working style"}</span><b>{sv ? "Aktivt" : "Active"}</b></div>
                    <div className="specimen-memory-row"><span>{sv ? "Ton" : "Tone"}</span><b>{sv ? "Tydlig" : "Clear"}</b></div>
                    <div className="specimen-memory-row is-removing"><span>{sv ? "Tillfällig anteckning" : "Temporary note"}</span><small>{sv ? "Raderad" : "Deleted"}</small></div>
                    <div className="specimen-memory-actions"><span>{sv ? "Redigera" : "Edit"}</span><span>{sv ? "Radera" : "Delete"}</span></div>
                  </>
                )}
              </div>
            </div>
            <p className="value-specimen-caption">{items[active].detail}</p>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
