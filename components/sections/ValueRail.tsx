"use client";

import { ArrowUpRight, BrainCircuit, Languages, Layers3 } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import ScrollReveal from "@/components/ui/ScrollReveal";

export default function ValueRail() {
  const { lang } = useLang();
  const sv = lang === "sv";
  const items = sv
    ? [
        {
          icon: Layers3,
          title: "En lugn arbetsyta",
          copy: "Chatta, skriv, planera och analysera — utan att hoppa mellan verktyg.",
        },
        {
          icon: Languages,
          title: "Svenska från grunden",
          copy: "Inbyggd svenska och engelska, inte en översättning i efterhand.",
        },
        {
          icon: BrainCircuit,
          title: "Minne med gränser",
          copy: "Se, redigera eller radera det BudAI minns. Du bestämmer vad som blir kvar.",
        },
      ]
    : [
        {
          icon: Layers3,
          title: "One calm workspace",
          copy: "Chat, write, plan and analyze — without hopping between tools.",
        },
        {
          icon: Languages,
          title: "Swedish by design",
          copy: "Native Swedish and English, not a translation layer added later.",
        },
        {
          icon: BrainCircuit,
          title: "Memory with boundaries",
          copy: "See, edit or delete what BudAI remembers. You decide what stays.",
        },
      ];

  return (
    <section className="value-rail" aria-label={sv ? "Varför BudAI" : "Why BudAI"}>
      <div className="value-rail-inner">
        {items.map(({ icon: Icon, title, copy }, index) => (
          <ScrollReveal key={title} delay={index * 0.08} className="value-rail-item-wrap">
            <a href="#playground" className="value-rail-item">
              <div className="value-rail-item-top">
                <span>0{index + 1}</span>
                <Icon size={18} aria-hidden="true" />
              </div>
              <h2>{title}</h2>
              <p>{copy}</p>
              <span className="value-rail-link">
                {sv ? "Testa i Playground" : "Try it in Playground"}
                <ArrowUpRight size={14} aria-hidden="true" />
              </span>
            </a>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
