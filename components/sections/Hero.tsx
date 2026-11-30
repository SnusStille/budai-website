"use client";

import { ArrowDown, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useLang } from "@/components/ui/LanguageContext";

/** Minimal, quiet hero — just title + subtitle + one CTA. No chips, no clocks, no showcase/contact cards. */
export default function Hero() {
  const { t, lang } = useLang();
  const sv = lang === "sv";

  return (
    <section id="intelligence" className="hero-universe" aria-labelledby="hero-title">
      <div className="hero-content">
        <h1 id="hero-title" tabIndex={-1}>
          <span>{t.hero.title1}</span>
          <span className="hero-title-accent">{t.hero.title2}</span>
        </h1>
        <p className="hero-description">{t.hero.subtitle}</p>
        <div className="hero-actions">
          <a href="#playground" className="btn-primary inline-flex items-center gap-2">
            <span>{t.hero.ctaPrimary}</span>
            <ArrowRight size={15} />
          </a>
        </div>
      </div>

      <div className="hero-bottom">
        <a href="#capabilities" aria-label={sv ? "Fortsätt ner" : "Scroll down"}>
          {sv ? "Läs mer" : "Learn more"}
          <ArrowDown size={14} />
        </a>
      </div>
    </section>
  );
}
