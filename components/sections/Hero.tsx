"use client";
import { ArrowDown, ArrowRight, Check, Mail, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useLang } from "@/components/ui/LanguageContext";
import StockholmClock from "@/components/ui/StockholmClock";
import HeroSignal from "./HeroSignal";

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
          <a className="hero-contact" href="mailto:info@stilledev.se">
            <Mail size={15} aria-hidden="true" />
            <span>info@stilledev.se</span>
          </a>
          <span className="hero-utility-divider" aria-hidden="true" />
          <button type="button" className="hero-film-trigger" onClick={openShowreel} title={sv ? "Öppna Stilledevs showreel" : "Open the Stilledev showcase film"}>
            <Play size={13} fill="currentColor" aria-hidden="true" />
            <span>{sv ? "Se showreelen" : "Watch Showcase"}</span>
          </button>
        </div>
        <p className="hero-credit">
          {sv ? "Grundat av " : "Founded by "}
          <a href={sv ? "/sv/oliver-stille" : "/oliver-stille"} className="text-accent-cyan hover:text-white">Oliver Stille</a>
          <span> · </span>
          <a href="#about" className="text-accent-cyan hover:text-white">Stilledev</a>
          <span> · </span>{sv ? "Sverige" : "Sweden"}
        </p>
      </div>
      <HeroSignal sv={sv} />
      <div className="hero-bottom">
        <span>
          <i /> {sv ? "FORTSÄTT NEDÅT FÖR ATT SE HUR DET FUNGERAR" : "SCROLL TO SEE HOW IT WORKS"}
        </span>
        <a href="#signal" aria-label={sv ? "Utforska hjärnan och signalens väg till Playground" : "Explore the brain and follow the signal to Playground"}>
          {sv ? "Utforska 3D-hjärnan" : "Explore the 3D brain"}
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
