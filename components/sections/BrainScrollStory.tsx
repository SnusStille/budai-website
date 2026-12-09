"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, FileText, Bookmark, ListChecks, Images } from "lucide-react";
import { useLang } from "@/components/ui/LanguageContext";
import { subscribeJourney } from "@/lib/experience/scroll";
import { BRAIN_STAGE_BOUNDARIES, ORIGINAL_BRAIN_STAGES } from "@/lib/experience/brain-story";
import { brainStageWeight } from "@/lib/experience/brain";
import BrainPoster from "@/components/effects/BrainPoster";

const previews = [FileText, Bookmark, ListChecks, Images];

/** Original four-stage tour recovered from 43f44c9, with the shared camera owner.
 * Semantic copy only: no private renderer, opening state, scroll listener or RAF.
 */
export default function BrainScrollStory() {
  const {lang}=useLang();
  const sv=lang==="sv";
  const section=useRef<HTMLElement>(null);
  const [poster,setPoster]=useState(true);
  const seek = (chapter: number) => {
    const node = section.current;
    if (!node || node.dataset.enhanced !== "true") return;
    const progress = (BRAIN_STAGE_BOUNDARIES[chapter] + BRAIN_STAGE_BOUNDARIES[chapter + 1]) / 2;
    const start = node.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: start + Math.max(1, node.offsetHeight - innerHeight) * progress, behavior: "smooth" });
  };
  useEffect(() => {
    const node = section.current;
    if (!node) return;
    const stages = node.querySelectorAll<HTMLElement>(".original-brain-stage");
    const progress = node.querySelector<HTMLElement>(".neural-hud-bottom");
    const chapters = node.querySelectorAll<HTMLButtonElement>("[data-neural-chapter]");
    const chapterNav = node.querySelector<HTMLElement>(".neural-chapters");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let previousProgress = -1;
    let previousEnhanced: boolean | undefined;
    let previousPoster = true;
    let previousChapter = -1;
    return subscribeJourney(frame => {
      const p = frame.sections.signal ?? 0;
      const state = document.documentElement.dataset.brainState;
      const enhanced = !frame.reduced && !connection?.saveData && state !== "fallback";
      const showPoster = !enhanced || (state !== "ready" && p < 0.6);
      if (previousPoster !== showPoster) {
        previousPoster = showPoster;
        setPoster(showPoster);
      }
      if (p === previousProgress && enhanced === previousEnhanced) return;
      previousProgress = p;
      previousEnhanced = enhanced;
      node.dataset.enhanced = String(enhanced);
      node.style.setProperty("--neural-progress", String(p));
      node.dataset.journeyProgress = p.toFixed(4);
      progress?.setAttribute("aria-valuenow", String(Math.round(p * 100)));
      // The Playground overlaps the last part of the track. Release the chapter
      // controls before the product heading and actions enter the same space.
      const hideChapterNav = !enhanced || p > 0.56;
      if (chapterNav && chapterNav.inert !== hideChapterNav) chapterNav.inert = hideChapterNav;
      const activeChapter = ORIGINAL_BRAIN_STAGES.findIndex((_, index) =>
        p >= BRAIN_STAGE_BOUNDARIES[index] && p < BRAIN_STAGE_BOUNDARIES[index + 1]
      );
      if (activeChapter !== previousChapter) {
        previousChapter = activeChapter;
        chapters.forEach((button, index) => {
          if (index === activeChapter) button.setAttribute("aria-current", "step");
          else button.removeAttribute("aria-current");
        });
      }
      stages.forEach((element, index) => {
        const weight = brainStageWeight(p, index);
        element.style.setProperty("--stage-opacity", String(weight));
        element.setAttribute("aria-hidden", String(enhanced ? weight < 0.5 : index === stages.length - 1));
      });
    });
  }, []);
  return (
    <section ref={section} id="signal" className="brain-journey" aria-labelledby="signal-title" data-brain-journey data-original-source="43f44c9">
      <div className="brain-journey-sticky">
        <div className="neural-entry-title">
          <h2 id="signal-title">{sv?"Så arbetar BudAI.":"How BudAI works."}</h2>
          <p className="signal-meaning">{sv?"Följ en idé genom fyra funktioner till Playground.":"Follow an idea through four features into Playground."}</p>
        </div>
        {poster&&<div className="brain-journey-fallback" aria-hidden="true"><BrainPoster/></div>}
        <div className="original-brain-tour" data-original-brain-tour>
          {ORIGINAL_BRAIN_STAGES.map((stage,i)=>{
            const copy=sv?stage.sv:stage.en;
            const Icon = previews[i];
            return <div key={i} className="original-brain-stage" data-original-stage={i}>
              <h3>{copy.title}</h3>
              <p>{copy.body}</p>
              <div className="signal-product-preview">
                <span><Icon size={14} aria-hidden="true" />{copy.preview}</span>
                <p>{copy.result}</p>
              </div>
            </div>;
          })}
        </div>
        <div className="original-brain-stage neural-digital-synthesis" data-digital-synthesis aria-hidden="true">
          <h3>{sv?"Prova en egen idé.":"Try an idea of your own."}</h3>
          <p>{sv?"Skriv, klistra in eller ladda upp något i BudAI Playground.":"Write, paste or upload something in BudAI Playground."}</p>
        </div>

        <div className="neural-navigation">
          <div className="neural-hud-bottom" role="progressbar" aria-label={sv?"Förlopp från signal till Playground":"Progress from signal to Playground"} aria-valuemin={0} aria-valuemax={100}>
            <div className="neural-progress-track" aria-hidden="true"><i /></div>
          </div>
          <nav className="neural-chapters" aria-label={sv ? "Steg i 3D-resan" : "Stages of the 3D journey"}>
            {ORIGINAL_BRAIN_STAGES.map((stage, index) => (
              <button key={stage.en.title} type="button" data-neural-chapter={index} onClick={() => seek(index)}>
                {sv ? stage.sv.title : stage.en.title}
              </button>
            ))}
          </nav>
        </div>
        <div className="neural-hud-top">
          <a href="#playground">{sv ? "Gå direkt till Playground" : "Skip to Playground"}<ArrowUpRight size={13} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
