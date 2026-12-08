import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";

const levels = [24, 42, 68, 36, 82, 54, 96, 62, 34, 74, 48, 88, 58, 30, 66, 92, 46, 76, 38, 60, 84, 50, 32, 56];

/** A quiet instrument panel beside the brain: one thought moving through three clear actions. */
export default function HeroSignal({ sv = false }: { sv?: boolean }) {
  const steps = sv
    ? [
        ["Skriv", "Formulera tanken"],
        ["Planera", "Skapa riktning"],
        ["Besluta", "Ta nästa steg"],
      ]
    : [
        ["Write", "Shape the thought"],
        ["Plan", "Find the direction"],
        ["Decide", "Take the next step"],
      ];

  return (
    <aside className="hero-signal-card" aria-label={sv ? "Från tanke till handling" : "From thought to action"}>
      <div className="hero-signal-aurora" aria-hidden="true" />
      <header className="hero-signal-card-top">
        <span className="hero-signal-live"><i />LIVE SIGNAL</span>
        <span className="hero-signal-locale">SV <b>/</b> EN</span>
      </header>

      <div className="hero-signal-wave" aria-hidden="true">
        {levels.map((level, index) => (
          <i key={index} style={{ "--level": `${level}%`, "--delay": `${index * -0.09}s` } as CSSProperties} />
        ))}
      </div>

      <div className="hero-signal-card-body">
        <span className="hero-signal-card-index">01—03 <b>/</b> {sv ? "EN HELHET" : "ONE CONTINUOUS FLOW"}</span>
        <p>
          {sv ? "Från första tanke" : "From first thought"}
          <em>{sv ? "till tydligt nästa steg." : "to clear next step."}</em>
        </p>
      </div>

      <ol className="hero-signal-flow">
        {steps.map(([title, detail], index) => (
          <li key={title}>
            <span className="hero-signal-step-index">0{index + 1}</span>
            <span className="hero-signal-step-copy"><strong>{title}</strong><small>{detail}</small></span>
            {index < steps.length - 1 && <i aria-hidden="true" />}
          </li>
        ))}
      </ol>

      <footer className="hero-signal-card-bottom">
        <span><i />{sv ? "REDAN I RÖRELSE" : "ALREADY IN MOTION"}</span>
        <ArrowUpRight size={13} aria-hidden="true" />
      </footer>
    </aside>
  );
}
