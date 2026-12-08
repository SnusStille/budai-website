"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CONTACT_MAILTO } from "@/lib/contact";
import type { PointerEvent } from "react";
import { useLang } from "@/components/ui/LanguageContext";
import { useLabsTranslation } from "@/lib/labs/i18n";

export default function LabsStudioHero() {
  const { lang } = useLang();
  const t = useLabsTranslation(lang);
  const sv = lang === "sv";

  const trackPointer = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--hero-x", `${(event.clientX - rect.left) / rect.width - 0.5}`);
    event.currentTarget.style.setProperty("--hero-y", `${(event.clientY - rect.top) / rect.height - 0.5}`);
  };

  return (
    <div className="labs-studio-hero">
      <div className="labs-studio-hero-copy">
        <span className="labs-studio-kicker"><i aria-hidden="true" />{sv ? "Produkten är BudAI. Studion är Labs." : "BudAI is the product. Labs is the studio."}</span>
        <h1 className="labs-studio-title">
          {sv ? "En studio för" : "A studio for"}{" "}
          <em>{sv ? "idéer värda att bygga." : "ideas worth building."}</em>
        </h1>
        <p className="labs-studio-subtitle">
          {sv
            ? "Stilledev Labs designar och utvecklar webbplatser, digitala produkter, AI-lösningar och skräddarsjuk mjukvara. Utforska vad vi kan skapa — och berätta vad du har i tankarna."
            : "Stilledev Labs designs and builds websites, digital products, AI solutions and custom software. Explore what we can create — then tell us what you have in mind."}
        </p>
        <div className="labs-studio-actions">
          <a href="#work" className="labs-studio-primary">
            {t.studio.selectedWork} <ArrowDown size={15} aria-hidden="true" />
          </a>
          <a href="#studio-contact" className="labs-studio-secondary">
            {sv ? "Prata om ett projekt" : "Discuss a project"} <span><ArrowUpRight size={12} aria-hidden="true" /></span>
          </a>
        </div>
        <a className="labs-studio-email" href={CONTACT_MAILTO}>info@stilledev.se</a>
        <div className="labs-studio-disciplines" aria-label={sv ? "Expertområden" : "Disciplines"}>
          {t.studio.disciplines.map((discipline) => <span key={discipline}>{discipline}</span>)}
        </div>
      </div>

      <Link
        href={`${sv ? "/sv" : ""}/labs/work/aether`}
        className="labs-studio-hero-visual"
        onPointerMove={trackPointer}
        aria-label={sv ? "Utforska konceptet Aether" : "Explore the Aether concept"}
      >
        <Image
          src="/work/aether.webp"
          alt=""
          fill
          priority
          sizes="(max-width: 900px) 100vw, 46vw"
          className="labs-studio-hero-image"
        />
        <div className="labs-studio-hero-visual-grid" aria-hidden="true" />
        <div className="labs-studio-hero-visual-top">
          <span>{sv ? "Utvald exploration / 01" : "Featured exploration / 01"}</span>
          <span>CONCEPT</span>
        </div>
        <div className="labs-studio-hero-visual-bottom">
          <div>
            <span>{sv ? "Immersiv 3D-upplevelse" : "Immersive 3D experience"}</span>
            <strong>Aether</strong>
          </div>
          <span className="labs-studio-hero-visual-arrow"><ArrowUpRight size={18} aria-hidden="true" /></span>
        </div>
      </Link>
    </div>
  );
}
