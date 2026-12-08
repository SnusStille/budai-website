import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const references = [
  { name: "Lusion", detail: { en: "3D storytelling", sv: "3D-berättande" } },
  { name: "14islands", detail: { en: "Design & technology", sv: "Design & teknik" } },
  { name: "Dennis Snellenberg", detail: { en: "Interaction & development", sv: "Interaktion & utveckling" } },
] as const;

/** A compact doorway into the Labs showcase, not another marketing panel. */
export default function HeroSignal({ sv = false }: { sv?: boolean }) {
  return (
    <aside className="hero-signal-card" aria-label={sv ? "Utforska Labs" : "Explore Labs"}>
      <div className="hero-signal-aurora" aria-hidden="true" />
      <header className="hero-signal-card-top">
        <span className="hero-signal-live"><i />STILLEDEV LABS</span>
        <span className="hero-signal-locale">{sv ? "UTFORSKA" : "EXPLORE"}</span>
      </header>
      <div className="hero-signal-card-body">
        <p>{sv ? "Digitalt hantverk." : "Digital craft."}<em>{sv ? "Verkliga referenser." : "Real references."}</em></p>
      </div>
      <div className="hero-signal-references">
        {references.map((reference, index) => (
          <Link key={reference.name} href={sv ? "/sv/labs#showcase" : "/labs#showcase"}>
            <span className="hero-signal-step-index">0{index + 1}</span>
            <span className="hero-signal-reference-copy"><strong>{reference.name}</strong><small>{reference.detail[sv ? "sv" : "en"]}</small></span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        ))}
      </div>
      <Link className="hero-signal-card-bottom" href={sv ? "/sv/labs" : "/labs"}>
        <span>{sv ? "Se hela showroomen" : "Enter the showcase"}</span>
        <ArrowUpRight size={13} aria-hidden="true" />
      </Link>
    </aside>
  );
}
