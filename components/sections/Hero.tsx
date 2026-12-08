"use client";
import { ArrowDown, ArrowRight, Check, FileText, Languages, Mail, Network, Pause, Play, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { useLang } from "@/components/ui/LanguageContext";
import StockholmClock from "@/components/ui/StockholmClock";

/** Landing hero paired with the persistent single-owner 3D Neural Brain stage. */
export default function Hero() {
  const { t, lang } = useLang();
  const sv = lang === "sv";
  const [motionPaused, setMotionPaused] = useState(false);

  const openShowreel = () => window.dispatchEvent(new Event("budai:show-film"));

  useEffect(() => {
    document.documentElement.classList.toggle("budai-ambient-paused", motionPaused);
    return () => document.documentElement.classList.remove("budai-ambient-paused");
  }, [motionPaused]);
  const chips = [
    {
      icon: FileText,
      label: sv ? "Privat · skriv & planera" : "Personal · write & plan",
      region: 0,
      prompt: sv
        ? "Hjälp mig skriva ett tydligt och vänligt mejl."
        : "Help me write a clear, friendly email.",
    },
    {
      icon: Zap,
      label: sv ? "Företag · automatisera" : "Business · automate",
      region: 2,
      prompt: sv
        ? "Hjälp mig göra en återkommande arbetsuppgift till tydliga steg."
        : "Help me turn a recurring work task into clear steps.",
    },
    {
      icon: Languages,
      label: "SV / EN",
      region: 1,
      prompt: sv
        ? "Hjälp mig skriva om en kort text på svenska och engelska med samma ton."
        : "Help me rewrite a short text in Swedish and English with the same tone.",
    },
    {
      icon: Network,
      label: sv ? "Minne & röst" : "Memory & voice",
      region: 3,
      prompt: sv
        ? "Hjälp mig formulera hur jag vill att mina svar ska vara."
        : "Help me describe how I like my responses to be written.",
    },
  ];
  const focusRegion = (region: number) => {
    window.dispatchEvent(new CustomEvent("budai:brain-region", { detail: region }));
  };
  const activateChipPrompt = (prompt: string) => {
    window.dispatchEvent(new CustomEvent("budai:prompt", { detail: prompt }));
    document.getElementById("playground")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <section id="intelligence" className="hero-universe" aria-labelledby="hero-title">
      <div className="hero-content">
        <div className="hero-eyebrow">
          <i className="signal-dot" aria-hidden="true" />
          {t.hero.badge}
        </div>
        <h1 id="hero-title" tabIndex={-1}>
          <span>{t.hero.title1}</span>{" "}
          <span className="hero-title-accent">{t.hero.title2}</span>
        </h1>
        <p className="hero-description">{t.hero.subtitle}</p>
        <div className="hero-actions">
          <a href="#playground" className="btn-primary inline-flex items-center gap-3">
            <span>{t.hero.ctaPrimary}</span>
            <ArrowRight size={17} />
          </a>
          <a href="#waitlist" className="hero-secondary">
            {t.hero.ctaSecondary}
            <ArrowRight size={16} />
          </a>
        </div>
        <p className="hero-assurance">
          <span><Check size={12} aria-hidden="true" />{sv ? "Inget konto behövs" : "No account needed"}</span>
          <i aria-hidden="true" />
          <span>{sv ? "Svenska + engelska" : "Swedish + English"}</span>
          <i aria-hidden="true" />
          <span>{sv ? "Gratis preview" : "Free preview"}</span>
        </p>
        <div className="hero-utility-actions" role="group" aria-label={sv ? "Snabba genvägar" : "Quick actions"}>
          <a className="hero-contact" href={sv ? "/sv/contact" : "/contact"}>
            <Mail size={15} aria-hidden="true" />
            <span>{sv ? "Kontakta oss" : "Contact us"}</span>
          </a>
          <span className="hero-utility-divider" aria-hidden="true" />
          <button type="button" className="hero-film-trigger" onClick={openShowreel} title={sv ? "Öppna Stilledevs showreel" : "Open the Stilledev showcase film"}>
            <Play size={13} fill="currentColor" aria-hidden="true" />
            <span>{sv ? "Se showreelen" : "Watch Showcase"}</span>
          </button>
        </div>
        <div className="hero-features" aria-label={sv ? "Prova en idé i Playground" : "Try an idea in Playground"}>
          <span className="hero-feature-hint">
            <span>{sv ? "VÄLJ EN IDÉ ATT BÖRJA MED" : "PICK AN IDEA TO GET STARTED"} <ArrowRight size={12} aria-hidden="true" /></span>
          </span>
          {chips.map(({ icon: Icon, label, region, prompt }) => (
            <button
              type="button"
              key={label}
              title={sv ? "Fyll i en idé i Playground" : "Fill an idea into Playground"}
              data-hero-brain-region={region}
              onPointerEnter={() => focusRegion(region)}
              onPointerLeave={() => focusRegion(-1)}
              onFocus={() => focusRegion(region)}
              onBlur={() => focusRegion(-1)}
              onClick={() => activateChipPrompt(prompt)}
            >
              <Icon size={13} />
              {label} <ArrowRight className="hero-feature-arrow" size={12} aria-hidden="true" />
            </button>
          ))}
        </div>
        <p className="hero-credit">
          {sv ? "Grundat av " : "Founded by "}
          <a href={sv ? "/sv/oliver-stille" : "/oliver-stille"} className="text-accent-cyan hover:text-white">Oliver Stille</a>
          <span> · </span>
          <a href="#about" className="text-accent-cyan hover:text-white">Stilledev</a>
          <span> · </span>{sv ? "Sverige" : "Sweden"}
        </p>
      </div>
      <div className="hero-signal-card" aria-hidden="true">
        <div className="hero-signal-card-top">
          <span><i />LIVE SIGNAL</span>
          <span>SV / EN</span>
        </div>
        <div className="hero-signal-card-body">
          <span className="hero-signal-card-index">01—03</span>
          <p>{sv ? "Från tanke till tydligt nästa steg." : "From first thought to clear next step."}</p>
        </div>
        <div className="hero-signal-card-bottom">
          <span>{sv ? "SKRIV" : "WRITE"}</span>
          <span>{sv ? "PLANERA" : "PLAN"}</span>
          <span>{sv ? "BESLUTA" : "DECIDE"}</span>
        </div>
      </div>
      <div className="hero-bottom">
        <span>
          <i /> {sv ? "FORTSÄTT NEDÅT FÖR ATT SE HUR DET FUNGERAR" : "SCROLL TO SEE HOW IT WORKS"}
        </span>
        <a href="#signal" aria-label={sv ? "Utforska hjärnan och signalens väg till Playground" : "Explore the brain and follow the signal to Playground"}>
          {sv ? "Utforska signalens väg" : "Explore the signal path"}
          <ArrowDown size={14} />
        </a>
        <div className="hero-bottom-tools">
          <StockholmClock />
          <button type="button" className="hero-motion-toggle" aria-pressed={motionPaused} onClick={() => setMotionPaused(value => !value)}>
            {motionPaused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
            <span>{motionPaused ? (sv ? "Återuppta" : "Resume") : (sv ? "Pausa" : "Pause")}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
