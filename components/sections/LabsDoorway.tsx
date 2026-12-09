"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import StilledevBrandLockup from "@/components/ui/StilledevBrandLockup";

export default function LabsDoorway() {
  const { lang } = useLang();
  const sv = lang === "sv";
  const labs = sv ? "/sv/labs" : "/labs";

  return (
    <section className="budai-labs-doorway" aria-labelledby="budai-labs-title">
      <div>
        <StilledevBrandLockup size="sm" />
        <h2 id="budai-labs-title">{sv ? "Från idé till prototyp." : "From idea to prototype."}</h2>
        <p>{sv ? "Följ bygget av en BudAI-prototyp i 3D och ta första steget med din egen idé." : "Watch a BudAI prototype come together in 3D and take the first step with your own idea."}</p>
        <div className="budai-labs-actions">
          <Link href={labs}>{sv ? "Öppna Stilledev Labs" : "Explore Stilledev Labs"}<ArrowUpRight size={16} aria-hidden="true" /></Link>
          <Link href={`${labs}#showcase`}>{sv ? "Se referenser" : "View references"}</Link>
        </div>
      </div>
      <Image className="budai-labs-doorway-image" src={sv ? "/labs-prototype-still-sv.webp" : "/labs-prototype-still.webp"} alt="" width={1000} height={560} sizes="(max-width: 720px) 90vw, 46vw" />
    </section>
  );
}
