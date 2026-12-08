"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import ScrollReveal from "@/components/ui/ScrollReveal";

export default function LabsBridge() {
  const { lang } = useLang();
  const sv = lang === "sv";

  return (
    <section className="labs-bridge" aria-labelledby="labs-bridge-title">
      <div className="labs-bridge-inner">
        <ScrollReveal className="labs-bridge-copy">
          <span className="labs-bridge-kicker"><i aria-hidden="true" />STILLEDEV LABS</span>
          <h2 id="labs-bridge-title">
            {sv ? "Produkten är BudAI." : "The product is BudAI."}
            <em>{sv ? "Studion är Labs." : "The studio is Labs."}</em>
          </h2>
          <p>
            {sv
              ? "BudAI hjälper dig att tänka. Labs förvandlar djärva idéer till digitala upplevelser — webbplatser, produkter, experiment och saker som ännu inte har ett namn."
              : "BudAI helps you think. Labs turns ambitious ideas into digital experiences — websites, products, experiments and things that do not have a name yet."}
          </p>
          <div className="labs-bridge-actions">
            <Link href={sv ? "/sv/labs" : "/labs"} className="labs-bridge-primary">
              {sv ? "Utforska Labs" : "Explore Labs"} <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <Link href={`${sv ? "/sv" : ""}/labs#work`} className="labs-bridge-secondary">
              {sv ? "Se utvalda arbeten" : "See selected work"} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal className="labs-bridge-visual" delay={0.12} direction="scale">
          <Link href={`${sv ? "/sv" : ""}/labs/work/aether`} className="labs-bridge-card labs-bridge-card-main" aria-label={sv ? "Utforska Aether-konceptet" : "Explore the Aether concept"}>
            <Image src="/work/aether.webp" alt="" fill sizes="(max-width: 767px) 80vw, 38vw" />
            <div className="labs-bridge-card-shade" aria-hidden="true" />
            <div className="labs-bridge-card-label">
              <span>01 / IMMERSIVE 3D</span>
              <strong>Aether</strong>
            </div>
            <span className="labs-bridge-card-arrow"><ArrowUpRight size={16} aria-hidden="true" /></span>
          </Link>
          <Link href={`${sv ? "/sv" : ""}/labs/work/maison`} className="labs-bridge-card labs-bridge-card-secondary" aria-label={sv ? "Utforska Maison-konceptet" : "Explore the Maison concept"}>
            <Image src="/work/maison.webp" alt="" fill sizes="(max-width: 767px) 48vw, 20vw" />
            <div className="labs-bridge-card-shade" aria-hidden="true" />
            <div className="labs-bridge-card-label">
              <span>02 / LUXURY</span>
              <strong>Maison</strong>
            </div>
          </Link>
          <div className="labs-bridge-orbit" aria-hidden="true"><span /><span /><span /></div>
        </ScrollReveal>
      </div>
    </section>
  );
}
