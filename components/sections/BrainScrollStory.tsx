"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import { subscribeJourney } from "@/lib/experience/scroll";
import { ORIGINAL_BRAIN_STAGES } from "@/lib/experience/brain-story";

export default function BrainScrollStory() {
  const { lang } = useLang();
  const sv = lang === "sv";
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => subscribeJourney((frame) => {
    const node = section.current;
    if (!node) return;
    const progress = Math.min(1, Math.max(0, frame.sections.signal ?? 0));
    node.style.setProperty("--signal-progress", String(progress));
    node.dataset.enhanced = String(!frame.reduced);
    const next = Math.min(ORIGINAL_BRAIN_STAGES.length - 1, Math.floor(progress * ORIGINAL_BRAIN_STAGES.length));
    setActive((previous) => previous === next ? previous : next);
    const meter = node.querySelector("[data-signal-meter]");
    meter?.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
  }), []);

  const goToStage = (index: number) => {
    setActive(index);
    const node = section.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.innerWidth < 800) return;
    const top = node.getBoundingClientRect().top + window.scrollY;
    const distance = Math.max(1, node.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + distance * ((index + 0.35) / ORIGINAL_BRAIN_STAGES.length), behavior: "smooth" });
  };

  return (
    <section ref={section} id="signal" className="signal-system" aria-labelledby="signal-title" data-signal-system>
      <div className="signal-system-sticky">
        <header className="signal-system-header">
          <span className="signal-system-route">{sv ? "SIGNAL → SAMMANHANG → HANDLING" : "SIGNAL → CONTEXT → ACTION"}</span>
          <a href="#playground">{sv ? "Gå direkt till arbetsytan" : "Jump to the live workspace"}<ArrowUpRight size={13} aria-hidden="true" /></a>
        </header>

        <div className="signal-system-intro">
          <span>{sv ? "SV ↔ EN · MINNE DU STYR" : "SV ↔ EN · MEMORY YOU CONTROL"}</span>
          <h2 id="signal-title">{sv ? "En signal får sammanhang." : "A signal gains context."}</h2>
          <p>{sv
            ? "Växla mellan svenska och engelska utan att tappa tråden. Minnet är valfritt, redigerbart och kan raderas."
            : "Switch between Swedish and English without losing the thread. Memory is optional, editable and deletable."}</p>
          <span className="signal-system-scroll"><ArrowDown size={13} aria-hidden="true" />{sv ? "Scrolla för att se hur det fungerar" : "Scroll to see how it works"}</span>
        </div>

        <div className="signal-instrument" aria-hidden="true">
          <div className="signal-instrument-grid" />
          <div className="signal-orbit signal-orbit--one" />
          <div className="signal-orbit signal-orbit--two" />
          <div className="signal-orbit signal-orbit--three" />
          <div className="signal-core"><i /><i /><i /></div>
          <svg className="signal-trace" viewBox="0 0 600 400" fill="none">
            <path className="signal-trace-base" d="M-20 310C90 310 84 90 200 90S310 310 420 310 510 90 640 90" />
            <path className="signal-trace-live" d="M-20 310C90 310 84 90 200 90S310 310 420 310 510 90 640 90" pathLength="1" />
          </svg>
          <span className="signal-coordinate signal-coordinate--top">INPUT / 001</span>
          <span className="signal-coordinate signal-coordinate--bottom">CONTEXT / 002</span>
        </div>

        <div className="signal-chapters">
          <div className="signal-chapter-rail" role="tablist" aria-label={sv ? "Signalens steg" : "Signal stages"}>
            {ORIGINAL_BRAIN_STAGES.map((stage, index) => (
              <button
                key={stage.en.title}
                type="button"
                role="tab"
                id={`signal-tab-${index}`}
                aria-selected={active === index}
                aria-controls={`signal-panel-${index}`}
                tabIndex={active === index ? 0 : -1}
                onClick={() => goToStage(index)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                  event.preventDefault();
                  const next = (active + (event.key === "ArrowDown" ? 1 : -1) + ORIGINAL_BRAIN_STAGES.length) % ORIGINAL_BRAIN_STAGES.length;
                  goToStage(next);
                  document.getElementById(`signal-tab-${next}`)?.focus();
                }}
              >
                <span>0{index + 1}</span><i /><b>{sv ? stage.sv.title : stage.en.title}</b>
              </button>
            ))}
          </div>

          <div className="signal-chapter-panels">
            {ORIGINAL_BRAIN_STAGES.map((stage, index) => {
              const copy = sv ? stage.sv : stage.en;
              return (
                <div
                  key={stage.en.title}
                  id={`signal-panel-${index}`}
                  role="tabpanel"
                  aria-labelledby={`signal-tab-${index}`}
                  className={`signal-chapter-copy ${active === index ? "is-active" : ""}`}
                  aria-hidden={active !== index}
                >
                  <span>{sv ? "STEG" : "STEP"} 0{index + 1}</span>
                  <h3>{copy.title}</h3>
                  <p>{copy.body}</p>
                  {index === ORIGINAL_BRAIN_STAGES.length - 1 && <a href="#playground" tabIndex={active === index ? 0 : -1}>{sv ? "Öppna Playground" : "Open the Playground"}<ArrowUpRight size={14} aria-hidden="true" /></a>}
                </div>
              );
            })}
          </div>
        </div>

        <div className="signal-meter" role="progressbar" aria-label={sv ? "Förlopp från signal till Playground" : "Progress from signal to Playground"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} data-signal-meter>
          <span>{sv ? "SIGNAL" : "SIGNAL"}</span><div><i /></div><span>{sv ? "HANDLING" : "ACTION"}</span>
        </div>
      </div>
    </section>
  );
}
